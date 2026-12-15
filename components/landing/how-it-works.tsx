"use client"

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react"
import { Check, FileText, Mic } from "lucide-react"

// A real sequence, keyed to elapsed time rather than step numbers.
const TIMELINE: {
  time: string
  title: string
  body: string
  visual: ReactNode
  showBlueprint?: boolean
}[] = [
  {
    time: "0:00",
    title: "Speak the job",
    body: "Talk for about ten seconds: who it’s for, the work, parts, prices. You get an itemized estimate with tax and deposit worked out.",
    visual: <VoiceVisual />,
  },
  {
    time: "0:30",
    title: "Text the link",
    body: "One tap opens your own texting app with the link filled in. Your client doesn’t download an app.",
    visual: <TextVisual />,
    showBlueprint: false,
  },
  {
    time: "Same day",
    title: "Collect signature + deposit",
    body: "They sign with a finger and pay with Apple Pay, Google Pay, or card. The deposit lands in your bank.",
    visual: <PaidVisual />,
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-14">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-28">
        <h2 id="how-title" className="display max-w-[16ch] text-[2rem] text-balance sm:text-5xl">
          From the driver’s seat to a booked job.
        </h2>
        <ol className="mt-12 grid gap-12 sm:mt-16 md:grid-cols-3 md:gap-8">
          {TIMELINE.map((step) => (
            <Reveal key={step.title}>
              <div
                aria-hidden="true"
                className="relative isolate mb-6 grid h-40 place-items-center overflow-hidden rounded-xl border border-(--line) bg-white"
              >
                {step.showBlueprint !== false && <span className="blueprint" />}
                {step.visual}
              </div>
              <div className="border-t-2 border-(--ink) pt-5">
                <p className="wide text-sm font-bold text-(--steel) tabular-nums">{step.time}</p>
                <h3 className="mt-3 text-2xl font-bold tracking-tight">{step.title}</h3>
                <p className="mt-3 max-w-[38ch] leading-relaxed text-(--steel)">{step.body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

/**
 * Plays its children's `.reveal*` animations once it scrolls into view.
 * `data-reveal` is only set after hydration, so without JS everything shows.
 */
function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLLIElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.setAttribute("data-reveal", "")
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        el.setAttribute("data-inview", "")
        observer.disconnect()
      },
      { threshold: 0.4 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return <li ref={ref}>{children}</li>
}

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties

const BARS = [10, 20, 14, 28, 18, 34, 12, 24, 30, 16, 26, 11, 22, 32, 15, 20, 9, 18]

function VoiceVisual() {
  return (
    <div className="flex items-center gap-4 px-6">
      <span className="reveal grid size-14 shrink-0 place-items-center rounded-full bg-(--hivis) text-(--ink) shadow-[0_6px_16px_-8px_rgb(19_35_58/0.5)]">
        <Mic className="size-6" strokeWidth={2.25} />
      </span>
      <span className="reveal flex h-10 items-center gap-[3px]" style={delay(120)}>
        {BARS.map((h, i) => (
          <span
            key={i}
            className="reveal-bar w-[3px] rounded-full bg-(--ink)"
            style={{ height: h, ...delay(200 + (i % 6) * 80) }}
          />
        ))}
      </span>
      <span className="reveal shrink-0 text-sm font-bold tabular-nums" style={delay(240)}>
        0:10
      </span>
    </div>
  )
}

function TextVisual() {
  return (
    <div className="flex w-full max-w-[17rem] flex-col items-end gap-1.5 px-4 font-[system-ui]">
      <p className="reveal rounded-[1.125rem] rounded-br-md bg-[#0088ff] px-3.5 py-2 text-sm leading-5 text-white contrast-more:bg-[#005ec4]">
        Hi Maria, here’s your estimate:
      </p>
      <div
        className="reveal flex w-full max-w-[13.5rem] items-center gap-2 rounded-xl border border-(--line) bg-[#f7f8fa] px-2.5 py-2 text-left"
        style={delay(220)}
      >
        <span className="grid size-7 shrink-0 place-items-center rounded-md bg-[#e6f2ff] text-[#005ec4]">
          <FileText className="size-4" />
        </span>
        <p className="min-w-0 text-xs leading-4 text-(--steel)">
          <span className="block text-[0.8125rem] font-semibold text-(--ink)">Kitchen faucet replacement</span>
          Rivera Plumbing Co. · <span className="whitespace-nowrap tabular-nums">$315.00</span>
        </p>
      </div>
      <p className="reveal text-[0.6875rem] leading-4 font-medium text-(--steel)" style={delay(420)}>
        Delivered
      </p>
    </div>
  )
}

function PaidVisual() {
  return (
    <div className="flex w-full max-w-[15rem] flex-col items-center px-5">
      <svg viewBox="0 0 220 64" className="h-16 w-full text-(--ink)" fill="none">
        <path
          pathLength={1}
          className="reveal-ink"
          style={delay(100)}
          d="M8 44c10-18 20-32 26-30 7 2-6 34 0 34 8 0 16-30 24-30 6 0 0 22 6 22 7 0 10-12 16-12 5 0 3 10 9 10s12-16 20-16c6 0 2 14 9 14 9 0 18-20 30-20 8 0 4 12 12 12 8 0 16-6 24-10 8-4 18-6 28-6"
          stroke="currentColor"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="h-px w-full bg-(--line)" />
      <p
        className="reveal mt-4 inline-flex items-center gap-2 rounded-full bg-(--ink)/8 px-3 py-1.5 text-sm font-bold text-(--ink) tabular-nums"
        style={delay(1100)}
      >
        <Check className="size-4" strokeWidth={3} />
        $78.75 received
      </p>
    </div>
  )
}
