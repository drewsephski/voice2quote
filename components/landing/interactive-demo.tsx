"use client"

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react"
import { Mic, RotateCcw } from "lucide-react"
import { cn } from "cn"

import {
  SignaturePad,
  type SignaturePadHandle,
} from "@/app/q/[slug]/signature-pad"
import { SlidingIndicator } from "@/components/ui/sliding-indicator"
import { formatMoney } from "@/lib/format"
import { calculateTotals, lineTotal } from "@/lib/quote-math"

type DemoItem = { description: string; quantity: number; unit_price: number }
type Preset = {
  id: string
  label: string
  trade: string
  business: string
  initials: string
  client: string
  jobTitle: string
  duration: string
  transcript: string
  items: DemoItem[]
  taxRate: number
  depositPercent: number
}

const PRESETS: Preset[] = [
  {
    id: "faucet",
    label: "Kitchen Faucet Swap",
    trade: "Plumbing",
    business: "Rivera Plumbing Co.",
    initials: "RP",
    client: "Maria Lopez",
    jobTitle: "Kitchen faucet replacement",
    duration: "0:10",
    transcript:
      "Maria Lopez, kitchen faucet swap. Two hours labor at ninety, Moen faucet one-oh-five, fifteen for supply lines. Five percent tax, quarter down.",
    items: [
      {
        description: "Labor: remove & install faucet",
        quantity: 2,
        unit_price: 90,
      },
      {
        description: "Moen single-handle kitchen faucet",
        quantity: 1,
        unit_price: 105,
      },
      { description: "Supply lines & fittings", quantity: 1, unit_price: 15 },
    ],
    taxRate: 5,
    depositPercent: 25,
  },
  {
    id: "yard",
    label: "Backyard Cleanup",
    trade: "Landscaping",
    business: "GreenEdge Yard Care",
    initials: "GE",
    client: "Dave Chen",
    jobTitle: "Backyard cleanup & haul-away",
    duration: "0:09",
    transcript:
      "Dave Chen, backyard cleanup. Five hours at seventy-two, ninety for haul-away, three bags of mulch at ten. No tax, quarter down.",
    items: [
      {
        description: "Labor: cleanup, trimming, raking",
        quantity: 5,
        unit_price: 72,
      },
      { description: "Green waste haul-away", quantity: 1, unit_price: 90 },
      { description: "Mulch touch-up (bags)", quantity: 3, unit_price: 10 },
    ],
    taxRate: 0,
    depositPercent: 25,
  },
  {
    id: "clean",
    label: "Deep Home Clean",
    trade: "Cleaning",
    business: "Sparkle Home Cleaning",
    initials: "SH",
    client: "Priya Patel",
    jobTitle: "Deep clean: 3 bed / 2 bath",
    duration: "0:08",
    transcript:
      "Priya Patel, deep clean, three bed two bath. Two-twenty flat, plus forty for the oven and fridge. Twenty-five percent deposit.",
    items: [
      {
        description: "Deep clean: 3 bed / 2 bath",
        quantity: 1,
        unit_price: 220,
      },
      {
        description: "Add-on: inside oven & fridge",
        quantity: 1,
        unit_price: 40,
      },
    ],
    taxRate: 0,
    depositPercent: 25,
  },
]

const wholeDollars = (value: number) => formatMoney(value).replace(/\.00$/, "")

// "idle" holds a blank slip until the demo scrolls into view and plays once.
type Phase = "idle" | "recording" | "building" | "ready" | "approved"

const TYPE_STEP_MS = 26
const BUILD_MS = 650
const BARS = [
  10, 22, 14, 30, 18, 36, 12, 26, 20, 32, 11, 24, 16, 34, 13, 21, 9, 28, 17, 12,
  25, 15,
]

