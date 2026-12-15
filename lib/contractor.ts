import "server-only"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export async function requireContractor() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getClaims()
  if (error && (error.status ?? 500) >= 500) throw new Error("Could not verify your session.")
  if (!data?.claims.sub || !data.claims.email) redirect("/login")

  const { sub: id, email } = data.claims
  const { data: profile, error: profileError } = await supabase.from("profiles")
    .select("business_name,phone,email,logo_url,default_tax_rate,default_deposit_percent,plan_tier")
    .eq("id", id).maybeSingle()
  if (profileError) throw new Error("Could not load your business profile.")
  return { supabase, id, email, profile }
}
