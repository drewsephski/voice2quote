import Link from "next/link"
import { Check } from "lucide-react"
import { cn } from "cn"

import type { CSSProperties } from "react"

import { DemoLink } from "@/components/landing/demo-link"
import { HowItWorks } from "@/components/landing/how-it-works"
import { InteractiveDemo } from "@/components/landing/interactive-demo"
import { buttonVariants } from "@/components/ui/button"
import { Brand } from "@/components/workspace/brand"

// Hi-vis yellow: reserved for the main action on each screen.
const hivisButton =
  "lift h-14 rounded-xl bg-(--hivis) px-7 text-base font-bold text-(--ink) hover:bg-(--hivis)/85 focus-visible:ring-(--ink)/30"

// Each piece of the hero carries its entrance delay.
const enter = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties

// Manual breaks keep the three lines close in length on wide screens.
const HEADLINE = ["Turn a 10-second", "voice note into a signed", "quote and paid deposit."]

export function LandingPage() {
  return (
    <div className="landing min-h-svh antialiased">
      <SiteHeader />
      <main>
        <Hero />
        <DemoSection />
        <HowItWorks />
        <WhySwitch />
        <Pricing />
      </main>
      <SiteFooter />
    </div>
  )
}

function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-(--line)/70 bg-(--paper)/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-5 py-2 sm:px-8">
        <Link href="/" aria-label="Voice-to-Quote home" className="inline-flex min-h-11 items-center">
          <Brand />
        </Link>
        <nav aria-label="Account" className="flex items-center gap-1">
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-(--ink)/5 max-[359px]:hidden"
          >
            Sign in
          </Link>
          <Link
            href="/login"
            className={cn(buttonVariants(), "h-11 rounded-lg px-4 text-sm font-semibold")}
          >
            Start Free
          </Link>
        </nav>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      <span className="blueprint" aria-hidden="true" />
      <div className="mx-auto flex max-w-4xl flex-col items-center px-5 pt-14 pb-20 text-center sm:px-8 sm:pt-24 sm:pb-28 lg:pt-32">
        {/* Widest line is ~14em at wdth 125, so 6.8vw keeps all three lines on one row each from sm up. */}
        <h1 className="display w-max max-w-[calc(100vw-2.5rem)] text-[clamp(2.6rem,calc(6.8vw-0.25rem),7rem)] text-balance sm:max-w-[calc(100vw-4rem)]">
          {HEADLINE.map((line, i) => (
            <span key={line} className="hero-in block" style={enter(i * 80)}>
              {line}
            </span>
          ))}
        </h1>
        <p
          className="hero-in mt-7 max-w-xl text-lg leading-relaxed text-pretty text-(--steel) sm:mt-9 sm:text-xl"
          style={enter(360)}
        >
          Built for solo tradespeople. Speak the job from your truck, text a clean estimate link in one tap, and
          get paid before you roll out.
        </p>
        <div
          className="hero-in mt-10 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:gap-6"
          style={enter(520)}
        >
          <Link href="/login" className={cn(buttonVariants(), hivisButton, "w-full sm:w-auto")}>
            Start Free — 3 Quotes/Mo
          </Link>
          <DemoLink className="lift inline-flex min-h-14 w-full items-center justify-center rounded-xl border-2 border-(--ink) px-7 text-base font-bold sm:w-auto">
            Try Interactive Demo
          </DemoLink>
        </div>
        <ul
          className="hero-in mt-9 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-(--steel)"
          style={enter(620)}
        >
          {["No credit card required", "Works on iPhone & Android", "Setup in 2 minutes"].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <Check className="size-4 text-(--ink)" strokeWidth={2.5} aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function DemoSection() {
  return (
    <section
      id="demo"
      aria-labelledby="demo-title"
      className="on-ink relative isolate scroll-mt-14 overflow-hidden bg-(--ink) text-(--paper)"
    >
      <span className="blueprint" aria-hidden="true" />
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <InteractiveDemo
          intro={
            <div className="max-w-xl">
              <h2 id="demo-title" className="display text-[2rem] text-balance sm:text-5xl">
                Tap a job. Watch it become a quote.
              </h2>
              <p className="mt-4 text-lg text-[#a9b3c1]">
                No signup. The phone shows the exact page your client opens from your text.
              </p>
            </div>
          }
        />
      </div>
    </section>
  )
}

const COMPARISON: { label: string; us: string; them: string }[] = [
  { label: "Cost", us: "$0 to start, $29/mo for Pro", them: "$50–$80/mo, often per user" },
  { label: "Writing a quote", us: "About 30 seconds, by voice", them: "15 minutes typing into forms" },
  { label: "Made for", us: "One pro and a truck", them: "Crews, dispatchers, office staff" },
  { label: "Getting paid", us: "Deposits straight to your bank via Stripe", them: "Payment add-ons to set up" },
  { label: "Your client", us: "Opens a text link. Nothing to install.", them: "Portals, logins, PDF attachments" },
]

function WhySwitch() {
  return (
    <section aria-labelledby="why-title" className="border-y border-(--line) bg-white">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-28">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-16">
          <div>
            <h2 id="why-title" className="display text-[2rem] text-balance sm:text-5xl">
              Skip the crew software.
            </h2>
            <p className="mt-5 max-w-[34ch] text-lg leading-relaxed text-(--steel)">
              Field-service suites are built for dispatching teams. You need the quote out and the deposit in.
            </p>
          </div>

          <div>
            <div className="grid grid-cols-2 gap-x-4 text-sm font-bold sm:grid-cols-[9rem_1fr_1fr]">
              <span className="hidden sm:block" />
              <span className="border-t-4 border-(--hivis) pt-3 pb-3">Voice-to-Quote</span>
              <span className="border-t-4 border-transparent pt-3 pb-3 opacity-50">
                Field-service suites
              </span>
            </div>
            <dl className="border-t-2 border-(--ink)">
              {COMPARISON.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-2 gap-x-4 gap-y-1.5 border-b border-(--line) py-4 sm:grid-cols-[9rem_1fr_1fr] sm:py-5"
                >
                  <dt className="col-span-2 text-sm text-(--steel) sm:col-span-1">{row.label}</dt>
                  <dd className="font-bold">{row.us}</dd>
                  <dd className="opacity-50">{row.them}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}

const PLANS = [
  {
    name: "Free",
    price: "$0",
    note: "For your next few jobs.",
    cta: "Start Free",
    pro: false,
    features: ["3 quotes per month", "Voice-to-quote AI", "Shareable client link + finger signature", "Native SMS sharing"],
  },
  {
    name: "Solo Pro",
    price: "$29",
    note: "For pros quoting every week.",
    cta: "Start Free, Upgrade Anytime",
    pro: true,
    features: [
      "Unlimited quotes",
      "Your business logo on every estimate",
      "Online deposit collection via Stripe",
      "Automatic reminder when a quote sits unviewed for 48 hours",
    ],
  },
]

function Pricing() {
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-14">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-28">
        <h2 id="pricing-title" className="display text-[2rem] text-balance sm:text-5xl">
          Pay when it pays for itself.
        </h2>
        <p className="mt-4 text-lg text-(--steel)">No credit card to start. Cancel anytime.</p>

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:max-w-5xl">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                "flex flex-col rounded-3xl p-7 sm:p-9",
                plan.pro ? "on-ink bg-(--ink) text-(--paper)" : "border-2 border-(--ink) bg-white"
              )}
            >
              <h3 className="text-lg font-bold">{plan.name}</h3>
              <p className="mt-5 flex items-baseline gap-1.5">
                <span className={cn("display text-6xl tabular-nums", plan.pro && "text-(--hivis)")}>{plan.price}</span>
                <span className={plan.pro ? "text-[#a9b3c1]" : "text-(--steel)"}>/mo</span>
              </p>
              <p className={cn("mt-2", plan.pro ? "text-[#a9b3c1]" : "text-(--steel)")}>{plan.note}</p>
              <ul className={cn("mt-7 grid gap-3.5 border-t pt-7", plan.pro ? "border-white/15" : "border-(--line)")}>
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-3">
                    <Check
                      className={cn("mt-0.5 size-5 shrink-0", plan.pro ? "text-(--hivis)" : "text-(--ink)")}
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/login"
                className={cn(
                  buttonVariants(),
                  "lift mt-9 h-auto min-h-14 w-full rounded-xl py-3 text-base font-bold whitespace-normal",
                  plan.pro && hivisButton
                )}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function SiteFooter() {
  return (
    <footer className="border-t border-(--line)">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Brand />
        <div className="flex items-center gap-6 text-sm text-(--steel)">
          <p>© {new Date().getFullYear()} Voice-to-Quote</p>
          <Link href="/login" className="inline-flex min-h-11 items-center font-semibold text-(--ink) hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </footer>
  )
}
