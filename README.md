# Voice-to-Quote

A mobile-first, installable web app (PWA) for solo tradespeople. Record a voice note describing a job, and Gemini turns it into an itemized estimate. Send the client a link by text message; the client reviews the quote, signs it, and pays a deposit through Stripe.

**Stack:** Next.js 16 (App Router), Tailwind CSS v4 with shadcn/ui, Supabase (Postgres, magic-link auth, storage), Gemini 2.5 Flash through OpenRouter, Stripe Connect (Express accounts) with Checkout, and Resend.

## Local setup

You need Node.js 22 or later, plus Bun or npm.

```bash
bun install                 # or: npm install
cp .env.example .env.local  # .env* files are ignored by git, except .env.example
npm run dev                 # http://localhost:3000
```

Fill in `.env.local` using the sections below. Before you commit, run:

```bash
npm run typecheck
npm run lint
npm run build
```

### Environment variables

| Variable | Where it comes from |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | Your app's public origin: `http://localhost:3000` locally, your HTTPS domain in production |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → Data API → Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys → Publishable key |
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys → Secret key (server only) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Only for projects that still use legacy JWT keys, in place of the two keys above |
| `OPENROUTER_API_KEY` | OpenRouter → Keys |
| `STRIPE_SECRET_KEY` | Stripe → Developers → API keys → Secret key |
| `STRIPE_WEBHOOK_SECRET` | Signing secret of your platform webhook endpoint, or the secret `stripe listen` prints |
| `STRIPE_CONNECT_WEBHOOK_SECRET` | Signing secret of your connected-accounts endpoint, if it's a separate endpoint |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Optional. The current code doesn't use it, because Checkout is a hosted redirect |
| `RESEND_API_KEY` | Resend → API Keys |
| `RESEND_FROM_EMAIL` | A sender on your verified domain, for example `Voice-to-Quote <quotes@yourdomain.com>` |

Never commit real values, and never expose the secret keys to the browser. Only variables prefixed with `NEXT_PUBLIC_` reach the client.

## 1. Supabase

