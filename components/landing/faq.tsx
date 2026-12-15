"use client"

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react"

import { DemoLink } from "@/components/landing/demo-link"

// Adapted from 21st.dev "Slit Type FAQ" (kedhareswer): a headline that rises
// through a hard slit, and an ink flood that sweeps across a row to reveal its answer.

type Item = { id: string; question: string; answer: string }

// Every answer here is checked against how the app actually behaves.
const ITEMS: Item[] = [
  {
    id: "client-app",
    question: "Does my client need an app?",
    answer:
      "No. They tap the link in your text and the estimate opens in their phone’s browser. They read the line items, sign with a finger, and pay the deposit if you collect one. No app, no account, no password.",
  },
  {
    id: "wrong-price",
    question: "What if the AI gets a price wrong?",
    answer:
      "Nothing goes out until you check it. Every quote opens as a draft you can edit line by line. The AI only uses prices you say out loud. Anything you don’t price comes in at $0 for you to fill in, never a guess.",
  },
  {
    id: "deposit",
    question: "How does the deposit reach me?",
    answer:
      "Connect Stripe once in Settings. Your client pays by card on the quote page, the money lands in your own Stripe account, and Stripe pays it out to your bank. Deposit collection is part of Solo Pro.",
  },
  {
    id: "typing",
    question: "Do I have to talk to it?",
    answer:
      "No. If you’re somewhere loud or would rather type, type or paste the job details instead. You get the same itemized quote.",
  },
  {
    id: "your-number",
    question: "Does the text come from my number?",
    answer:
      "Yes. Texting a quote opens your phone’s own messages app with the link filled in, so your client sees it come from you.",
  },
  {
    id: "seen-it",
    question: "How do I know they’ve seen it?",
    answer:
      "You get an email when your client opens the quote and another when they sign. On Solo Pro, a quote that sits unviewed for 48 hours gets an automatic reminder.",
  },
  {
    id: "free-limit",
    question: "What happens after my 3 free quotes?",
    answer:
      "Your count resets at the start of each month. Need more before then? Upgrade to Solo Pro for unlimited quotes, and cancel anytime.",
  },
]

const HEADLINE = ["Straight", "answers."]
// Stagger index of each line's first letter, so the rise runs across both lines.
const LINE_START = HEADLINE.map((_, l) => HEADLINE.slice(0, l).join("").length)
// Matches --faq-flood-out in globals.css: how long a closing row keeps its ink.
const CLOSE_MS = 300

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

export function Faq() {
  const sectionRef = useRef<HTMLElement>(null)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const closeTimer = useRef<number | undefined>(undefined)
  const [open, setOpen] = useState<string | null>(ITEMS[0].id)
  const [closing, setClosing] = useState<string | null>(null)

  // The headline rises through its slit once, as the section scrolls in. The
  // server renders it settled, so it only drops out of sight while offscreen.
  useEffect(() => {
    const el = sectionRef.current
    if (!el || reducedMotion() || el.getBoundingClientRect().top < window.innerHeight) return
    el.dataset.intro = "pending"
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        requestAnimationFrame(() => (el.dataset.intro = "done"))
        observer.disconnect()
      },
      { threshold: 0.15 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  function toggle(id: string) {
    const next = open === id ? null : id
    if (open && open !== next && !reducedMotion()) {
      setClosing(open)
      window.clearTimeout(closeTimer.current)
      closeTimer.current = window.setTimeout(() => setClosing(null), CLOSE_MS)
    }
    setOpen(next)
  }

  function moveFocus(event: KeyboardEvent, index: number) {
    const last = ITEMS.length - 1
    const to =
      event.key === "ArrowDown" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowUp" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : -1
    if (to < 0) return
    event.preventDefault()
    buttons.current[to]?.focus()
  }

  return (
    <section ref={sectionRef} id="faq" aria-labelledby="faq-title" className="faq scroll-mt-14 overflow-x-clip border-y border-(--line) bg-white">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-28">
        <div className="faq-head">
          <h2 id="faq-title" className="faq-title">
            <span className="sr-only">{HEADLINE.join(" ")}</span>
            {HEADLINE.map((line, l) => (
              <span key={line} className="faq-line" aria-hidden="true">
                {Array.from(line).map((ch, i) => (
                  <span key={i} className="faq-ch" style={{ "--i": LINE_START[l] + i } as CSSProperties}>
                    {ch}
                  </span>
                ))}
              </span>
            ))}
          </h2>
        </div>
        <p className="mt-8 max-w-[38ch] text-lg leading-relaxed text-pretty text-(--steel) sm:mt-12 sm:text-xl">
          What solo pros ask before they send their first quote.
        </p>

        <ul className="faq-list mt-10 sm:mt-14">
          {ITEMS.map((item, i) => {
            const state = open === item.id ? "open" : closing === item.id ? "closing" : "closed"
            const buttonId = `faq-q-${item.id}`
            const panelId = `faq-a-${item.id}`
            return (
              <li key={item.id} className="faq-item" data-state={state}>
                <span className="faq-fill" aria-hidden="true" />
                <h3>
                  <button
                    ref={(el) => {
                      buttons.current[i] = el
                    }}
                    id={buttonId}
                    type="button"
                    className="faq-btn"
                    aria-expanded={state === "open"}
                    aria-controls={panelId}
                    onClick={() => toggle(item.id)}
                    onKeyDown={(event) => moveFocus(event, i)}
                  >
                    <Row question={item.question} />
                    <Row question={item.question} inverse />
                  </button>
                </h3>
                <div id={panelId} role="region" aria-labelledby={buttonId} className="faq-panel">
                  <div className="faq-panel-in">
                    <p className="faq-answer">{item.answer}</p>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-5 sm:mt-16">
          <p className="display text-2xl sm:text-4xl">Easier to see than to read.</p>
          <DemoLink className="faq-cta">
            <span>
              Try Interactive Demo <Arrow />
            </span>
            <span aria-hidden="true">
              Try Interactive Demo <Arrow />
            </span>
          </DemoLink>
        </div>
      </div>
    </section>
  )
}

// The inverse copy sits on top in paper colour and is clipped in step with the
// ink, so the question flips colour exactly where the flood's edge passes.
function Row({ question, inverse }: { question: string; inverse?: boolean }) {
  return (
    <span className={inverse ? "faq-row faq-row-inv" : "faq-row"} aria-hidden={inverse || undefined}>
      <span className="faq-label">{question}</span>
      <span className="faq-cell" aria-hidden="true">
        <svg className="faq-plus" viewBox="0 0 32 32" fill="none">
          <path d="M16 1v30M1 16h30" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      </span>
    </span>
  )
}

function Arrow() {
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M3 9h11M10 4.5 14.5 9 10 13.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
