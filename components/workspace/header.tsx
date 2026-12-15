import Link from "next/link"
import { SlidingNav } from "@/components/ui/sliding-nav"
import { Brand } from "./brand"

export function WorkspaceHeader({current}: {current: "dashboard" | "settings"}) {
  return <header className="border-b">
    <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-x-3 px-4 py-3 sm:px-8">
      <Link href="/dashboard" className="inline-flex min-h-11 items-center"><Brand /></Link>
      <SlidingNav
        label="Main navigation"
        current={current}
        items={(["dashboard", "settings"] as const).map((page) => ({ key: page, href: `/${page}`, label: page }))}
        className="gap-1"
        itemClassName="grid min-h-11 place-items-center rounded-lg px-2.5 text-sm capitalize hover:bg-muted/60 data-active:font-semibold data-active:hover:bg-transparent"
        indicatorClassName="rounded-lg bg-muted"
      />
    </div>
  </header>
}
