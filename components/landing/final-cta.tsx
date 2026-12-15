"use client"

import { useEffect, useRef, type CSSProperties } from "react"

import { DemoLink } from "@/components/landing/demo-link"
import { HeroPoints, StartFreeLink } from "@/components/landing/hero-shared"

// Adapted from 21st.dev "CTA Section" (karaui): a closing card whose headline
// reveals word by word, with a light that travels around its border.

const HEADLINE = "Your next quote is ten seconds away."
const WORDS = HEADLINE.split(" ")
const WORD_STAGGER_MS = 60
// The rest of the card follows once the last word has landed.
const AFTER_MS = 150 + WORDS.length * WORD_STAGGER_MS

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties

export function FinalCta() {
  const ref = useRef<HTMLElement>(null)

  // Only cards that start offscreen hide for the reveal; one already in view
  // stays as the server rendered it, so nothing blinks.
  useEffect(() => {
    const el = ref.current
    if (!el || el.getBoundingClientRect().top < window.innerHeight) return
    el.setAttribute("data-reveal", "")
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        el.setAttribute("data-inview", "")
        observer.disconnect()
      },
      { threshold: 0.35 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={ref} aria-labelledby="cta-title" className="px-5 py-16 sm:px-8 sm:py-28">
      {/* 1.5px of frame shows around the card; the beam turns behind it. */}
      <div className="relative isolate mx-auto max-w-5xl overflow-hidden rounded-3xl bg-(--ink)/15 p-[1.5px] shadow-[0_40px_80px_-48px_rgb(19_35_58/0.9)]">
        <span className="cta-beam" aria-hidden="true" />
        <div className="on-ink relative isolate overflow-hidden rounded-[calc(1.5rem-1.5px)] bg-(--ink) px-6 py-14 text-center sm:px-12 sm:py-20">
          <span className="blueprint" aria-hidden="true" />
          <span
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-2/3 bg-[radial-gradient(50%_60%_at_50%_0%,rgb(244_245_241/0.09),transparent)]"
            aria-hidden="true"
          />

          <p className="reveal font-mono text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase" style={delay(0)}>
            Start today
          </p>
          <h2 id="cta-title" className="display mx-auto mt-5 max-w-[16ch] text-[2.4rem] text-balance sm:text-6xl">
            {WORDS.map((word, i) => (
              <span key={i}>
                <span className="cta-word" style={{ "--i": i } as CSSProperties}>
                  {word}
                </span>
                {i < WORDS.length - 1 ? " " : null}
              </span>
            ))}
          </h2>
          <p
            className="reveal mx-auto mt-6 max-w-[42ch] text-lg leading-relaxed text-pretty text-muted-foreground"
            style={delay(AFTER_MS)}
          >
            Talk through the job, check the numbers, text the link. Your first three quotes each month are free.
          </p>
          <div
            className="reveal mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4"
            style={delay(AFTER_MS + 80)}
          >
            <StartFreeLink className="w-full sm:w-auto" />
            <DemoLink className="lift inline-flex min-h-14 w-full items-center justify-center rounded-xl border-2 border-(--paper)/35 px-7 text-base font-bold hover:border-(--paper) sm:w-auto">
              Try Interactive Demo
            </DemoLink>
          </div>
          <div className="reveal" style={delay(AFTER_MS + 160)}>
            <HeroPoints className="mt-8 animate-none justify-center text-muted-foreground [&_svg]:text-(--paper)" />
          </div>
        </div>
      </div>
    </section>
  )
}
