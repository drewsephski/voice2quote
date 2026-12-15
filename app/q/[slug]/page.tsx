import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { CheckCircle2, Phone } from "lucide-react"
import { formatMoney } from "@/lib/format"
import { loadQuoteBySlug } from "@/lib/public-quote"
import { ApprovalPanel, ViewTracker } from "./approval-panel"

const longDate = (value: string) =>
  new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(new Date(value))

export async function generateMetadata({ params }: PageProps<"/q/[slug]">): Promise<Metadata> {
  const quote = await loadQuoteBySlug((await params).slug)
  return {
    title: quote ? `Estimate from ${quote.profile.business_name}` : "Estimate",
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  }
}

export default async function PublicQuote({ params, searchParams }: PageProps<"/q/[slug]">) {
  const { slug } = await params
  const quote = await loadQuoteBySlug(slug)
  if (!quote) notFound()
  const query = await searchParams
  const { profile } = quote
  const depositLabel = formatMoney(quote.deposit_amount)
  const telHref = `tel:${profile.phone.replace(/[^\d+]/g, "")}`

  const open = quote.status === "draft" || quote.status === "sent" || quote.status === "viewed"
  const mode = !quote.signed ? "sign" : query.paid === "1" ? "confirming" : "pay"

  return <div className="min-h-svh bg-background">
    {quote.status === "sent" && <ViewTracker slug={slug} />}
    <main className="mx-auto max-w-xl px-4 py-6 sm:py-10">
      <header className="flex items-center gap-4">
        {profile.logo_url && (
          // eslint-disable-next-line @next/next/no-img-element -- contractor-uploaded logo
          <img src={profile.logo_url} alt="" className="size-16 shrink-0 rounded-xl border bg-white object-contain" />
        )}
        <div className="min-w-0">
          <p className="truncate text-xl font-bold">{profile.business_name}</p>
          <a href={telHref} className="mt-0.5 inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <Phone className="size-4" aria-hidden="true" />{profile.phone}
          </a>
        </div>
      </header>

      <article className="mt-5 rounded-2xl bg-card p-5 shadow-[0_1px_0_var(--line),0_12px_32px_-20px_rgb(19_35_58/0.35)] sm:p-7">
        <p className="text-sm text-muted-foreground">
          Estimate{quote.client_name ? ` for ${quote.client_name}` : ""} · {longDate(quote.created_at)}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">{quote.job_title}</h1>
        {quote.job_summary && <p className="mt-3 leading-relaxed text-muted-foreground">{quote.job_summary}</p>}

        <h2 className="sr-only">Itemized breakdown</h2>
        <ul className="mt-6 divide-y border-y">
          {quote.quote_items.map((item, i) => <li key={i} className="flex justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="font-medium">{item.description}</p>
              {(item.quantity !== 1) && <p className="text-sm text-muted-foreground tabular-nums">{Number(item.quantity)} × {formatMoney(item.unit_price)}</p>}
            </div>
            <p className="shrink-0 font-medium tabular-nums">{formatMoney(item.line_total)}</p>
          </li>)}
        </ul>

        <dl className="mt-4 grid gap-2 text-sm tabular-nums">
          <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatMoney(quote.subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">Tax ({Number(quote.tax_rate)}%)</dt><dd>{formatMoney(quote.tax_amount)}</dd></div>
          <div className="flex items-baseline justify-between border-t pt-3 font-bold"><dt className="text-lg">Total</dt><dd className="display text-3xl">{formatMoney(quote.total)}</dd></div>
          {quote.deposit_amount > 0 && <div className="flex justify-between rounded-lg bg-hivis/30 px-3 py-2 font-semibold dark:bg-hivis/15">
            <dt>Deposit due ({Number(quote.deposit_percent)}%)</dt><dd>{depositLabel}</dd>
          </div>}
        </dl>
      </article>

      <section aria-label="Approval" className="mt-5 rounded-2xl bg-card p-5 shadow-[0_1px_0_var(--line),0_12px_32px_-20px_rgb(19_35_58/0.35)] sm:p-7">
        {quote.status === "paid" && quote.paid_at
          ? <Confirmation title="Deposit paid — you’re booked" body={`You paid ${depositLabel} on ${longDate(quote.paid_at)}. ${profile.business_name} will be in touch to schedule the work.`} />
          : quote.status === "approved" && quote.approved_at
            ? <Confirmation title="Estimate approved" body={`You approved this estimate on ${longDate(quote.approved_at)}. ${profile.business_name} will be in touch to schedule the work.`} />
            : open && <ApprovalPanel slug={slug} mode={mode} acceptsPayment={quote.acceptsPayment} depositLabel={depositLabel}
                businessName={profile.business_name} canceled={query.canceled === "1"} />}
      </section>

      {profile.plan_tier === "free" && <p className="mt-8 text-center text-xs text-muted-foreground">Powered by Voice-to-Quote</p>}
    </main>
  </div>
}

function Confirmation({ title, body }: { title: string; body: string }) {
  return <div role="status" className="flex gap-3">
    <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-paid" aria-hidden="true" />
    <div>
      <p className="font-bold">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
    </div>
  </div>
}
