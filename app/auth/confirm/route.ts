import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const code = params.get("code")
  const hash = params.get("token_hash")
  const supabase = await createClient("read-write")
  let destination = "/login?link=invalid"
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) destination = "/dashboard"
  } else if (hash && params.get("type") === "email") {
    const { error } = await supabase.auth.verifyOtp({ token_hash: hash, type: "email" })
    if (!error) destination = "/dashboard"
  }
  const response = NextResponse.redirect(new URL(destination, request.url), 303)
  response.headers.set("Cache-Control", "private, no-store")
  response.headers.set("Referrer-Policy", "no-referrer")
  return response
}
