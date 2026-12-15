import "server-only"

import Stripe from "stripe"
import { appUrl } from "@/lib/app-url"

let client: Stripe | undefined

export const stripeConfigured = () => Boolean(process.env.STRIPE_SECRET_KEY)

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new Error("Missing STRIPE_SECRET_KEY")
  client ??= new Stripe(key, {
    httpClient: Stripe.createFetchHttpClient(),
    appInfo: { name: "Voice-to-Quote" },
  })
  return client
}

// Destination charges need the connected account's transfers capability.
export function canReceiveDeposits(account: Stripe.Account) {
  return Boolean(account.details_submitted) && account.capabilities?.transfers === "active"
}

export async function createExpressAccount(userId: string, profile: { email: string; business_name: string }) {
  return getStripe().accounts.create({
    type: "express",
    email: profile.email,
    business_profile: { name: profile.business_name },
    capabilities: { card_payments: { requested: true }, transfers: { requested: true } },
    metadata: { user_id: userId },
  }, { idempotencyKey: `express-account-${userId}` })
}

export async function createOnboardingLink(accountId: string) {
  const link = await getStripe().accountLinks.create({
    account: accountId,
    type: "account_onboarding",
    refresh_url: appUrl("/settings/stripe/refresh"),
    return_url: appUrl("/settings/stripe/return"),
  })
  return link.url
}

// Stripe rejects card charges under $0.50.
export const MIN_DEPOSIT = 0.5
export const toCents = (amount: number) => Math.round(amount * 100)
