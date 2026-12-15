import { Badge } from "@/components/ui/badge"
import type { Database } from "@/lib/supabase/database.types"
import { cn } from "@/lib/utils"

type QuoteStatus = Database["public"]["Enums"]["quote_status"]

const styles: Record<QuoteStatus, string> = {
  draft: "border-border bg-transparent text-muted-foreground",
  sent: "bg-foreground/8 text-foreground",
  viewed: "bg-hivis/45 text-ink dark:bg-hivis/20 dark:text-hivis",
  approved: "bg-foreground text-background",
  paid: "bg-paid/15 text-paid",
}

export function StatusBadge({ status }: { status: QuoteStatus }) {
  return <Badge className={cn("h-5.5 px-2.5 font-semibold capitalize", styles[status])}>{status}</Badge>
}
