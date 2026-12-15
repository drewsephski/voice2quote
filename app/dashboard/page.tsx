import Link from "next/link"
import { redirect } from "next/navigation"
import { ChevronRight } from "lucide-react"
import { WorkspaceHeader } from "@/components/workspace/header"
import { StatusBadge } from "@/components/workspace/status-badge"
import { requireContractor } from "@/lib/contractor"
import { formatMoney, formatShortDate } from "@/lib/format"
import { FREE_MONTHLY_QUOTES, currentMonthStartUtc, nextMonthStartUtc } from "@/lib/plan"
import { NewQuoteButton } from "./new-quote-button"

export const metadata = { title: "Quotes · Voice-to-Quote" }

const FILTERS = ["all", "sent", "viewed", "approved", "paid"] as const

export default async function Dashboard({ searchParams }: PageProps<"/dashboard">) {
  const { supabase, id, profile } = await requireContractor()
  if (!profile) redirect("/settings")

  const requested = (await searchParams).status
  const filter = FILTERS.find((f) => f === requested) ?? "all"

  let quotesQuery = supabase.from("quotes")
    .select("id,client_name,job_title,status,total,created_at")
    .eq("user_id", id).order("created_at", { ascending: false }).limit(100)
  if (filter !== "all") quotesQuery = quotesQuery.eq("status", filter)

  const [quotes, usage] = await Promise.all([
    quotesQuery,
    supabase.from("monthly_quote_usage").select("quotes_created")
      .eq("user_id", id).eq("month_start", currentMonthStartUtc()).maybeSingle(),
  ])
  if (quotes.error || usage.error) throw new Error("Could not load your quotes.")

  const isFree = profile.plan_tier === "free"
  const used = usage.data?.quotes_created ?? 0
  const resetsOn = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", timeZone: "UTC" }).format(nextMonthStartUtc())

  return <>
    <WorkspaceHeader current="dashboard" />
    <main className="mx-auto max-w-4xl px-4 pt-6 pb-32 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Quotes</h1>
        {isFree && <p className="text-sm text-muted-foreground">
          <strong className="font-semibold text-foreground">{Math.min(used, FREE_MONTHLY_QUOTES)} of {FREE_MONTHLY_QUOTES}</strong> free quotes used this month
        </p>}
      </div>

      <nav aria-label="Filter quotes by status" className="-mx-4 mt-5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex gap-2">
          {FILTERS.map((f) => <li key={f}>
            <Link href={f === "all" ? "/dashboard" : `/dashboard?status=${f}`} aria-current={f === filter ? "page" : undefined}
              className="grid min-h-11 place-items-center rounded-full border px-4 text-sm font-medium capitalize whitespace-nowrap hover:bg-muted aria-[current=page]:border-foreground aria-[current=page]:bg-foreground aria-[current=page]:text-background">
              {f}
            </Link>
          </li>)}
        </ul>
      </nav>

      {quotes.data.length === 0
        ? <div className="mt-10 rounded-2xl border border-dashed px-6 py-14 text-center">
            <p className="font-medium">{filter === "all" ? "No quotes yet" : `No ${filter} quotes`}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {filter === "all" ? "Tap New Voice Quote and describe the job to create your first estimate." : "Quotes appear here as their status changes."}
            </p>
          </div>
        : <ul className="mt-5 divide-y rounded-2xl border">
            {quotes.data.map((q) => <li key={q.id}>
              <Link href={`/quotes/${q.id}`} className="flex min-h-18 items-center gap-3 px-4 py-3 hover:bg-muted/60">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{q.client_name}</p>
                  <p className="truncate text-sm text-muted-foreground">{q.job_title} · {formatShortDate(q.created_at)}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="font-semibold tabular-nums">{formatMoney(q.total)}</span>
                  <StatusBadge status={q.status} />
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>
            </li>)}
          </ul>}
    </main>
    <div className="pointer-events-none fixed inset-x-0 bottom-0 flex justify-center px-4 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <div className="pointer-events-auto">
        <NewQuoteButton limitReached={isFree && used >= FREE_MONTHLY_QUOTES} limit={FREE_MONTHLY_QUOTES} resetsOn={resetsOn} />
      </div>
    </div>
  </>
}
