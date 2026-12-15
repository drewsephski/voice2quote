"use client"

import { useEffect, useRef } from "react"
import { Mic } from "lucide-react"

import { formatMoney } from "@/lib/format"
import { calculateTotals, lineTotal } from "@/lib/quote-math"

type Job = {
  trade: string
  business: string
  client: string
  title: string
  duration: string
  transcript: string
  items: { description: string; quantity: number; unit_price: number }[]
  taxRate: number
  depositPercent: number
}

const JOBS: Job[] = [
  {
    trade: "Plumbing",
    business: "Rivera Plumbing Co.",
    client: "Maria Lopez",
    title: "Kitchen faucet replacement",
    duration: "0:10",
    transcript:
      "Maria Lopez, kitchen faucet swap. Two hours labor at ninety, Moen faucet one-oh-five, fifteen for supply lines. Five percent tax, quarter down.",
    items: [
      { description: "Labor: remove & install faucet", quantity: 2, unit_price: 90 },
      { description: "Moen kitchen faucet", quantity: 1, unit_price: 105 },
      { description: "Supply lines & fittings", quantity: 1, unit_price: 15 },
    ],
    taxRate: 5,
    depositPercent: 25,
  },
  {
    trade: "Electrical",
    business: "Volt Bros Electric",
    client: "Tom Reyes",
    title: "Two garage outlets + breaker",
    duration: "0:09",
    transcript:
      "Tom Reyes, two new outlets in the garage. Three hours at ninety-five, eighteen each for outlets and boxes, forty-two for a twenty-amp breaker. Half down.",
    items: [
      { description: "Labor: run circuit, install", quantity: 3, unit_price: 95 },
      { description: "Outlet + box, GFCI", quantity: 2, unit_price: 18 },
      { description: "20-amp breaker", quantity: 1, unit_price: 42 },
    ],
    taxRate: 0,
    depositPercent: 50,
  },
  {
    trade: "Landscaping",
    business: "GreenEdge Yard Care",
    client: "Dave Chen",
    title: "Backyard cleanup & haul-away",
    duration: "0:09",
    transcript:
      "Dave Chen, backyard cleanup. Five hours at seventy-two, ninety for haul-away, three bags of mulch at ten. No tax, quarter down.",
    items: [
      { description: "Labor: cleanup, trim, rake", quantity: 5, unit_price: 72 },
      { description: "Green waste haul-away", quantity: 1, unit_price: 90 },
      { description: "Mulch touch-up (bags)", quantity: 3, unit_price: 10 },
    ],
    taxRate: 0,
    depositPercent: 25,
  },
  {
    trade: "Painting",
    business: "Brightline Painting",
    client: "Sarah Kim",
    title: "Bedroom repaint, 12×14",
    duration: "0:11",
    transcript:
      "Sarah Kim, bedroom repaint, twelve by fourteen. Four-fifty labor, two gallons of Sherwin at sixty-five, forty to patch and prime. Half down.",
    items: [
      { description: "Labor: prep, two coats", quantity: 1, unit_price: 450 },
      { description: "Paint, premium (gal)", quantity: 2, unit_price: 65 },
      { description: "Patch & prime", quantity: 1, unit_price: 40 },
    ],
    taxRate: 0,
    depositPercent: 50,
  },
  {
    trade: "HVAC",
    business: "CoolAir Heating & Air",
    client: "Jim Ortiz",
    title: "AC tune-up + capacitor",
    duration: "0:08",
    transcript:
      "Jim Ortiz, AC tune-up plus a capacitor. One-forty-nine for the tune-up, eighty-five for the capacitor, two pounds of refrigerant at sixty-five.",
    items: [
      { description: "Seasonal AC tune-up", quantity: 1, unit_price: 149 },
      { description: "Run capacitor, installed", quantity: 1, unit_price: 85 },
      { description: "Refrigerant top-off (lb)", quantity: 2, unit_price: 65 },
    ],
    taxRate: 0,
    depositPercent: 25,
  },
  {
    trade: "Cleaning",
    business: "Sparkle Home Cleaning",
    client: "Priya Patel",
    title: "Deep clean: 3 bed / 2 bath",
    duration: "0:08",
    transcript:
      "Priya Patel, deep clean, three bed two bath. Two-twenty flat, plus forty for the oven and fridge. Twenty-five percent deposit.",
    items: [
      { description: "Deep clean: 3 bed / 2 bath", quantity: 1, unit_price: 220 },
      { description: "Add-on: oven & fridge", quantity: 1, unit_price: 40 },
    ],
    taxRate: 0,
    depositPercent: 25,
  },
]

const TOTALS = JOBS.map((job) => calculateTotals(job.items, job.taxRate, job.depositPercent))

// Three copies of the belt keep it seamless up to the stage's max width.
const COPIES = 3
const BELT = Array.from({ length: COPIES }, () => JOBS).flat()

