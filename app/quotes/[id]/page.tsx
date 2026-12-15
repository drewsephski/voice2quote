import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ChevronLeft } from "lucide-react"
import { requireContractor } from "@/lib/contractor"
import { QuoteEditor } from "./quote-editor"

export const metadata = { title: "Quote · Voice-to-Quote" }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default async function QuotePage({ params }: PageProps<"/quotes/[id]">) {
  const { id } = await params
  if (!UUID.test(id)) notFound()

  const { supabase, profile } = await requireContractor()
  if (!profile) redirect("/settings")

  const { data: quote, error } = await supabase.from("quotes")
    .select("id,public_slug,status,signed:client_signature_data,client_name,client_phone,job_title,job_summary,tax_rate,deposit_percent,created_at,quote_items(id,description,quantity,unit_price,sort_order)")
    .eq("id", id)
    .order("sort_order", { referencedTable: "quote_items" })
    .maybeSingle()
  if (error) throw new Error("Could not load this quote.")
  if (!quote) notFound()

  const appUrl = process.env.NEXT_PUBLIC_APP_URL
  if (!appUrl) throw new Error("Missing NEXT_PUBLIC_APP_URL")

  return <main className="mx-auto max-w-2xl px-4 pt-3 sm:px-8">
    <Link href="/dashboard" className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-medium hover:bg-muted">
      <ChevronLeft className="size-4" aria-hidden="true" />Quotes
    </Link>
    <QuoteEditor
      quoteId={quote.id}
      initialStatus={quote.status}
      signed={Boolean(quote.signed)}
      createdAt={quote.created_at}
      businessName={profile.business_name}
      publicUrl={new URL(`/q/${quote.public_slug}`, appUrl).href}
      initial={{
        client_name: quote.client_name,
        client_phone: quote.client_phone ?? "",
        job_title: quote.job_title,
        job_summary: quote.job_summary,
        tax_rate: String(quote.tax_rate),
        deposit_percent: String(quote.deposit_percent),
        items: quote.quote_items.map((item) => ({
          key: item.id,
          description: item.description,
          quantity: String(item.quantity),
          unit_price: item.unit_price.toFixed(2),
        })),
      }}
    />
  </main>
}
