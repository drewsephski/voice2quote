import { Badge } from "@/components/ui/badge"
import type { Database } from "@/lib/supabase/database.types"
import { cn } from "@/lib/utils"

type QuoteStatus = Database["public"]["Enums"]["quote_status"]

const styles: Record<QuoteStatus, string> = {
  draft: "border-border bg-transparent text-muted-foreground",
  sent: "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
  viewed: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  approved: "bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200",
  paid: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
}

export function StatusBadge({ status }: { status: QuoteStatus }) {
  return <Badge className={cn("capitalize", styles[status])}>{status}</Badge>
}