// Belt speed in px/s, and how many particles a second the scan line throws.
const SPEED = 62
const SPRAY_RATE = 150

// The still frame (server render, reduced motion) parks belt card 4 with 65%
// of it already through the line. `.scanner-belt` in globals.css matches.
const STILL_CARD = 4
const STILL_THROUGH = 0.65

const BARS = [8, 18, 12, 26, 16, 30, 10, 22, 14, 28, 9, 20, 15, 31, 12, 24, 8, 19, 27, 11, 21, 13, 17, 9]

const wholeDollars = (value: number) => formatMoney(value).replace(/\.00$/, "")

type Particle = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; ink: boolean }

export function QuoteScanner() {
  const stageRef = useRef<HTMLDivElement>(null)
  const voiceRef = useRef<HTMLDivElement>(null)
  const quoteRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const totalRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const stage = stageRef.current
    const voice = voiceRef.current
    const quote = quoteRef.current
    const canvas = canvasRef.current
    const totalEl = totalRef.current
    if (!stage || !voice || !quote || !canvas || !totalEl) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Geometry, refreshed whenever the stage resizes (card size steps up at sm).
    let width = 0
    let height = 0
    let cardW = 0
    let pitch = 0
    let loop = 0
    let cardTop = 0
    let cardH = 0
    let offset = 0
    let measured = false

    const measure = () => {
      const cards = voice.children
      const first = cards[0] as HTMLElement
      const second = cards[1] as HTMLElement
      const stageBox = stage.getBoundingClientRect()
      const firstBox = first.getBoundingClientRect()
      width = stageBox.width
      height = stageBox.height
      cardW = firstBox.width
      cardH = firstBox.height
      cardTop = firstBox.top - stageBox.top
      pitch = second.offsetLeft - first.offsetLeft
      const nextLoop = pitch * JOBS.length
      // First measure: pick up exactly where the still frame left the belt.
      if (!measured) offset = mod(-pitch - (1 - STILL_THROUGH) * cardW, nextLoop)
      else if (loop) offset = (offset / loop) * nextLoop
      loop = nextLoop
      measured = true

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(stage)

    const particles: Particle[] = []
    let spray = 0
    let shown = -1
    let frame = 0
    let last = 0
    let running = false

    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0
      last = now
      offset = mod(offset + SPEED * dt, loop)

      // The belt's left edge sits on the line (left: 50%), so x is relative to
      // it. x stays in [-1.5, -0.5) loops: both stage edges stay covered while
      // the stage is no wider than one loop (max-w caps it below that).
      const x = -1.5 * loop + offset
      const transform = `translate3d(${x}px,0,0)`
      voice.style.transform = transform
      quote.style.transform = transform

      // Which card is on the line, and how much of it is already a quote.
      let crossing = -1
      let through = 0
      for (let k = 0; k < BELT.length; k++) {
        const left = x + k * pitch
        if (left < 0 && left + cardW > 0) {
          crossing = k
          through = (left + cardW) / cardW
          break
        }
      }

      if (crossing >= 0) {
        const value = Math.round(TOTALS[crossing % JOBS.length].total * easeOut(through))
        if (value !== shown) {
          shown = value
          totalEl.textContent = wholeDollars(value)
        }
        spray += SPRAY_RATE * dt
        while (spray >= 1) {
          spray -= 1
          particles.push({
            x: width / 2 + (Math.random() - 0.5) * 4,
            y: cardTop + Math.random() * cardH,
            vx: SPEED + 20 + Math.random() * 110,
            vy: (Math.random() - 0.5) * 50,
            age: 0,
            life: 0.45 + Math.random() * 0.75,
            size: 1.5 + Math.random() * 2,
            ink: Math.random() < 0.3,
          })
        }
        if (particles.length > 500) particles.splice(0, particles.length - 500)
      }

      ctx.clearRect(0, 0, width, height)
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.age += dt
        if (p.age >= p.life) {
          particles.splice(i, 1)
          continue
        }
        p.x += p.vx * dt
        p.y += p.vy * dt
        const fade = 1 - p.age / p.life
        ctx.globalAlpha = fade * (p.ink ? 0.55 : 0.95)
        ctx.fillStyle = p.ink ? "#13233a" : "#ffd23f"
        ctx.fillRect(p.x, p.y, p.size, p.size)
      }
      ctx.globalAlpha = 1

      frame = requestAnimationFrame(tick)
    }

    const start = () => {
      if (running) return
      running = true
      last = 0
      frame = requestAnimationFrame(tick)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(frame)
    }

    // Only run while the hero is on screen.
    const visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()))
    visibility.observe(stage)

    return () => {
      stop()
      visibility.disconnect()
      resize.disconnect()
    }
  }, [])

  return (
    <div
      ref={stageRef}
      role="img"
      aria-label="Animation: spoken voice notes pass a scan line and come out as itemized quotes with totals and deposits."
      className="scanner relative mx-auto h-[19.5rem] w-full max-w-[110rem] overflow-hidden sm:h-[22rem]"
    >
      {/* Left of the line: voice notes. */}
      <div aria-hidden="true" className="absolute inset-0 [clip-path:inset(0_50%_0_0)]">
        <div ref={voiceRef} className="scanner-belt">
          {BELT.map((job, k) => (
            <VoiceCard key={k} job={job} />
          ))}
        </div>
      </div>

      {/* Right of the line: the same belt, already quoted. */}
      <div aria-hidden="true" className="absolute inset-0 [clip-path:inset(0_0_0_50%)]">
        <div ref={quoteRef} className="scanner-belt">
          {BELT.map((job, k) => (
            <QuoteCard key={k} job={job} totals={TOTALS[k % JOBS.length]} />
          ))}
        </div>
      </div>

      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />

      {/* The scan line. */}
      <div aria-hidden="true" className="scan-line absolute top-10 bottom-9 left-1/2 w-[3px] -translate-x-1/2 rounded-full" />

      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 flex -translate-x-1/2 items-center gap-2.5 rounded-full bg-(--ink) py-1.5 pr-4 pl-3.5 text-(--paper) shadow-[0_10px_24px_-12px_rgb(19_35_58/0.7)]"
      >
        <span className="text-[0.7rem] font-semibold tracking-[0.12em] whitespace-nowrap text-[#a9b3c1] uppercase">
          Quote total
        </span>
        <span ref={totalRef} className="display min-w-[4.5ch] text-right text-lg text-(--hivis) tabular-nums">
          {wholeDollars(TOTALS[STILL_CARD % JOBS.length].total)}
        </span>
      </div>

      <div
        aria-hidden="true"
        className="absolute bottom-1 left-1/2 flex -translate-x-1/2 gap-10 font-mono text-[0.7rem] tracking-[0.14em] text-(--steel) uppercase sm:gap-14"
      >
        <span className="whitespace-nowrap">← Voice note</span>
        <span className="whitespace-nowrap">Estimate →</span>
      </div>
    </div>
  )
}

