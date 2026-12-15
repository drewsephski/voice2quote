"use client"

import Link from "next/link"
import { Plus } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

const fab = "h-14 rounded-full px-7 text-base shadow-[0_12px_30px_-10px_rgb(19_35_58/0.45)] [&_svg:not([class*='size-'])]:size-5"

export function NewQuoteButton({ limitReached, limit, resetsOn }: { limitReached: boolean; limit: number; resetsOn: string }) {
  if (!limitReached) {
    return <Link href="/quotes/new" className={cn(buttonVariants({ variant: "hivis" }), fab)}><Plus aria-hidden="true" />New Voice Quote</Link>
  }
  return <Dialog>
    <DialogTrigger render={<Button variant="hivis" className={fab} />}><Plus aria-hidden="true" />New Voice Quote</DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>You’ve used this month’s free quotes</DialogTitle>
        <DialogDescription>
          The Free plan includes {limit} new quotes per month. Upgrade to Pro for unlimited quotes, or create more after your limit resets on {resetsOn}.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <DialogClose render={<Button className="h-11" />}>Got it</DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
}