1. Create a project at [supabase.com/dashboard](https://supabase.com/dashboard).
2. Copy the Project URL, publishable key, and secret key into `.env.local`, as listed in the table above.
3. Link the repo to your project and apply the migrations. They create the tables, row-level security, the monthly quota trigger, and the public `contractor-logos` storage bucket.

   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push --remote --dry-run   # preview the changes
   npx supabase db push --remote --yes
   ```

   When prompted, enter the database password. You can reset it under Project Settings → Database.

4. Set up auth redirects so magic links return to the app. Go to Authentication → URL Configuration and set:
   - **Site URL:** your `NEXT_PUBLIC_APP_URL`
   - **Redirect URLs:** `<NEXT_PUBLIC_APP_URL>/auth/confirm`, and also `http://localhost:3000/auth/confirm` for local development

   To manage these settings as code instead, set `site_url` and `additional_redirect_urls` under `[auth]` in `supabase/config.toml`, then run `npx supabase config push --yes`.

   > **Warning:** `config push` replaces the hosted settings with whatever is in the file. The committed file's `site_url` is `http://localhost:3000`, so update it before you push for production.

5. For production, set up custom SMTP under Authentication → Emails → SMTP Settings. Supabase's built-in email has a low hourly limit. With Resend, use host `smtp.resend.com`, port `465`, username `resend`, and your Resend API key as the password.
6. Optional: after you change the schema, regenerate the TypeScript types.

   ```bash
   npx supabase gen types typescript --remote --schema public > lib/supabase/database.types.ts
   ```

To write a new migration, run `npx supabase migration new <name>`.

### Plans

Free accounts can create 3 quotes per calendar month (UTC). There is no billing flow for the Pro plan yet. To grant unlimited quotes, run this in the SQL Editor:

```sql
update public.profiles set plan_tier = 'pro' where id = '<auth user id>';
```

## 2. Gemini (through OpenRouter)

Voice and text parsing call the `google/gemini-2.5-flash` model through OpenRouter's chat completions API, using audio input and a strict JSON schema.

1. Create an account at [openrouter.ai](https://openrouter.ai) and add credits.
2. Create a key at [openrouter.ai/settings/keys](https://openrouter.ai/settings/keys) and set it as `OPENROUTER_API_KEY`.

The browser converts each recording to 16 kHz mono WAV before uploading. Recordings are capped at 90 seconds and 4 MB. Failed parses don't count against the monthly quota.

## 3. Stripe Connect

Each contractor connects a Stripe Express account. Client deposits use Checkout destination charges, so the money settles in the contractor's account. Stripe only allows online payment for deposits of $0.50 or more.

1. In the [Stripe Dashboard](https://dashboard.stripe.com) (start in test mode), open **Connect** and finish the platform setup. Choose Express accounts with your platform handling payments, and fill in the platform profile and branding.
2. Copy the secret key into `STRIPE_SECRET_KEY`.
3. Create two webhook endpoints under Developers → Webhooks (also called Event destinations), both pointing to `<NEXT_PUBLIC_APP_URL>/api/webhooks/stripe`:

   | Listen to | Events | Put its signing secret in |
   | --- | --- | --- |
   | Your account | `checkout.session.completed`, `checkout.session.async_payment_succeeded` | `STRIPE_WEBHOOK_SECRET` |
   | Connected accounts | `account.updated` | `STRIPE_CONNECT_WEBHOOK_SECRET` |

   The route checks each event against both secrets.

4. For local development, use the [Stripe CLI](https://docs.stripe.com/stripe-cli) to forward both kinds of event:

   ```bash
   stripe login
   stripe listen \
     --forward-to localhost:3000/api/webhooks/stripe \
     --forward-connect-to localhost:3000/api/webhooks/stripe
   ```

   Put the `whsec_...` secret it prints into `STRIPE_WEBHOOK_SECRET`.

5. Test the whole flow:
   1. In Settings, choose **Connect Bank Account** and finish Express onboarding with Stripe's test data.
   2. Send yourself a quote and approve it from the public link.
   3. Pay with the test card `4242 4242 4242 4242`.

   The quote should change to **Paid**.

When you go live, repeat steps 2 and 3 with your live-mode keys and endpoints.

## 4. Resend

The app sends emails when a quote is viewed, approved, or paid, and sends the client a receipt. If either Resend variable is missing, it logs a warning and skips sending.

1. At [resend.com](https://resend.com), add your domain under **Domains** and create the DNS records it lists. Wait until the domain shows **Verified**.
2. Create a key under **API Keys** with "Sending access" and set it as `RESEND_API_KEY`.
3. Set `RESEND_FROM_EMAIL` to an address on that domain, for example `Voice-to-Quote <quotes@yourdomain.com>`.

## 5. Deploy to Vercel

1. Push the repo to GitHub, GitLab, or Bitbucket, then import it at [vercel.com/new](https://vercel.com/new). Vercel detects Next.js automatically, so you don't need to change any build settings.
2. Under Project → Settings → Environment Variables, add every variable from the table above. Set `NEXT_PUBLIC_APP_URL` to the production origin, for example `https://quotes.yourdomain.com`, with no trailing slash. Values prefixed with `NEXT_PUBLIC_` are inlined at build time, so redeploy after you change them.
3. Deploy, then point the services at the production URL:
   - **Supabase:** set the Site URL to the production origin and add `https://<your-domain>/auth/confirm` to the Redirect URLs (step 1.4).
   - **Stripe:** create both webhook endpoints at `https://<your-domain>/api/webhooks/stripe` (step 3.3), copy their secrets into Vercel, and redeploy.
   - **Resend:** check that `RESEND_FROM_EMAIL` uses your verified domain.
4. On a phone, open the site and use **Add to Home Screen** to install it.

Things to know about running on Vercel:

- The AI route sets `maxDuration = 60`.
- Audio uploads stay under Vercel's 4.5 MB request limit.
- Phones only allow microphone access over HTTPS. Production is HTTPS, but to test on a phone during development you need an HTTPS tunnel or a preview deployment.
