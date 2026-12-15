import "server-only"

import { cache } from "react"
import { MIN_DEPOSIT, stripeConfigured } from "@/lib/stripe"
import { createAdminClient } from "@/lib/supabase/admin"

export const PUBLIC_SLUG = /^q_[0-9a-f]{32}$/

// Public links carry no session, so this reads with the service role.
// Only the fields a client may see leave this module (see toPublicView).
export const loadQuoteBySlug = cache(async (slug: string) => {
  if (!PUBLIC_SLUG.test(slug)) return null
  const { data, error } = await createAdminClient().from("quotes")
    .select(`id,public_slug,user_id,status,client_name,job_title,job_summary,subtotal,tax_rate,tax_amount,total,
      deposit_percent,deposit_amount,approved_at,paid_at,created_at,signed:client_signature_data,
      quote_items(description,quantity,unit_price,line_total,sort_order),
      profile:profiles(business_name,phone,email,logo_url,plan_tier,stripe_account_id,stripe_onboarding_complete)`)
    .eq("public_slug", slug)
    .order("sort_order", { referencedTable: "quote_items" })
    .maybeSingle()
  if (error) throw new Error("Could not load this estimate.")
  if (!data?.profile) return null
  const { profile, signed, ...quote } = data
  return {
    ...quote,
    profile,
    signed: Boolean(signed),
    acceptsPayment: stripeConfigured() && profile.stripe_onboarding_complete && Boolean(profile.stripe_account_id)
      && quote.deposit_amount >= MIN_DEPOSIT,
  }
})

export type QuoteBySlug = NonNullable<Awaited<ReturnType<typeof loadQuoteBySlug>>>
