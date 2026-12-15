import Link from "next/link"
import { Check } from "lucide-react"
import { cn } from "cn"

import type { CSSProperties } from "react"

import { buttonVariants } from "@/components/ui/button"

// Hi-vis yellow: reserved for the main action on each screen.
export const hivisButton =
  "lift h-14 rounded-xl bg-(--hivis) px-7 text-base font-bold text-(--ink) hover:bg-(--hivis)/85 focus-visible:ring-(--ink)/30"

// Each piece of the hero carries its entrance delay.
export const enter = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties

// Manual breaks keep the three lines close in length on wide screens.
export const HEADLINE = ["Turn a 10-second", "voice note into a signed", "quote and paid deposit."]

export const HERO_POINTS = ["No credit card required", "Works on iPhone & Android", "Setup in 2 minutes"]

export function StartFreeLink({ className }: { className?: string }) {
  return (
    <Link href="/login" className={cn(buttonVariants(), hivisButton, className)}>
      Start Free — 3 Quotes/Mo
    </Link>
  )
}

export function HeroPoints({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <ul className={cn("hero-in flex flex-wrap gap-x-6 gap-y-2 text-sm text-(--steel)", className)} style={style}>
      {HERO_POINTS.map((item) => (
        <li key={item} className="flex items-center gap-2">
          <Check className="size-4 text-(--ink)" strokeWidth={2.5} aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  )
}
