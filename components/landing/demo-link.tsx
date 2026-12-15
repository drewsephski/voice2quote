"use client"

import type { ComponentProps } from "react"

// Glides to the demo instead of jumping; falls back to a plain #demo link without JS.
export function DemoLink(props: Omit<ComponentProps<"a">, "href" | "onClick">) {
  return (
    <a
      {...props}
      href="#demo"
      onClick={(event) => {
        const target = document.getElementById("demo")
        if (!target) return
        event.preventDefault()
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" })
        history.replaceState(null, "", "#demo")
      }}
    />
  )
}
