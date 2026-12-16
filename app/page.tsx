import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { LandingPage } from "@/components/landing/landing-page"
import { siteUrl } from "@/lib/site-url"
import { createClient } from "@/lib/supabase/server"

const name = "Voice-to-Quote"
const title = "Voice-to-Quote | Voice Estimating for Solo Contractors"
const description =
  "Turn spoken or typed job notes into an itemized estimate. Review it, text the link from your phone, and let your client sign in their browser. Three free quotes a month."

const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name,
  url: siteUrl.href,
}

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: name,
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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(website).replace(/</g, "\\u003c") }}
      />
      <LandingPage />
    </>
  )
}
