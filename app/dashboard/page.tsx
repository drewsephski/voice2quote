import Link from "next/link"
import { redirect } from "next/navigation"
import { ChevronRight } from "lucide-react"
import { SlidingNav } from "@/components/ui/sliding-nav"
import { WorkspaceHeader } from "@/components/workspace/header"
import { StatusBadge } from "@/components/workspace/status-badge"
import { getQuota, requireContractor } from "@/lib/contractor"
import { formatMoney, formatShortDate } from "@/lib/format"
import { FREE_MONTHLY_QUOTES, nextMonthStartUtc } from "@/lib/plan"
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

  const [quotes, quota] = await Promise.all([quotesQuery, getQuota(supabase, id, profile.plan_tier)])
  if (quotes.error) throw new Error("Could not load your quotes.")
  const resetsOn = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", timeZone: "UTC" }).format(nextMonthStartUtc())

  return <>
    <WorkspaceHeader current="dashboard" />
    <main className="mx-auto max-w-4xl px-4 pt-6 pb-32 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="display text-4xl sm:text-5xl">Quotes</h1>
        {quota.limited && <p className="text-sm text-muted-foreground">
          <strong className="font-semibold text-foreground">{Math.min(quota.used, FREE_MONTHLY_QUOTES)} of {FREE_MONTHLY_QUOTES}</strong> free quotes used this month
        </p>}
      </div>

      <div className="-mx-4 mt-5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <SlidingNav
          label="Filter quotes by status"
          current={filter}
          items={FILTERS.map((f) => ({ key: f, href: f === "all" ? "/dashboard" : `/dashboard?status=${f}`, label: f }))}
          className="w-max gap-2"
          itemClassName="grid min-h-11 place-items-center rounded-full border px-4 text-sm font-medium capitalize whitespace-nowrap hover:bg-muted data-active:border-transparent data-active:text-background data-active:hover:bg-transparent"
          indicatorClassName="rounded-full bg-foreground"
        />
      </div>

      {quotes.data.length === 0
        ? <div className="mt-8 rounded-2xl border-2 border-dashed px-6 py-14 text-center">
            <p className="text-lg font-bold">{filter === "all" ? "No quotes yet" : `No ${filter} quotes`}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {filter === "all" ? "Tap New Voice Quote and describe the job to create your first estimate." : "Quotes appear here as their status changes."}
            </p>
          </div>
        : <ul className="mt-6 divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-border">
            {quotes.data.map((q) => <li key={q.id}>
              <Link href={`/quotes/${q.id}`} className="flex min-h-18 items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/60 sm:px-5">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{q.client_name}</p>
                  <p className="truncate text-sm text-muted-foreground">{q.job_title} · {formatShortDate(q.created_at)}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="wide font-bold tabular-nums">{formatMoney(q.total)}</span>
                  <StatusBadge status={q.status} />
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>
            </li>)}
          </ul>}
    </main>
    <div className="pointer-events-none fixed inset-x-0 bottom-0 flex justify-center px-4 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <div className="pointer-events-auto">
        <NewQuoteButton limitReached={quota.reached} limit={FREE_MONTHLY_QUOTES} resetsOn={resetsOn} />
      </div>
    </div>
  </>
}
