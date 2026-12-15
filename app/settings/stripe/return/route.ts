import { NextResponse, type NextRequest } from "next/server"
import { canReceiveDeposits, getStripe } from "@/lib/stripe"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

// Stripe returns here after onboarding. The account.updated webhook keeps the flag current later.
export async function GET(request: NextRequest) {
  const to = (path: string) => NextResponse.redirect(new URL(path, request.url), 303)
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getClaims()
  const userId = auth?.claims.sub
  if (!userId) return to("/login")

  const { data: profile } = await supabase.from("profiles").select("stripe_account_id").eq("id", userId).maybeSingle()
  if (!profile?.stripe_account_id) return to("/settings")

  try {
    const complete = canReceiveDeposits(await getStripe().accounts.retrieve(profile.stripe_account_id))
    const { error } = await createAdminClient().from("profiles")
      .update({ stripe_onboarding_complete: complete }).eq("id", userId)
    if (error) throw error
    return to(`/settings?stripe=${complete ? "connected" : "pending"}`)
  } catch (err) {
    console.error("Stripe onboarding return failed", err)
    return to("/settings?stripe=error")
  }
}
