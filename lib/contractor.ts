import "server-only"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { FREE_MONTHLY_QUOTES, currentMonthStartUtc } from "@/lib/plan"

export async function requireContractor() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getClaims()
  if (error && (error.status ?? 500) >= 500) throw new Error("Could not verify your session.")
  if (!data?.claims.sub || !data.claims.email) redirect("/login")

  const { sub: id, email } = data.claims
  const { data: profile, error: profileError } = await supabase.from("profiles")
    .select("business_name,phone,email,logo_url,default_tax_rate,default_deposit_percent,plan_tier,stripe_account_id,stripe_onboarding_complete")
    .eq("id", id).maybeSingle()
  if (profileError) throw new Error("Could not load your business profile.")
  return { supabase, id, email, profile }
}

type ServerClient = Awaited<ReturnType<typeof createClient>>

// Display and pre-check only. The database trigger is what enforces the limit.
export async function getQuota(supabase: ServerClient, userId: string, planTier: "free" | "pro") {
  if (planTier !== "free") return { limited: false, used: 0, reached: false } as const
  const { data, error } = await supabase.from("monthly_quote_usage").select("quotes_created")
    .eq("user_id", userId).eq("month_start", currentMonthStartUtc()).maybeSingle()
  if (error) throw new Error("Could not load your monthly quote usage.")
  const used = data?.quotes_created ?? 0
  return { limited: true, used, reached: used >= FREE_MONTHLY_QUOTES } as const
}
