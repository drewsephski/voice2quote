import { NextResponse } from "next/server"
import { parseQuote, QuoteParseError, type QuoteInput } from "@/lib/ai/parse-quote"
import { getQuota } from "@/lib/contractor"
import { calculateTotals } from "@/lib/quote-math"
import { createClient } from "@/lib/supabase/server"

export const maxDuration = 60

// 16 kHz mono 16-bit WAV is 32 KB per second; the recorder stops at 90 seconds.
const MAX_AUDIO_BYTES = 4 * 1024 * 1024
const MAX_TEXT_CHARS = 5000

const fail = (status: number, error: string, code?: string) =>
  NextResponse.json({ error, code }, { status, headers: { "Cache-Control": "no-store" } })

function isWav(bytes: Uint8Array) {
  const ascii = (start: number) => String.fromCharCode(...bytes.subarray(start, start + 4))
  return bytes.length > 44 && ascii(0) === "RIFF" && ascii(8) === "WAVE"
}

export async function POST(request: Request) {
  const supabase = await createClient("read-write")
  const { data: auth } = await supabase.auth.getClaims()
  const userId = auth?.claims.sub
  if (!userId) return fail(401, "Your session expired. Sign in again to create a quote.")

  const { data: profile, error: profileError } = await supabase.from("profiles")
    .select("plan_tier,default_tax_rate,default_deposit_percent").eq("id", userId).maybeSingle()
  if (profileError) return fail(500, "We couldn’t load your business profile. Please try again.")
  if (!profile) return fail(409, "Finish setting up your business before creating quotes.", "setup_required")

  // Check before calling the model so a blocked request costs nothing.
  if ((await getQuota(supabase, userId, profile.plan_tier)).reached) {
    return fail(403, "You’ve used this month’s free quotes. Upgrade to Pro for unlimited quotes.", "quota_reached")
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return fail(400, "Send a voice recording or job details.")
  }

  let input: QuoteInput
  const audio = form.get("audio")
  const text = form.get("text")
  if (audio instanceof File && audio.size > 0) {
    if (audio.size > MAX_AUDIO_BYTES) return fail(413, "That recording is too long. Keep it under 90 seconds.")
    const wav = new Uint8Array(await audio.arrayBuffer())
    if (!isWav(wav)) return fail(415, "We couldn’t read that recording. Try again or type the job details.")
    input = { kind: "audio", wav }
  } else if (typeof text === "string" && text.trim().length >= 10) {
    if (text.length > MAX_TEXT_CHARS) return fail(413, "Keep job details under 5,000 characters.")
    input = { kind: "text", text: text.trim() }
  } else {
    return fail(400, "Add a few more details about the job.")
  }

  let quote
  try {
    quote = await parseQuote(input, {
      taxRate: profile.default_tax_rate,
      depositPercent: profile.default_deposit_percent,
    })
  } catch (error) {
    console.error("parse-quote: AI request failed", error instanceof QuoteParseError ? error.message : error)
    return fail(502, "We couldn’t turn that into a quote. Try again, or type the job details instead.")
  }

  const totals = calculateTotals(quote.line_items, quote.tax_rate, quote.deposit_percent)
  const { data: created, error: insertError } = await supabase.from("quotes").insert({
    user_id: userId,
    client_name: quote.client_name,
    job_title: quote.job_title,
    job_summary: quote.job_summary,
    tax_rate: quote.tax_rate,
    deposit_percent: quote.deposit_percent,
    raw_transcript: quote.transcript,
    ...totals,
  }).select("id").single()

  if (insertError) {
    if (insertError.code === "P0001") {
      return fail(403, "You’ve used this month’s free quotes. Upgrade to Pro for unlimited quotes.", "quota_reached")
    }
    console.error("parse-quote: quote insert failed", insertError)
    return fail(500, "We couldn’t save your quote. Please try again.")
  }

  if (quote.line_items.length > 0) {
    const { error: itemsError } = await supabase.from("quote_items").insert(
      quote.line_items.map((item, sort_order) => ({ quote_id: created.id, sort_order, ...item })),
    )
    if (itemsError) {
      console.error("parse-quote: line item insert failed", itemsError)
      await supabase.from("quotes").delete().eq("id", created.id)
      return fail(500, "We couldn’t save your quote. Please try again.")
    }
  }

  return NextResponse.json({ id: created.id }, { status: 201, headers: { "Cache-Control": "no-store" } })
}
