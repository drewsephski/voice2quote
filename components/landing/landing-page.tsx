import Link from "next/link"
import { Archivo } from "next/font/google"
import { Check } from "lucide-react"
import { cn } from "cn"

import { InteractiveDemo } from "@/components/landing/interactive-demo"
import { buttonVariants } from "@/components/ui/button"
import { Brand } from "@/components/workspace/brand"

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" })

// Hi-vis yellow: reserved for the main action on each screen.
const hivisButton =
  "h-14 rounded-xl bg-(--hivis) px-7 text-base font-bold text-(--ink) hover:bg-(--hivis)/85 focus-visible:ring-(--ink)/30"

export function LandingPage() {
  return (
    <div className={cn(archivo.variable, "landing min-h-svh antialiased")}>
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
    <section>
      <div className="mx-auto max-w-6xl px-5 pt-12 pb-16 sm:px-8 sm:pt-20 sm:pb-24 lg:pt-28">
        <h1 className="display max-w-[14ch] text-[2.6rem] text-balance sm:text-7xl lg:text-[5.75rem]">
          Turn a 20-second voice note into a signed quote and paid deposit.
        </h1>
        <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-(--steel) sm:mt-8 sm:text-xl">
          Built for solo tradespeople. Speak the job from your truck, text a clean estimate link in one tap, and
          get paid before you roll out.
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <Link href="/login" className={cn(buttonVariants(), hivisButton, "w-full sm:w-auto")}>
            Start Free — 3 Quotes/Mo
          </Link>
          <a
            href="#demo"
            className="inline-flex min-h-14 items-center justify-center rounded-xl border-2 border-(--ink) px-7 text-base font-bold sm:border-0 sm:px-1 sm:underline sm:decoration-2 sm:underline-offset-[6px] sm:hover:decoration-(--hivis)"
          >
            Try Interactive Demo
          </a>
        </div>
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-(--steel)">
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
    <section id="demo" aria-labelledby="demo-title" className="on-ink scroll-mt-14 bg-(--ink) text-(--paper)">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="max-w-xl">
          <h2 id="demo-title" className="display text-[2rem] text-balance sm:text-5xl">
            Tap a job. Watch it become a quote.
          </h2>
          <p className="mt-4 text-lg text-[#a9b3c1]">
            No signup. The phone shows the exact page your client opens from your text.
          </p>
        </div>
        <div className="mt-10 sm:mt-14">
          <InteractiveDemo />
        </div>
      </div>
    </section>
  )
}

// A real sequence, keyed to elapsed time rather than step numbers.
const TIMELINE = [
  {
    time: "0:00",
    title: "Speak the job",
    body: "Talk for 15–30 seconds: who it’s for, the work, parts, prices. You get an itemized estimate with tax and deposit worked out.",
  },
  {
    time: "0:30",
    title: "Text the link",
    body: "One tap opens your own texting app with the link filled in. Your client doesn’t download an app.",
  },
  {
    time: "Same day",
    title: "Collect signature + deposit",
    body: "They sign with a finger and pay with Apple Pay, Google Pay, or card. The deposit lands in your bank.",
  },
]

function HowItWorks() {
  return (
    <section aria-labelledby="how-title">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-28">
        <h2 id="how-title" className="display max-w-[16ch] text-[2rem] text-balance sm:text-5xl">
          From the driver’s seat to a booked job.
        </h2>
        <ol className="mt-12 grid gap-10 sm:mt-16 md:grid-cols-3 md:gap-8">
          {TIMELINE.map((step) => (
            <li key={step.title} className="border-t-2 border-(--ink) pt-5">
              <p className="wide text-sm font-bold tabular-nums text-(--steel)">{step.time}</p>
              <h3 className="mt-3 text-2xl font-bold tracking-tight">{step.title}</h3>
              <p className="mt-3 max-w-[38ch] leading-relaxed text-(--steel)">{step.body}</p>
            </li>
          ))}
        </ol>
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
            <div className="grid grid-cols-2 gap-4 border-b-2 border-(--ink) pb-3 text-sm font-bold sm:grid-cols-[9rem_1fr_1fr]">
              <span className="hidden sm:block" />
              <span>Voice-to-Quote</span>
              <span className="text-(--steel)">Field-service suites</span>
            </div>
            <dl>
              {COMPARISON.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-2 gap-x-4 gap-y-1.5 border-b border-(--line) py-4 sm:grid-cols-[9rem_1fr_1fr] sm:py-5"
                >
                  <dt className="col-span-2 text-sm text-(--steel) sm:col-span-1">{row.label}</dt>
                  <dd className="font-semibold">{row.us}</dd>
                  <dd className="text-(--steel)">{row.them}</dd>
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
                  "mt-9 h-auto min-h-14 w-full rounded-xl py-3 text-base font-bold whitespace-normal",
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
