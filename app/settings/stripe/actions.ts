"use server"

import { redirect } from "next/navigation"
import { stripeConfigured } from "@/lib/stripe"
import { onboardingUrlForCurrentUser } from "./onboarding"

export async function connectBankAccount() {
  if (!stripeConfigured()) redirect("/settings?stripe=unavailable")
  let url: string | null
  try {
    url = await onboardingUrlForCurrentUser()
  } catch (err) {
    console.error("Stripe onboarding failed", err)
    redirect("/settings?stripe=error")
  }
  redirect(url ?? "/login")
}
