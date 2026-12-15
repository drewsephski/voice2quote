import { after, NextResponse } from "next/server"
import type Stripe from "stripe"
import { appUrl } from "@/lib/app-url"
import { notifyDepositPaid, sendDepositReceipt } from "@/lib/email"
import { canReceiveDeposits, getStripe } from "@/lib/stripe"
import { createAdminClient } from "@/lib/supabase/admin"

// Platform events and connected-account events may come from separate endpoints with separate secrets.
const SECRETS = () => [process.env.STRIPE_WEBHOOK_SECRET, process.env.STRIPE_CONNECT_WEBHOOK_SECRET].filter(Boolean) as string[]

function verify(body: string, signature: string) {
  for (const secret of SECRETS()) {
    try {
      return getStripe().webhooks.constructEvent(body, signature, secret)
    } catch {
      // Try the next endpoint secret.
    }
  }
  return null
}

async function markPaid(session: Stripe.Checkout.Session) {
  if (session.payment_status !== "paid") return
  const quoteId = session.metadata?.quote_id
  if (!quoteId) return

  const admin = createAdminClient()
  const { data: quote, error } = await admin.from("quotes")
    .select("id,public_slug,status,approved_at,client_name,job_title,deposit_amount,profile:profiles(business_name,phone,email)")
    .eq("id", quoteId).maybeSingle()
  if (error) throw error
  if (!quote?.profile || quote.status === "paid") return

  const paidAmount = (session.amount_total ?? 0) / 100
  const now = new Date().toISOString()
  const paymentIntent = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id
  const { data: updated, error: updateError } = await admin.from("quotes").update({
    status: "paid",
    paid_at: now,
    approved_at: quote.approved_at ?? now,
    stripe_payment_intent_id: paymentIntent ?? null,
  }).eq("id", quote.id).neq("status", "paid").select("id").maybeSingle()
  if (updateError) throw updateError
  // A concurrent delivery already recorded the payment and sent the emails.
  if (!updated) return

  const { profile } = quote
  const clientEmail = session.customer_details?.email
  after(() => Promise.all([
    notifyDepositPaid(profile.email, { ...quote, amount: paidAmount, quoteUrl: appUrl(`/quotes/${quote.id}`) }),
    clientEmail && sendDepositReceipt(clientEmail, {
      businessName: profile.business_name,
      businessPhone: profile.phone,
      job_title: quote.job_title,
      amount: paidAmount,
      publicUrl: appUrl(`/q/${quote.public_slug}`),
    }),
  ]))
}

async function syncAccount(account: Stripe.Account) {
  const { error } = await createAdminClient().from("profiles")
    .update({ stripe_onboarding_complete: canReceiveDeposits(account) })
    .eq("stripe_account_id", account.id)
  if (error) throw error
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature")
  const body = await request.text()
  if (!signature || SECRETS().length === 0) return NextResponse.json({ error: "Webhook not configured" }, { status: 400 })

  const event = verify(body, signature)
  if (!event) return NextResponse.json({ error: "Invalid signature" }, { status: 400 })

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await markPaid(event.data.object)
        break
      case "account.updated":
        await syncAccount(event.data.object)
        break
    }
  } catch (err) {
    // A 500 makes Stripe retry; the handlers are safe to repeat.
    console.error(`Stripe webhook ${event.type} failed`, err)
    return NextResponse.json({ error: "Handler failed" }, { status: 500 })
  }
  return NextResponse.json({ received: true })
}
