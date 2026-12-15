import Link from "next/link"
import { Brand } from "./brand"

export function WorkspaceHeader({current}: {current: "dashboard" | "settings"}) {
  return <header className="border-b">
    <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-x-3 px-4 py-3 sm:px-8">
      <Link href="/dashboard" className="inline-flex min-h-11 items-center"><Brand /></Link>
      <nav aria-label="Main navigation" className="flex gap-1">
        {(["dashboard","settings"] as const).map(page => <Link key={page} href={`/${page}`} aria-current={page === current ? "page" : undefined} className="grid min-h-11 place-items-center rounded-lg px-2.5 text-sm capitalize hover:bg-muted aria-[current=page]:bg-muted aria-[current=page]:font-semibold">{page}</Link>)}
      </nav>
    </div>
  </header>
}
