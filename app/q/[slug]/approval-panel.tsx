"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { approveQuote, markQuoteViewed, payDeposit } from "./actions"
import { SignaturePad, type SignaturePadHandle } from "./signature-pad"

type Props = {
  slug: string
  mode: "sign" | "pay" | "confirming"
  acceptsPayment: boolean
  depositLabel: string
  businessName: string
  canceled: boolean
}

export function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => { void markQuoteViewed(slug) }, [slug])
  return null
}

export function ApprovalPanel({ slug, mode, acceptsPayment, depositLabel, businessName, canceled }: Props) {
  const router = useRouter()
  const pad = useRef<SignaturePadHandle>(null)
  const [hasInk, setHasInk] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  // Stripe redirects back before the webhook lands; poll briefly for the paid status.
  useEffect(() => {
    if (mode !== "confirming") return
    let tries = 0
    const timer = window.setInterval(() => {
      tries += 1
      router.refresh()
      if (tries >= 10) window.clearInterval(timer)
    }, 3000)
    return () => window.clearInterval(timer)
  }, [mode, router])

  const finish = (result: Awaited<ReturnType<typeof approveQuote>>) => {
    if (!result.ok) {
      setError(result.error)
      router.refresh()
      return
    }
    if (result.redirectTo) window.location.assign(result.redirectTo)
    else router.refresh()
  }

  if (mode === "confirming") {
    return <div role="status" className="flex items-center gap-3 rounded-2xl bg-muted px-5 py-4">
      <Loader2 className="size-5 shrink-0 motion-safe:animate-spin" aria-hidden="true" />
      <p className="text-sm">Payment received. Confirming with {businessName}…</p>
    </div>
  }

  const busy = pending ? <><Loader2 className="motion-safe:animate-spin" aria-hidden="true" />{acceptsPayment ? "Opening secure checkout…" : "Approving…"}</> : null

  if (mode === "pay") {
    return <div className="grid gap-3">
      {canceled && <p className="text-sm text-muted-foreground">Payment wasn’t completed. You can try again whenever you’re ready.</p>}
      <p className="text-sm">You’ve signed this estimate. Pay the deposit to confirm your booking.</p>
      <Button className="h-14 rounded-xl text-base font-bold" disabled={pending}
        onClick={() => startTransition(async () => finish(await payDeposit(slug)))}>
        {busy ?? `Pay Deposit (${depositLabel})`}
      </Button>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  }

  return <div className="grid gap-3">
    <div className="flex items-end justify-between">
      <p className="text-sm font-bold">Sign below to approve</p>
      <button type="button" className="min-h-11 px-2 text-sm text-muted-foreground underline-offset-4 hover:underline disabled:opacity-50"
        disabled={!hasInk || pending} onClick={() => pad.current?.clear()}>Clear</button>
    </div>
    <SignaturePad ref={pad} onInkChange={(ink) => { setHasInk(ink); if (ink) setError(null) }} disabled={pending} />
    <p className="text-xs text-muted-foreground">By signing, you approve this estimate from {businessName}.</p>
    <Button className="h-14 rounded-xl text-base font-bold" disabled={pending}
      onClick={() => {
        if (!hasInk || !pad.current) {
          setError("Please sign in the box above.")
          return
        }
        const signature = pad.current.toDataURL()
        startTransition(async () => finish(await approveQuote(slug, signature)))
      }}>
      {busy ?? (acceptsPayment ? `Approve & Pay Deposit (${depositLabel})` : "Approve Quote")}
    </Button>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>
}
