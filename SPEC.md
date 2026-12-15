# Project: Voice-to-Quote Web App for Solo Tradespeople (MVP)

## Role & Objective
Act as a senior full-stack engineer. Build a mobile-first, installable PWA (Progressive Web App) that allows solo tradespeople (plumbers, handymen, cleaners, landscapers) to record a 15–30 second voice note, automatically convert it into a structured, branded estimate, text a shareable link to their client, and collect a signature + deposit payment online.

Prioritize speed, mobile ergonomics (large tap targets, thumb-friendly layout), and simplicity. Do not add unrequested features.

---

## Tech Stack
- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS + shadcn/ui (clean, high-contrast, mobile-first UI)
- **Database, Auth & Storage:** Supabase (Postgres, Magic Link/Email Auth, Storage bucket for contractor logos)
- **Voice-to-Quote AI:** Xiaomi MiMo V2.6 Flash (`xiaomi/mimo-v2.6-flash`) through OpenRouter, using native audio input and structured outputs (JSON Schema)
- **Payments:** Stripe Connect (Express accounts) + Stripe Checkout for client deposit payments
- **Email Notifications:** Resend (notify contractor when a quote is viewed, approved, or paid)
- **PWA:** Web App Manifest (`manifest.json`) + mobile viewport meta tags so users can "Add to Home Screen"

---

## Database Schema (Supabase Postgres + RLS)
Create SQL migrations with Row Level Security (RLS) enabled:

1. `profiles`
   - `id` (uuid, PK, references `auth.users`)
   - `business_name` (text)
   - `phone` (text)
   - `email` (text)
   - `logo_url` (text, nullable)
   - `default_tax_rate` (numeric, default 0)
   - `default_deposit_percent` (numeric, default 25)
   - `stripe_account_id` (text, nullable)
   - `stripe_onboarding_complete` (boolean, default false)
   - `plan_tier` (text, enum: `'free' | 'pro'`, default `'free'`)
   - `created_at` (timestamptz)

2. `quotes`
   - `id` (uuid, PK)
   - `user_id` (uuid, FK -> `profiles.id`)
   - `public_slug` (text, unique, short URL-safe ID like `q_8x92k1`)
   - `client_name` (text)
   - `client_phone` (text, nullable)
   - `job_title` (text)
   - `job_summary` (text)
   - `status` (text, enum: `'draft' | 'sent' | 'viewed' | 'approved' | 'paid'`, default `'draft'`)
   - `subtotal` (numeric)
   - `tax_rate` (numeric, default 0)
   - `tax_amount` (numeric)
   - `total` (numeric)
   - `deposit_percent` (numeric)
   - `deposit_amount` (numeric)
   - `raw_transcript` (text, nullable)
   - `client_signature_data` (text, nullable — base64 PNG from signature pad)
   - `approved_at` (timestamptz, nullable)
   - `paid_at` (timestamptz, nullable)
   - `stripe_payment_intent_id` (text, nullable)
   - `created_at` (timestamptz)

3. `quote_items`
   - `id` (uuid, PK)
   - `quote_id` (uuid, FK -> `quotes.id`, on delete cascade)
   - `description` (text)
   - `quantity` (numeric, default 1)
   - `unit_price` (numeric)
   - `line_total` (numeric)
   - `sort_order` (int)

**RLS Rules:**
- Contractors can only CRUD their own `profiles`, `quotes`, and `quote_items`.
- Public read access is allowed on a specific `quote` and its `quote_items` ONLY via `public_slug` (served through a secure server route / API to avoid exposing contractor private data).

---

## Core User Flows & Features

### 1. Onboarding & Settings (`/settings`)
- Simple sign-up/login with Supabase Auth.
- Quick profile setup: Business Name, Phone, Logo upload, Default Tax Rate %, Default Deposit %.
- "Connect Bank Account" button that triggers Stripe Connect Express onboarding and updates `stripe_onboarding_complete` via webhook/return URL.

### 2. Dashboard (`/dashboard`)
- Mobile-first list of quotes filterable by status (`All`, `Sent`, `Viewed`, `Approved`, `Paid`).
- Prominent floating action button (FAB) at the bottom: **"+ New Voice Quote"**.
- Enforce Free Tier limit: Free users can create up to 3 quotes per calendar month (show upgrade prompt if exceeded).

### 3. Voice-to-Quote Capture (`/quotes/new`)
- Single large record button using the browser `MediaRecorder` API (support `audio/webm` and `audio/mp4` for iOS Safari compatibility).
- Show live recording timer + visual pulse.
- Also provide a fallback text input ("Or type/paste job details") in case mic permissions are denied.
- On stop, send audio directly to `/api/ai/parse-quote`.
- Server route sends audio to MiMo V2.6 Flash with strict JSON Schema output:

  ```json
  {
    "client_name": "string",
    "job_title": "string",
    "job_summary": "string",
    "line_items": [
      { "description": "string", "quantity": 1, "unit_price": 0 }
    ],
    "tax_rate": 0,
    "deposit_percent": 25,
    "transcript": "string"
  }


⚬ Auto-calculate line_total, subtotal, tax_amount, total, and deposit_amount, save as a draft quote, and redirect to the Quote Editor.

4. Quick Edit & 1-Tap Share (/quotes/[id])

⚬ Clean, editable form pre-filled from the AI output: client name, phone, job title, editable line items (add/remove/edit), tax %, deposit %.
⚬ Real-time total recalculation.
⚬ "Send via SMS" button: marks quote as sent and opens native SMS composer using sms:{phone}?&body={encodedMessage} containing the public quote URL (no Twilio required).
⚬ "Copy Link" button with toast confirmation.

5. Public Client Quote Page (/q/[public_slug])

⚬ Clean, trustworthy, mobile-first estimate showing contractor logo, business name, phone, itemized breakdown, tax, total, and deposit due.
⚬ Automatically mark quote status as viewed (if currently sent) on first load and notify contractor via Resend.
⚬ Simple HTML5 Canvas signature pad for client approval.
⚬ Action button:
  ⚬ If contractor has Stripe Connect enabled and deposit_amount > 0: "Approve & Pay Deposit ($X)" -> saves signature, creates a Stripe Checkout Session (transfer_data.destination = stripe_account_id), and redirects to Stripe Checkout.
  ⚬ Otherwise: "Approve Quote" -> saves signature, marks status approved, emails contractor.
⚬ Stripe webhook (/api/webhooks/stripe) handles checkout.session.completed -> marks quote paid, stores payment intent ID, emails contractor and client confirmation.
⚬ If contractor is on free tier, display a subtle "Powered by [AppName]" footer badge.

Guardrails (Do NOT Build)

⚬ Do not build scheduling, calendars, crew/team permissions, QuickBooks sync, or inventory management.
⚬ Do not integrate Twilio or paid SMS APIs.
⚬ Keep all secrets in .env.local and provide a complete .env.example file.

Execution Plan

Work in phases and verify each phase compiles with zero TypeScript errors before moving to the next:

1. Phase 1: Scaffold Next.js app, Tailwind, shadcn/ui, PWA manifest, .env.example, and Supabase SQL migration + typed helpers.
2. Phase 2: Build Auth, /settings profile page, and /dashboard.
3. Phase 3: Build /quotes/new (audio recorder + structured-output API route) and /quotes/[id] (editor + native SMS share).
4. Phase 4: Build public /q/[public_slug] view, signature pad, Stripe Connect Express onboarding + Checkout + webhook, and Resend email triggers.
5. Phase 5: Provide a concise README.md with exact setup steps for Supabase, OpenRouter, Stripe Connect, Resend, and Vercel deployment.
