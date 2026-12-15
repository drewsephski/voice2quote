"use client"

import { useState } from "react"
import Link from "next/link"
import { cn } from "cn"

import { SlidingIndicator } from "@/components/ui/sliding-indicator"

export type SlidingNavItem = { key: string; href: string; label: React.ReactNode }

/**
 * A row of links with the sliding highlight. The highlight moves on tap, before
 * the next page has loaded, then follows `current` once navigation lands.
 */
export function SlidingNav({
  items,
  current,
  label,
  className,
  itemClassName,
  indicatorClassName,
}: {
  items: SlidingNavItem[]
  current: string
  label: string
  className?: string
  itemClassName?: string
  indicatorClassName?: string
}) {
  // A tap only counts until the page for it arrives and `current` catches up.
  const [tapped, setTapped] = useState<{ from: string; to: string } | null>(null)
  const active = tapped && tapped.from === current ? tapped.to : current

  return (
    <nav aria-label={label}>
      <ul className={cn("relative flex", className)}>
        {items.map((item) => (
          <li key={item.key} data-slide-key={item.key} className="relative z-10">
            <Link
              href={item.href}
              aria-current={item.key === current ? "page" : undefined}
              data-active={item.key === active || undefined}
              onClick={() => item.key !== current && setTapped({ from: current, to: item.key })}
              className={cn("transition-colors duration-300", itemClassName)}
            >
              {item.label}
            </Link>
          </li>
        ))}
        <SlidingIndicator activeKey={active} className={indicatorClassName} />
      </ul>
    </nav>
  )
}
