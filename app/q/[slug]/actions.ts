"use server"

import { after } from "next/server"
import { appUrl } from "@/lib/app-url"
import { notifyQuoteApproved, notifyQuoteViewed } from "@/lib/email"
import { formatMoney } from "@/lib/format"
import { loadQuoteBySlug, PUBLIC_SLUG, type QuoteBySlug } from "@/lib/public-quote"
import { getStripe, toCents } from "@/lib/stripe"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

export type ApprovalResult = { ok: true; redirectTo?: string } | { ok: false; error: string }

const OPEN_STATUSES = ["draft", "sent", "viewed"] as const
const MAX_SIGNATURE_CHARS = 400_000
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

function validSignature(dataUrl: unknown): dataUrl is string {
  if (typeof dataUrl !== "string" || dataUrl.length > MAX_SIGNATURE_CHARS) return false
  const match = /^data:image\/png;base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl)
  if (!match) return false
  const bytes = Buffer.from(match[1], "base64")
  return bytes.length > 100 && PNG_MAGIC.every((b, i) => bytes[i] === b)
}

const isOpen = (status: string) => (OPEN_STATUSES as readonly string[]).includes(status)

async function createDepositCheckout(quote: QuoteBySlug) {
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    line_items: [{
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: toCents(quote.deposit_amount),
        product_data: {
          name: `Deposit: ${quote.job_title}`,
          description: `${Number(quote.deposit_percent)}% deposit on a ${formatMoney(quote.total)} estimate from ${quote.profile.business_name}`,
        },
      },
    }],
    payment_intent_data: {
      transfer_data: { destination: quote.profile.stripe_account_id! },
      metadata: { quote_id: quote.id },
    },
    metadata: { quote_id: quote.id },
    client_reference_id: quote.id,
    success_url: appUrl(`/q/${quote.public_slug}?paid=1`),
    cancel_url: appUrl(`/q/${quote.public_slug}?canceled=1`),
  })
  if (!session.url) throw new Error("Stripe returned no Checkout URL")
  return session.url
}

export async function markQuoteViewed(slug: string) {
  if (!PUBLIC_SLUG.test(slug)) return
  const quote = await loadQuoteBySlug(slug)
  if (!quote || quote.status !== "sent") return

  // The contractor previewing their own link isn't a client view.
  const { data: auth } = await (await createClient()).auth.getClaims()
  if (auth?.claims.sub === quote.user_id) return

  const { data: updated, error } = await createAdminClient().from("quotes")
    .update({ status: "viewed" }).eq("id", quote.id).eq("status", "sent").select("id").maybeSingle()
  if (error) console.error("markQuoteViewed failed", error)
  if (!updated) return

  after(() => notifyQuoteViewed(quote.profile.email, { ...quote, quoteUrl: appUrl(`/quotes/${quote.id}`) }))
}

export async function approveQuote(slug: string, signature: unknown): Promise<ApprovalResult> {
  if (!validSignature(signature)) return { ok: false, error: "Please sign in the box above, then try again." }
  const quote = await loadQuoteBySlug(slug)
  if (!quote) return { ok: false, error: "We couldn’t find this estimate." }
  if (!isOpen(quote.status)) return { ok: false, error: "This estimate has already been approved." }

  const admin = createAdminClient()
  try {
    if (quote.acceptsPayment) {
      // Approval completes when the deposit is paid (see the Stripe webhook).
      const { error } = await admin.from("quotes").update({ client_signature_data: signature })
        .eq("id", quote.id).in("status", OPEN_STATUSES)
      if (error) throw error
      return { ok: true, redirectTo: await createDepositCheckout(quote) }
    }

    const { data: updated, error } = await admin.from("quotes")
      .update({ client_signature_data: signature, status: "approved", approved_at: new Date().toISOString() })
      .eq("id", quote.id).in("status", OPEN_STATUSES).select("id").maybeSingle()
    if (error) throw error
    if (!updated) return { ok: false, error: "This estimate has already been approved." }
  } catch (err) {
    console.error("approveQuote failed", err)
    return { ok: false, error: "Something went wrong. Please try again." }
  }

  after(() => notifyQuoteApproved(quote.profile.email, { ...quote, quoteUrl: appUrl(`/quotes/${quote.id}`) }))
  return { ok: true }
}

export async function payDeposit(slug: string): Promise<ApprovalResult> {
  const quote = await loadQuoteBySlug(slug)
  if (!quote) return { ok: false, error: "We couldn’t find this estimate." }
  if (!isOpen(quote.status)) return { ok: false, error: "This deposit has already been paid." }
  if (!quote.signed || !quote.acceptsPayment) return { ok: false, error: "Please sign the estimate first." }
  try {
    return { ok: true, redirectTo: await createDepositCheckout(quote) }
  } catch (err) {
    console.error("payDeposit failed", err)
    return { ok: false, error: "We couldn’t start the payment. Please try again." }
  }
}
