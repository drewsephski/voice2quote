"use server"

import { revalidatePath } from "next/cache"
import { calculateTotals } from "@/lib/quote-math"
import { issuesByPath, quoteFormSchema, type QuoteFormInput } from "@/lib/quote-schema"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

export type ActionResult = { ok: true } | { ok: false; error: string; issues?: Record<string, string> }

const LOCKED = new Set(["approved", "paid"])

async function loadOwnQuote(quoteId: string) {
  const supabase = await createClient("read-write")
  const { data: auth } = await supabase.auth.getClaims()
  if (!auth?.claims.sub) return { supabase, quote: null, error: "Your session expired. Sign in again." }
  // RLS limits this to the signed-in contractor's own quotes.
  const { data: quote, error } = await supabase.from("quotes").select("id,status,signed:client_signature_data").eq("id", quoteId).maybeSingle()
  if (error || !quote) return { supabase, quote: null, error: "We couldn’t find this quote." }
  return { supabase, quote, error: null }
}

export async function saveQuote(quoteId: string, input: QuoteFormInput): Promise<ActionResult> {
  const parsed = quoteFormSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: "Fix the highlighted fields.", issues: issuesByPath(parsed.error) }

  const { supabase, quote, error } = await loadOwnQuote(quoteId)
  if (!quote) return { ok: false, error: error! }
  if (LOCKED.has(quote.status)) return { ok: false, error: "This quote is already approved and can’t be edited." }
  // The client signed these exact amounts, and a deposit checkout may be open.
  if (quote.signed) return { ok: false, error: "The client has signed this quote, so it can’t be edited." }

  const { items, ...fields } = parsed.data
  const { data: previous, error: listError } = await supabase.from("quote_items").select("id").eq("quote_id", quoteId)
  if (listError) return { ok: false, error: "We couldn’t save your changes. Please try again." }

  // Insert the new rows before removing the old ones, so a failure never leaves the quote empty.
  const { error: insertError } = await supabase.from("quote_items")
    .insert(items.map((item, sort_order) => ({ quote_id: quoteId, sort_order, ...item })))
  if (insertError) return { ok: false, error: "We couldn’t save your line items. Please try again." }

  const { error: updateError } = await supabase.from("quotes").update({
    ...fields,
    client_phone: fields.client_phone || null,
    ...calculateTotals(items, fields.tax_rate, fields.deposit_percent),
  }).eq("id", quoteId)

  const staleIds = previous.map((row) => row.id)
  const { error: deleteError } = staleIds.length
    ? await supabase.from("quote_items").delete().in("id", staleIds)
    : { error: null }

  if (updateError || deleteError) {
    console.error("saveQuote failed", updateError ?? deleteError)
    return { ok: false, error: "We couldn’t save all of your changes. Please try again." }
  }

  revalidatePath(`/quotes/${quoteId}`)
  revalidatePath("/dashboard")
  return { ok: true }
}

export async function markQuoteSent(quoteId: string): Promise<ActionResult> {
  const { quote, error } = await loadOwnQuote(quoteId)
  if (!quote) return { ok: false, error: error! }
  if (quote.status !== "draft") return { ok: true }

  // Status changes are server-managed: contractors have no UPDATE grant on quotes.status.
  try {
    const { error: updateError } = await createAdminClient().from("quotes")
      .update({ status: "sent" }).eq("id", quoteId).eq("status", "draft")
    if (updateError) throw updateError
  } catch (err) {
    console.error("markQuoteSent failed", err)
    return { ok: false, error: "We couldn’t mark this quote as sent. Please try again." }
  }

  revalidatePath(`/quotes/${quoteId}`)
  revalidatePath("/dashboard")
  return { ok: true }
}
