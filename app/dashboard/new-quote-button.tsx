"use client"

import Link from "next/link"
import { Plus } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

const fab = "h-14 rounded-full px-6 text-base font-semibold shadow-lg shadow-black/15 [&_svg:not([class*='size-'])]:size-5"

export function NewQuoteButton({ limitReached, limit, resetsOn }: { limitReached: boolean; limit: number; resetsOn: string }) {
  if (!limitReached) {
    return <Link href="/quotes/new" className={cn(buttonVariants(), fab)}><Plus aria-hidden="true" />New Voice Quote</Link>
  }
  return <Dialog>
    <DialogTrigger render={<Button className={fab} />}><Plus aria-hidden="true" />New Voice Quote</DialogTrigger>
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
