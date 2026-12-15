import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { LandingPage } from "@/components/landing/landing-page"
import { createClient } from "@/lib/supabase/server"

const title = "Voice-to-Quote — Voice Estimates & Deposits for Solo Tradespeople"
const description =
  "Speak the job for ten seconds, text your client a clean estimate link, and collect their signature and deposit before you roll out. Free for 3 quotes a month."

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Voice-to-Quote",
    title,
    description,
    images: [{ url: "/og", width: 1200, height: 630, alt: "Voice-to-Quote: voice note to signed quote and paid deposit" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og"],
  },
}

export default async function Home({ searchParams }: PageProps<"/">) {
  // Supabase falls back to the configured Site URL for unlisted redirect URLs.
  const { code, error } = await searchParams
  if (typeof code === "string") redirect(`/auth/confirm?code=${encodeURIComponent(code)}`)
  if (error) redirect("/login?link=invalid")

  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  if (data?.claims.sub) redirect("/dashboard")

  return <LandingPage />
}