// `intro` heads the left column so the phone lines up with it on wide screens.
export function InteractiveDemo({ intro }: { intro?: ReactNode }) {
  const [presetId, setPresetId] = useState(PRESETS[0].id)
  const [phase, setPhase] = useState<Phase>("ready")
  const [typed, setTyped] = useState(PRESETS[0].transcript.length)
  const [run, setRun] = useState(0)
  const [hasInk, setHasInk] = useState(false)
  const padRef = useRef<SignaturePadHandle>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const started = useRef(false)

  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0]
  const totals = calculateTotals(
    preset.items,
    preset.taxRate,
    preset.depositPercent
  )
  const busy = phase === "recording" || phase === "building"
  const locked = busy || phase === "idle"
  const showEstimate = !locked

  // Server render shows the finished quote. With motion allowed, blank it on
  // mount and play the first job once when the demo scrolls into view.
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (started.current) return
    setPhase("idle")
    setTyped(0)
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        if (!started.current) play(PRESETS[0].id)
      },
      { threshold: 0.35 }
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  // Simulated transcription, then a short "building" beat.
  useEffect(() => {
    if (phase !== "recording") return
    const length = preset.transcript.length
    let shown = 0
    const timer = window.setInterval(() => {
      shown = Math.min(shown + 2, length)
      setTyped(shown)
      if (shown >= length) {
        window.clearInterval(timer)
        setPhase("building")
      }
    }, TYPE_STEP_MS)
    return () => window.clearInterval(timer)
  }, [phase, run, preset.transcript.length])

  useEffect(() => {
    if (phase !== "building") return
    const timer = window.setTimeout(() => setPhase("ready"), BUILD_MS)
    return () => window.clearTimeout(timer)
  }, [phase, run])

  function play(id: string) {
    const next = PRESETS.find((p) => p.id === id) ?? PRESETS[0]
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    started.current = true
    setPresetId(id)
    setHasInk(false)
    setRun((r) => r + 1)
    setTyped(reduceMotion ? next.transcript.length : 0)
    setPhase(reduceMotion ? "ready" : "recording")
  }

  return (
    <div
      ref={rootRef}
      className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start lg:gap-16 xl:grid-cols-[minmax(0,1fr)_24rem]"
    >
      {/* Jobs + the voice note */}
      <div className="flex flex-col gap-10">
        {intro}
        <div
          role="group"
          aria-label="Example jobs"
          className="relative grid gap-2"
        >
          {PRESETS.map((p) => {
            const active = p.id === presetId
            return (
              <button
                key={p.id}
                data-slide-key={p.id}
                type="button"
                aria-pressed={active}
                onClick={() => play(p.id)}
                className={cn(
                  "relative z-10 flex min-h-16 items-center justify-between gap-4 rounded-2xl px-5 py-3 text-left transition-[color,background-color] duration-300 outline-none focus-visible:ring-3 focus-visible:ring-(--hivis)/60",
                  active
                    ? "bg-transparent text-(--ink)"
                    : "lift bg-white/[0.06] hover:bg-white/10"
                )}
              >
                <span className="min-w-0">
                  <span className="block text-lg leading-tight font-bold">
                    {p.label}
                  </span>
                  <span
                    className={cn(
                      "block text-sm transition-colors duration-300",
                      active ? "text-(--ink)/70" : "text-[#a9b3c1]"
                    )}
                  >
                    {p.trade}
                  </span>
                </span>
                <span className="display shrink-0 text-2xl tabular-nums">
                  {wholeDollars(
                    calculateTotals(p.items, p.taxRate, p.depositPercent).total
                  )}
                </span>
              </button>
            )
          })}
          <SlidingIndicator
            activeKey={presetId}
            className="rounded-2xl bg-(--hivis) shadow-[0_8px_24px_-12px_rgb(255_210_63/0.55)]"
          />
        </div>

        <div>
          <div className="flex items-center gap-4">
            <span
              className={cn(
                "relative grid size-14 shrink-0 place-items-center rounded-full bg-(--hivis) text-(--ink)",
                phase === "recording" &&
                  "after:absolute after:inset-0 after:rounded-full after:bg-(--hivis)/40 motion-safe:after:animate-ping"
              )}
              aria-hidden="true"
            >
              <Mic className="relative z-10 size-6" strokeWidth={2.25} />
            </span>
            <div
              className="flex h-10 min-w-0 flex-1 items-center gap-[3px] overflow-hidden"
              aria-hidden="true"
            >
              {BARS.map((h, i) => (
                <span
                  key={i}
                  className={cn(
                    "w-1 shrink-0 rounded-full",
                    phase === "recording"
                      ? "wave-bar bg-(--hivis)"
                      : "bg-white/30"
                  )}
                  style={{ height: h, animationDelay: `${(i % 7) * 90}ms` }}
                />
              ))}
            </div>
            <span
              className="shrink-0 text-sm font-semibold text-[#a9b3c1] tabular-nums"
              aria-live="polite"
            >
              {phase === "recording"
                ? "Listening…"
                : phase === "building"
                  ? "Building…"
                  : preset.duration}
            </span>
          </div>

          {/* Caption-style transcript: the full line is laid out up front so nothing jumps. */}
          <p className="mt-6 text-xl leading-snug font-medium text-balance sm:text-2xl sm:leading-snug">
            <span className="sr-only">
              Voice note transcript: {preset.transcript}
            </span>
            <span aria-hidden="true">
              <span className="text-white">
                {preset.transcript.slice(0, typed)}
              </span>
              <span className="text-white/20">
                {preset.transcript.slice(typed)}
              </span>
            </span>
          </p>

          <button
            type="button"
            onClick={() => play(preset.id)}
            disabled={busy}
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-[#a9b3c1] outline-none hover:text-white focus-visible:ring-3 focus-visible:ring-(--hivis)/60 disabled:opacity-40"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Replay voice note
          </button>
        </div>
      </div>

      {/* What the client receives */}
      <figure className="mx-auto w-full max-w-[23rem] lg:mx-0">
        <div className="on-paper rounded-[2.6rem] bg-[#07101d] p-2.5 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.6)] ring-1 ring-white/10">
          <div className="rounded-[2.1rem] bg-(--paper) px-3 pt-2.5 pb-3">
            <div
              className="mx-auto mb-2.5 h-[22px] w-24 rounded-full bg-[#07101d]"
              aria-hidden="true"
            />

            <div className="flex items-center gap-3 px-1">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-(--ink) text-sm font-bold text-white">
                {preset.initials}
              </span>
              <p className="min-w-0 truncate font-bold">{preset.business}</p>
            </div>

            <div className="work-slip relative mt-3 rounded-b-md border-t-4 border-(--hivis) shadow-[0_1px_0_var(--line),0_8px_24px_-16px_rgb(19_35_58/0.35)]">
              <div className="grid p-3.5" aria-live="polite" aria-busy={locked}>
                {PRESETS.map((p) => {
                  const visible = showEstimate && p.id === preset.id
                  return (
                    <div
                      key={visible ? `${p.id}-${run}` : p.id}
                      aria-hidden={!visible}
                      className={cn("[grid-area:1/1]", !visible && "invisible")}
                    >
                      <EstimateBody preset={p} animate={visible && run > 0} />
                    </div>
                  )
                })}
                {!showEstimate && (
                  <div className="[grid-area:1/1]">
                    <EstimateSkeleton />
                  </div>
                )}
              </div>

              {/* Tear line between the estimate and the approval stub */}
              <div
                className="relative h-0 border-t-2 border-dashed border-(--line)"
                aria-hidden="true"
              >
                <span className="absolute -top-2.5 -left-2.5 size-5 rounded-full bg-(--paper)" />
                <span className="absolute -top-2.5 -right-2.5 size-5 rounded-full bg-(--paper)" />
              </div>

              <div className="grid p-3.5">
                <div
                  aria-hidden={phase === "approved"}
                  className={cn(
                    "transition-opacity [grid-area:1/1]",
                    locked && "pointer-events-none opacity-40",
                    phase === "approved" && "invisible"
                  )}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">Sign to approve</p>
                    {hasInk ? (
                      <button
                        type="button"
                        onClick={() => padRef.current?.clear()}
                        className="-my-3 min-h-11 px-1 text-xs font-medium text-(--steel) underline underline-offset-4"
                      >
                        Clear
                      </button>
                    ) : (
                      <p className="text-xs text-(--steel)">
                        Try it with your finger or mouse
                      </p>
                    )}
                  </div>
                  <SignaturePad
                    key={run}
                    ref={padRef}
                    onInkChange={setHasInk}
                    disabled={locked}
                    className="h-24"
                  />
                  <button
                    type="button"
                    disabled={locked || !hasInk}
                    onClick={() => setPhase("approved")}
                    className="mt-2.5 inline-flex h-12 w-full items-center justify-center rounded-xl bg-(--ink) px-4 text-[0.95rem] font-bold text-white outline-none focus-visible:ring-3 focus-visible:ring-(--ink)/30 disabled:opacity-35"
                  >
                    Sign &amp; Approve · Pay{" "}
                    {formatMoney(totals.deposit_amount)}
                  </button>
                </div>
                <div
                  role="status"
                  className={cn(
                    "self-center [grid-area:1/1]",
                    phase !== "approved" && "invisible"
                  )}
                >
                  <p className="font-bold">
                    Signed. {formatMoney(totals.deposit_amount)} deposit paid.
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-(--steel)">
                    You’d get this by text. In the real app your client pays
                    with Apple Pay, Google Pay, or card, straight to your bank.
                  </p>
                  <button
                    type="button"
                    onClick={() => play(preset.id)}
                    className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold underline decoration-2 underline-offset-4"
                  >
                    Run it again
                  </button>
                </div>
              </div>

              {phase === "approved" && (
                <div
                  aria-hidden="true"
                  className="stamp-in pointer-events-none absolute top-24 right-3 rotate-[-9deg] rounded-lg border-[3px] border-(--paid) bg-white/70 px-3 py-1.5 text-center text-(--paid)"
                >
                  <span className="wide block text-lg leading-none font-extrabold uppercase">
                    Deposit paid
                  </span>
                  <span className="block text-xs font-semibold tabular-nums">
                    {formatMoney(totals.deposit_amount)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
        <figcaption className="mt-4 text-center text-sm text-[#a9b3c1]">
          What your client sees. Demo only, no real payment.
        </figcaption>
      </figure>
    </div>
  )
}

const ITEM_STAGGER_MS = 130

// Rows print one at a time on a fresh run; `--d` holds each row's delay.
function EstimateBody({
  preset,
  animate,
}: {
  preset: Preset
  animate: boolean
}) {
  const totals = calculateTotals(
    preset.items,
    preset.taxRate,
    preset.depositPercent
  )
  const itemsEnd = 160 + preset.items.length * ITEM_STAGGER_MS
  const row = (ms: number, className?: string) => ({
    className: cn(animate && "slip-row", className),
    style: animate ? ({ "--d": `${ms}ms` } as CSSProperties) : undefined,
  })
  return (
    <>
      <div {...row(0)}>
        <p className="text-xs text-(--steel)">Estimate for {preset.client}</p>
        <p className="mt-1 text-lg leading-snug font-bold tracking-tight">
          {preset.jobTitle}
        </p>
      </div>
      <ul className="mt-3 divide-y divide-(--line) border-y-2 border-(--ink) text-sm">
        {preset.items.map((item, i) => (
          <li
            key={item.description}
            {...row(
              160 + i * ITEM_STAGGER_MS,
              "flex justify-between gap-3 py-2.5"
            )}
          >
            <div className="min-w-0">
              <p className="font-medium">{item.description}</p>
              {item.quantity !== 1 && (
                <p className="text-xs text-(--steel) tabular-nums">
                  {item.quantity} × {formatMoney(item.unit_price)}
                </p>
              )}
            </div>
            <p className="shrink-0 font-medium tabular-nums">
              {formatMoney(lineTotal(item))}
            </p>
          </li>
        ))}
      </ul>
      <dl className="mt-3 grid gap-1.5 text-sm tabular-nums">
        <div {...row(itemsEnd, "flex justify-between text-(--steel)")}>
          <dt>Subtotal</dt>
          <dd>{formatMoney(totals.subtotal)}</dd>
        </div>
        <div {...row(itemsEnd + 60, "flex justify-between text-(--steel)")}>
          <dt>Tax ({preset.taxRate}%)</dt>
          <dd>{formatMoney(totals.tax_amount)}</dd>
        </div>
        <div
          {...row(itemsEnd + 200, "flex items-baseline justify-between pt-1")}
        >
          <dt className="font-bold">Total</dt>
          <dd className="display text-2xl">{formatMoney(totals.total)}</dd>
        </div>
        <div
          {...row(
            itemsEnd + 380,
            "mt-1 flex justify-between rounded-sm bg-(--hivis)/30 px-3 py-2 font-semibold"
          )}
        >
          <dt>Deposit due ({preset.depositPercent}%)</dt>
          <dd>{formatMoney(totals.deposit_amount)}</dd>
        </div>
      </dl>
    </>
  )
}

function EstimateSkeleton() {
  return (
    <div className="grid gap-3" aria-label="Building estimate">
      <div className="h-3 w-1/3 rounded bg-(--line) motion-safe:animate-pulse" />
      <div className="h-5 w-3/4 rounded bg-(--line) motion-safe:animate-pulse" />
      <div className="mt-2 grid gap-3 border-y border-(--line) py-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex justify-between gap-4">
            <div className="h-4 w-2/3 rounded bg-(--line) motion-safe:animate-pulse" />
            <div className="h-4 w-14 rounded bg-(--line) motion-safe:animate-pulse" />
          </div>
        ))}
      </div>
      <div className="ml-auto h-6 w-24 rounded bg-(--line) motion-safe:animate-pulse" />
    </div>
  )
}
