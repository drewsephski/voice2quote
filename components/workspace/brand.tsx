import { AudioLines } from "lucide-react"

export function Brand() {
  return <span className="inline-flex items-center gap-2.5 font-semibold tracking-tight">
    <span className="grid size-9 place-items-center rounded-xl bg-foreground text-background"><AudioLines size={21} aria-hidden="true" /></span>
    Voice-to-Quote
  </span>
}
