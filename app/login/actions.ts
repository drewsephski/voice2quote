"use server"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

type LinkState = { error?: string; sent?: string }

export async function requestLink(_previous: LinkState, form: FormData): Promise<LinkState> {
  const email = form.get("email")
  if (typeof email !== "string" || email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return { error: "Enter a valid email address." }
  }
  const origin = process.env.NEXT_PUBLIC_APP_URL
  if (!origin) throw new Error("Missing NEXT_PUBLIC_APP_URL")
  const supabase = await createClient("read-write")
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim(),
    options: { emailRedirectTo: new URL("/auth/confirm", origin).href },
  })
  if (error) return { error: error.status === 429 ? "Too many requests. Wait a minute and try again." : "We couldn’t send your sign-in link. Please try again." }
  return { sent: email.trim() }
}

export async function signOut() {
  const supabase = await createClient("read-write")
  const { error } = await supabase.auth.signOut({ scope: "local" })
  if (error) throw new Error("Could not sign out. Please try again.")
  redirect("/login")
}
