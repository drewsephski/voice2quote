import "server-only"

import { createExpressAccount, createOnboardingLink } from "@/lib/stripe"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

// Returns a Stripe-hosted onboarding URL, creating the Express account on first use.
// Returns null when there's no signed-in contractor with a profile.
export async function onboardingUrlForCurrentUser() {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getClaims()
  const userId = auth?.claims.sub
  if (!userId) return null
  const { data: profile } = await supabase.from("profiles")
    .select("business_name,email,stripe_account_id").eq("id", userId).maybeSingle()
  if (!profile) return null

  let accountId = profile.stripe_account_id
  if (!accountId) {
    const account = await createExpressAccount(userId, profile)
    const admin = createAdminClient()
    // Payment destinations are server-managed: contractors have no grant on this column.
    const { data: saved, error } = await admin.from("profiles").update({ stripe_account_id: account.id })
      .eq("id", userId).is("stripe_account_id", null).select("stripe_account_id").maybeSingle()
    if (error) throw error
    accountId = saved?.stripe_account_id
      ?? (await admin.from("profiles").select("stripe_account_id").eq("id", userId).single()).data?.stripe_account_id
      ?? null
    if (!accountId) throw new Error("Could not save the Stripe account")
  }
  return createOnboardingLink(accountId)
}
