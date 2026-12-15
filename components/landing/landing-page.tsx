import Link from "next/link"
import { ArrowUp, Check, X } from "lucide-react"
import { cn } from "cn"

import { DemoLink } from "@/components/landing/demo-link"
import { HEADLINE, HeroPoints, StartFreeLink, enter, hivisButton } from "@/components/landing/hero-shared"
import { Faq } from "@/components/landing/faq"
import { FinalCta } from "@/components/landing/final-cta"
import { HowItWorks } from "@/components/landing/how-it-works"
import { InteractiveDemo } from "@/components/landing/interactive-demo"
import { QuoteScanner } from "@/components/landing/quote-scanner"
import { buttonVariants } from "@/components/ui/button"
import { Brand } from "@/components/workspace/brand"

export function LandingPage() {
  return (
    <div id="top" className="landing min-h-svh antialiased">
      <SiteHeader />
      <main>
        <Hero />
        <DemoSection />
        <HowItWorks />
        <WhySwitch />
        <Pricing />
        <Faq />
        <FinalCta />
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
      <div className="mx-auto flex max-w-4xl flex-col items-center px-5 pt-14 text-center sm:px-8 sm:pt-20 lg:pt-24">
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
          <StartFreeLink className="w-full sm:w-auto" />
          <DemoLink className="lift inline-flex min-h-14 w-full items-center justify-center rounded-xl border-2 border-(--ink) px-7 text-base font-bold sm:w-auto">
            Try Interactive Demo
          </DemoLink>
        </div>
        <HeroPoints className="mt-9 justify-center" style={enter(620)} />
      </div>
      <div className="hero-in mt-12 pb-16 sm:mt-16 sm:pb-24" style={enter(760)}>
        <QuoteScanner />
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

// Small mono label above section headings and list rows.
const kicker = "font-mono text-xs font-medium tracking-[0.16em] uppercase"

function WhySwitch() {
  return (
    <section aria-labelledby="why-title" className="border-y border-(--line) bg-white">
      <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className={cn(kicker, "text-(--steel)")}>Why switch</p>
          <h2 id="why-title" className="display mt-4 text-[2rem] text-balance sm:text-5xl">
            Skip the crew software.
          </h2>
          <p className="mx-auto mt-5 max-w-[46ch] text-lg leading-relaxed text-pretty text-(--steel)">
            Field-service suites are built for dispatching teams. You need the quote out and the deposit in.
          </p>
        </div>

        {/* Both cards share one row grid (subgrid), so each comparison row lines up across them. */}
        <div className="mt-12 grid gap-x-5 sm:mt-16 sm:grid-cols-2">
          <ComparisonCard side="us" />
          <ComparisonCard side="them" />
        </div>
      </div>
    </section>
  )
}

function ComparisonCard({ side }: { side: "us" | "them" }) {
  const us = side === "us"
  const titleId = `compare-${side}`
  return (
    <div
      role="group"
      aria-labelledby={titleId}
      className={cn(
        "row-span-7 grid grid-rows-subgrid overflow-hidden rounded-3xl",
        us
          ? "work-slip border-2 border-(--ink) shadow-[0_28px_56px_-32px_rgb(19_35_58/0.55)]"
          : "border border-(--line) bg-(--paper) max-sm:mt-5"
      )}
    >
      <div className="px-6 pt-6 pb-5 sm:px-8 sm:pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id={titleId} className={cn("text-lg font-bold", !us && "text-(--steel)")}>
            {us ? (
              <Brand />
            ) : (
              <span className="inline-flex min-h-9 items-center">Field-service suites</span>
            )}
          </h3>
          {us && (
            <span
              className={cn(kicker, "rounded-full bg-(--ink) px-2.5 py-1 text-(--paper)")}
            >
              Built for one truck
            </span>
          )}
        </div>
        <p className="mt-3 text-(--steel)">
          {us ? "Everything a solo pro needs. Nothing a dispatcher does." : "Made to run a crew from an office."}
        </p>
      </div>

      <ul className="row-span-5 grid grid-rows-subgrid">
        {COMPARISON.map((row) => (
          <li
            key={row.label}
            className={cn("flex gap-3.5 border-t px-6 py-4 sm:px-8", us ? "border-(--ink)/12" : "border-(--line)")}
          >
            <span
              aria-hidden="true"
              className={cn(
                "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md",
                us ? "bg-(--ink) text-(--paper)" : "bg-(--ink)/8 text-(--steel)"
              )}
            >
              {us ? <Check className="size-3.5" strokeWidth={3} /> : <X className="size-3.5" strokeWidth={2.5} />}
            </span>
            <div>
              <p className={cn(kicker, "text-(--steel)")}>{row.label}</p>
              <p className={cn("mt-1", us ? "font-semibold" : "text-(--steel)")}>{us ? row.us : row.them}</p>
            </div>
          </li>
        ))}
      </ul>

      <div
        className={cn(
          "flex items-center border-t px-6 py-6 sm:px-8",
          us ? "border-(--ink)/12" : "border-(--line)"
        )}
      >
        {us ? (
          <StartFreeLink className="w-full" />
        ) : (
          <p className="text-sm text-(--steel)">A fine fit if you run a crew and an office.</p>
        )}
      </div>
    </div>
  )
}

const PLANS = [
  {
    name: "Free",
    price: "$0",
    note: "For your next few jobs.",
    cta: "Start Free",
    pro: false,
    lead: "Includes",
    features: ["3 quotes per month", "Voice-to-quote AI", "Shareable client link + finger signature", "Native SMS sharing"],
  },
  {
    name: "Solo Pro",
    price: "$29",
    note: "For pros quoting every week.",
    cta: "Start Free, Upgrade Anytime",
    pro: true,
    lead: "Everything in Free, plus",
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
    <section id="pricing" aria-labelledby="pricing-title" className="relative isolate scroll-mt-14 overflow-hidden">
      <span className="blueprint" aria-hidden="true" />
      <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className={cn(kicker, "text-(--steel)")}>Pricing</p>
          <h2 id="pricing-title" className="display mt-4 text-[2rem] text-balance sm:text-5xl">
            Pay when it pays for itself.
          </h2>
          <p className="mx-auto mt-5 max-w-[44ch] text-lg leading-relaxed text-pretty text-(--steel)">
            Free covers your next few jobs. Pro is for when quoting is every week.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-4xl gap-5 sm:mt-16 md:grid-cols-2">
          {PLANS.map((plan) => (
            <article
              key={plan.name}
              aria-labelledby={`plan-${plan.pro ? "pro" : "free"}`}
              className={cn(
                "flex flex-col rounded-3xl p-7 sm:p-9",
                plan.pro
                  ? "on-ink bg-(--ink) text-(--paper) shadow-[0_32px_64px_-36px_rgb(19_35_58/0.8)]"
                  : "border-2 border-(--ink) bg-white"
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 id={`plan-${plan.pro ? "pro" : "free"}`} className="text-xl font-bold">
                  {plan.name}
                </h3>
                {plan.pro && (
                  <span className={cn(kicker, "rounded-full bg-white/12 px-2.5 py-1")}>
                    Recommended
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-(--steel)">{plan.note}</p>

              <p
                className={cn(
                  "mt-7 flex items-baseline gap-2 border-y py-6",
                  plan.pro ? "border-white/15" : "border-(--line)"
                )}
              >
                <span className={cn("display text-6xl tabular-nums", plan.pro && "text-(--hivis)")}>
                  {plan.price}
                </span>
                <span className="text-(--steel)">per month</span>
              </p>

              <p className={cn(kicker, "mt-7 text-(--steel)")}>{plan.lead}</p>
              <ul className="mt-4 grid gap-3.5">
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
                  "lift mt-auto h-auto min-h-14 w-full rounded-xl py-3 text-base font-bold whitespace-normal",
                  plan.pro
                    ? hivisButton
                    : "border-2 border-(--ink) bg-transparent text-(--ink) hover:bg-(--ink)/5"
                )}
              >
                {plan.cta}
              </Link>
            </article>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-(--steel)">No credit card to start. Cancel anytime.</p>
      </div>
    </section>
  )
}

const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Live demo", href: "#demo" },
      { label: "How it works", href: "#how-it-works" },
      { label: "Pricing", href: "#pricing" },
      { label: "FAQ", href: "#faq" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Start free", href: "/login" },
      { label: "Sign in", href: "/login" },
    ],
  },
]

function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-(--line) bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-14 pb-8 sm:px-8 md:grid-cols-12 md:pt-20">
        <div className="md:col-span-6">
          <Brand />
          <p className="mt-4 max-w-[36ch] leading-relaxed text-(--steel)">
            Speak the job, text the quote, collect the deposit. Built for solo tradespeople.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 md:col-span-5 md:col-start-8">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <p className={cn(kicker, "text-(--steel)")}>{col.title}</p>
              <ul className="mt-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-11 items-center font-medium text-(--ink)/80 hover:text-(--ink) hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-5 text-sm text-(--steel) sm:px-8">
        <p className="font-mono tabular-nums">© {new Date().getFullYear()} Voice-to-Quote</p>
        <a href="#top" className="inline-flex min-h-11 items-center gap-1.5 hover:text-(--ink)">
          Back to top
          <ArrowUp className="size-4" aria-hidden="true" />
        </a>
      </div>
      <p aria-hidden="true" className="footer-wordmark mt-4 sm:mt-8">
        Voice-to-Quote
      </p>
    </footer>
  )
}
