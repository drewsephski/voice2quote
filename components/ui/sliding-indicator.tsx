"use client"

import { useLayoutEffect, useRef } from "react"
import { cn } from "cn"

/**
 * The sliding highlight from `microkit-sliding-content-tabs`, generalized:
 * it measures the active item, so items can differ in size and be laid out
 * in a row, a column, or a wrapping grid.
 *
 * Render it as a child of a `relative` container whose items carry
 * `data-slide-key`. Give the items `relative z-10` so they sit above it.
 */
export function SlidingIndicator({
  activeKey,
  className,
}: {
  activeKey: string | number | null
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const indicator = ref.current
    const container = indicator?.parentElement
    if (!indicator || !container) return

    const place = () => {
      const target =
        activeKey === null
          ? null
          : container.querySelector<HTMLElement>(`[data-slide-key="${CSS.escape(String(activeKey))}"]`)
      if (!target) {
        indicator.style.opacity = "0"
        return
      }
      const from = container.getBoundingClientRect()
      const to = target.getBoundingClientRect()
      const x = to.left - from.left - container.clientLeft + container.scrollLeft
      const y = to.top - from.top - container.clientTop + container.scrollTop
      indicator.style.width = `${to.width}px`
      indicator.style.height = `${to.height}px`
      indicator.style.transform = `translate3d(${x}px, ${y}px, 0)`
      indicator.style.opacity = "1"
      // Land in place on first paint, then animate every move after that.
      if (!indicator.dataset.ready) requestAnimationFrame(() => (indicator.dataset.ready = "true"))
    }

    place()
    const observer = new ResizeObserver(place)
    observer.observe(container)
    for (const child of Array.from(container.children)) if (child !== indicator) observer.observe(child)
    return () => observer.disconnect()
  }, [activeKey])

  return (
    <span
      ref={ref}
      aria-hidden="true"
      style={{ opacity: 0 }}
      className={cn(
        "pointer-events-none absolute top-0 left-0 z-0 will-change-transform",
        "data-ready:transition-[transform,width,height] data-ready:duration-[750ms] data-ready:ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none",
        className
      )}
    />
  )
}
