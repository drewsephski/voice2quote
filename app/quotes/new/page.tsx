import Link from "next/link"
import { redirect } from "next/navigation"
import { ChevronLeft } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { getQuota, requireContractor } from "@/lib/contractor"
import { FREE_MONTHLY_QUOTES, nextMonthStartUtc } from "@/lib/plan"
import { QuoteCapture } from "./quote-capture"

export const metadata = { title: "New quote · Voice-to-Quote" }

export default async function NewQuote() {
  const { supabase, id, profile } = await requireContractor()
  if (!profile) redirect("/settings")
  const quota = await getQuota(supabase, id, profile.plan_tier)
  const resetsOn = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", timeZone: "UTC" }).format(nextMonthStartUtc())

  return <main className="mx-auto max-w-md px-4 pt-3 pb-12">
    <Link href="/dashboard" className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-medium hover:bg-muted">
      <ChevronLeft className="size-4" aria-hidden="true" />Quotes
    </Link>
    <h1 className="display mt-4 text-4xl">New voice quote</h1>
    {quota.reached
      ? <div className="mt-8 rounded-2xl bg-card px-6 py-10 text-center ring-1 ring-border">
          <p className="text-lg font-semibold">You’ve used this month’s free quotes</p>
          <p className="mt-2 text-muted-foreground">
            The Free plan includes {FREE_MONTHLY_QUOTES} new quotes per month. Upgrade to Pro for unlimited quotes, or create more after your limit resets on {resetsOn}.
          </p>
          <Link href="/dashboard" className={buttonVariants({ variant: "outline", className: "mt-6 h-11 px-5" })}>Back to quotes</Link>
        </div>
      : <>
          <p className="mt-3 mb-6 text-lg leading-relaxed text-muted-foreground">
            Say the client’s name, the work, and your prices. We’ll turn it into an estimate you can edit.
          </p>
          <QuoteCapture />
        </>}
  </main>
}
