import { NextResponse, type NextRequest } from "next/server"
import { onboardingUrlForCurrentUser } from "../onboarding"

// Stripe sends contractors here when an onboarding link expires or was already used.
export async function GET(request: NextRequest) {
  let url: string | null
  try {
    url = await onboardingUrlForCurrentUser()
  } catch (err) {
    console.error("Stripe onboarding refresh failed", err)
    url = "/settings?stripe=error"
  }
  return NextResponse.redirect(new URL(url ?? "/login", request.url), 303)
}