function VoiceCard({ job }: { job: Job }) {
  return (
    <div className="scanner-card flex flex-col rounded-2xl bg-(--ink) p-4 text-(--paper) shadow-[0_18px_36px_-22px_rgb(19_35_58/0.9)] sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-sm font-semibold">
          <span className="grid size-7 place-items-center rounded-full bg-(--hivis) text-(--ink)">
            <Mic className="size-3.5" strokeWidth={2.5} />
          </span>
          Voice note
        </span>
        <span className="font-mono text-xs text-[#a9b3c1] tabular-nums">{job.duration}</span>
      </div>
      <div className="mt-3 flex h-8 items-center gap-[3px]">
        {BARS.map((h, i) => (
          <span key={i} className="w-[3px] shrink-0 rounded-full bg-(--hivis)/85" style={{ height: h }} />
        ))}
      </div>
      <p className="mt-3 line-clamp-4 font-mono text-[0.72rem] leading-relaxed text-[#c3cbd6] sm:line-clamp-5 sm:text-xs">
        “{job.transcript}”
      </p>
      <span className="mt-auto pt-2 text-xs text-[#a9b3c1]">{job.trade}</span>
    </div>
  )
}

function QuoteCard({ job, totals }: { job: Job; totals: ReturnType<typeof calculateTotals> }) {
  return (
    <div className="scanner-card work-slip flex flex-col rounded-2xl p-4 text-(--ink) shadow-[0_18px_36px_-22px_rgb(19_35_58/0.6)] ring-1 ring-(--line) sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{job.business}</p>
          <p className="truncate text-xs text-(--steel)">
            {job.client} · {job.title}
          </p>
        </div>
        <span className="shrink-0 rounded-md bg-(--ink) px-1.5 py-0.5 text-[0.65rem] font-bold tracking-wider text-(--paper) uppercase">
          Estimate
        </span>
      </div>
      <ul className="mt-3 grid gap-1.5 border-t border-dashed border-(--line) pt-3 text-xs">
        {job.items.map((item) => (
          <li key={item.description} className="flex justify-between gap-3">
            <span className="truncate text-(--steel)">
              {item.quantity > 1 && <span className="text-(--ink)">{item.quantity}× </span>}
              {item.description}
            </span>
            <span className="shrink-0 tabular-nums">{wholeDollars(lineTotal(item))}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-end justify-between gap-3 border-t-2 border-(--ink) pt-2.5">
        <span className="display text-2xl tabular-nums">{wholeDollars(totals.total)}</span>
        <span className="rounded-full border border-(--ink)/20 px-2 py-0.5 text-[0.7rem] font-semibold whitespace-nowrap">
          {job.depositPercent}% down · {wholeDollars(totals.deposit_amount)}
        </span>
      </div>
    </div>
  )
}

const mod = (n: number, m: number) => ((n % m) + m) % m
const easeOut = (t: number) => 1 - (1 - t) ** 2
