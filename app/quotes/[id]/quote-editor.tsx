"use client"

import { useMemo, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Copy, MessageSquareText, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { StatusBadge } from "@/components/workspace/status-badge"
import { formatMoney, formatShortDate } from "@/lib/format"
import { calculateTotals, lineTotal } from "@/lib/quote-math"
import { issuesByPath, quoteFormSchema } from "@/lib/quote-schema"
import type { Database } from "@/lib/supabase/database.types"
import { markQuoteSent, saveQuote } from "./actions"

type Status = Database["public"]["Enums"]["quote_status"]
type Item = { key: string; description: string; quantity: string; unit_price: string }
type Draft = {
  client_name: string; client_phone: string; job_title: string; job_summary: string
  tax_rate: string; deposit_percent: string; items: Item[]
}

type Props = {
  quoteId: string; initialStatus: Status; signed: boolean; createdAt: string
  businessName: string; publicUrl: string; initial: Draft
}

const num = (value: string) => {
  const n = Number(value)
  return value.trim() !== "" && Number.isFinite(n) && n >= 0 ? n : 0
}
const toPayload = ({ items, ...rest }: Draft) => ({
  ...rest,
  items: items.map(({ description, quantity, unit_price }) => ({ description, quantity, unit_price })),
})
const newItem = (): Item => ({ key: crypto.randomUUID(), description: "", quantity: "1", unit_price: "" })

export function QuoteEditor({ quoteId, initialStatus, signed, createdAt, businessName, publicUrl, initial }: Props) {
  const router = useRouter()
  const [draft, setDraft] = useState<Draft>(() => initial.items.length ? initial : { ...initial, items: [newItem()] })
  const [saved, setSaved] = useState(() => JSON.stringify(toPayload(initial)))
  const [status, setStatus] = useState(initialStatus)
  const [showIssues, setShowIssues] = useState(false)
  const [pending, startTransition] = useTransition()

  const locked = signed || status === "approved" || status === "paid"
  const dirty = !locked && JSON.stringify(toPayload(draft)) !== saved
  const issues = useMemo(() => {
    const result = quoteFormSchema.safeParse(toPayload(draft))
    return result.success ? {} : issuesByPath(result.error)
  }, [draft])
  const visibleIssues = showIssues ? issues : {}

  const totals = calculateTotals(
    draft.items.map((item) => ({ quantity: num(item.quantity), unit_price: num(item.unit_price) })),
    num(draft.tax_rate),
    num(draft.deposit_percent),
  )

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }))
  const setItem = (key: string, patch: Partial<Item>) =>
    setDraft((d) => ({ ...d, items: d.items.map((item) => item.key === key ? { ...item, ...patch } : item) }))

  // Validates even when nothing changed: an unedited AI draft can still be missing details.
  async function persist() {
    if (locked) return true
    if (Object.keys(issues).length) {
      setShowIssues(true)
      toast.error("Fix the highlighted fields first.")
      return false
    }
    if (!dirty) return true
    const payload = toPayload(draft)
    const result = await saveQuote(quoteId, payload)
    if (!result.ok) {
      setShowIssues(true)
      toast.error(result.error)
      return false
    }
    setSaved(JSON.stringify(payload))
    setShowIssues(false)
    return true
  }

  const save = () => startTransition(async () => {
    if (await persist()) {
      toast.success("Quote saved")
      router.refresh()
    }
  })

  const sendSms = () => startTransition(async () => {
    if (!(await persist())) return
    const result = await markQuoteSent(quoteId)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    if (status === "draft") setStatus("sent")
    const firstName = draft.client_name.trim().split(/\s+/)[0]
    const message = `Hi${firstName ? ` ${firstName}` : ""}, here’s your estimate from ${businessName}: ${publicUrl}`
    const phone = draft.client_phone.replace(/[^\d+]/g, "")
    router.refresh()
    window.location.href = `sms:${phone}?&body=${encodeURIComponent(message)}`
  })

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(publicUrl)
      toast.success("Link copied")
    } catch {
      toast.error("Couldn’t copy automatically. Press and hold the link below to copy it.")
    }
  }

  const fieldError = (path: string) => visibleIssues[path]
    ? <p id={`${path}-error`} className="text-sm text-destructive">{visibleIssues[path]}</p>
    : null
  const invalid = (path: string) => visibleIssues[path]
    ? { "aria-invalid": true, "aria-describedby": `${path}-error` } as const
    : {}

  return <>
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
      <h1 className="display text-4xl">Edit quote</h1>
      <StatusBadge status={status} />
    </div>
    <p className="mt-1 text-sm text-muted-foreground">Created {formatShortDate(createdAt)}</p>
    {locked && <p className="mt-4 rounded-xl bg-muted px-4 py-3 text-sm">
      {status === "approved" || status === "paid"
        ? `This quote has been ${status}, so it can’t be edited.`
        : "Your client signed this quote and hasn’t paid the deposit yet, so it can’t be edited."}
    </p>}

    <fieldset disabled={locked || pending} className="mt-6 grid gap-8 pb-44">
      <section className="grid gap-4">
        <h2 className="text-xl font-bold">Client</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <label htmlFor="client_name" className="text-sm font-medium">Name</label>
            <Input id="client_name" value={draft.client_name} onChange={(e) => set("client_name", e.target.value)}
              autoComplete="off" maxLength={120} className="h-12 rounded-xl bg-card px-3.5" {...invalid("client_name")} />
            {fieldError("client_name")}
          </div>
          <div className="grid gap-2">
            <label htmlFor="client_phone" className="text-sm font-medium">Mobile phone</label>
            <Input id="client_phone" type="tel" inputMode="tel" value={draft.client_phone}
              onChange={(e) => set("client_phone", e.target.value)} autoComplete="off" className="h-12 rounded-xl bg-card px-3.5" {...invalid("client_phone")} />
            {fieldError("client_phone")}
          </div>
        </div>
      </section>

      <section className="grid gap-4">
        <h2 className="text-xl font-bold">Job</h2>
        <div className="grid gap-2">
          <label htmlFor="job_title" className="text-sm font-medium">Title</label>
          <Input id="job_title" value={draft.job_title} onChange={(e) => set("job_title", e.target.value)}
            maxLength={120} className="h-12 rounded-xl bg-card px-3.5" {...invalid("job_title")} />
          {fieldError("job_title")}
        </div>
        <div className="grid gap-2">
          <label htmlFor="job_summary" className="text-sm font-medium">Summary for the client</label>
          <Textarea id="job_summary" value={draft.job_summary} onChange={(e) => set("job_summary", e.target.value)}
            maxLength={2000} rows={3} {...invalid("job_summary")} />
          {fieldError("job_summary")}
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className="text-xl font-bold">Line items</h2>
        <ol className="grid gap-3">
          {draft.items.map((item, index) => {
            const base = `items.${index}`
            return <li key={item.key} className="grid gap-3 rounded-2xl bg-card p-4 ring-1 ring-border">
              <div className="grid gap-2">
                <label htmlFor={`${item.key}-description`} className="text-sm font-medium">Item {index + 1}</label>
                <Input id={`${item.key}-description`} value={item.description} placeholder="Description"
                  onChange={(e) => setItem(item.key, { description: e.target.value })} maxLength={300} className="h-12 rounded-xl bg-card px-3.5"
                  {...invalid(`${base}.description`)} />
                {fieldError(`${base}.description`)}
              </div>
              <div className="grid grid-cols-[5rem_1fr_auto] items-end gap-3">
                <div className="grid gap-2">
                  <label htmlFor={`${item.key}-quantity`} className="text-sm font-medium">Qty</label>
                  <Input id={`${item.key}-quantity`} inputMode="decimal" value={item.quantity}
                    onChange={(e) => setItem(item.key, { quantity: e.target.value })} className="h-12 rounded-xl bg-card px-3.5" {...invalid(`${base}.quantity`)} />
                </div>
                <div className="grid gap-2">
                  <label htmlFor={`${item.key}-price`} className="text-sm font-medium">Unit price ($)</label>
                  <Input id={`${item.key}-price`} inputMode="decimal" value={item.unit_price} placeholder="0.00"
                    onChange={(e) => setItem(item.key, { unit_price: e.target.value })} className="h-12 rounded-xl bg-card px-3.5" {...invalid(`${base}.unit_price`)} />
                </div>
                <Button type="button" variant="ghost" size="icon" className="size-12" aria-label={`Remove item ${index + 1}`}
                  disabled={draft.items.length === 1}
                  onClick={() => setDraft((d) => ({ ...d, items: d.items.filter((i) => i.key !== item.key) }))}>
                  <Trash2 className="size-5" aria-hidden="true" />
                </Button>
              </div>
              {fieldError(`${base}.quantity`)}{fieldError(`${base}.unit_price`)}
              <p className="text-right text-sm text-muted-foreground">
                Line total <span className="font-semibold text-foreground tabular-nums">
                  {formatMoney(lineTotal({ quantity: num(item.quantity), unit_price: num(item.unit_price) }))}
                </span>
              </p>
            </li>
          })}
        </ol>
        {fieldError("items")}
        <Button type="button" variant="outline" className="h-12 rounded-xl bg-card px-3.5" onClick={() => set("items", [...draft.items, newItem()])}>
          <Plus aria-hidden="true" />Add line item
        </Button>
      </section>

      <section className="grid gap-4">
        <h2 className="text-xl font-bold">Totals</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <label htmlFor="tax_rate" className="text-sm font-medium">Tax rate (%)</label>
            <Input id="tax_rate" inputMode="decimal" value={draft.tax_rate} onChange={(e) => set("tax_rate", e.target.value)}
              className="h-12 rounded-xl bg-card px-3.5" {...invalid("tax_rate")} />
            {fieldError("tax_rate")}
          </div>
          <div className="grid gap-2">
            <label htmlFor="deposit_percent" className="text-sm font-medium">Deposit (%)</label>
            <Input id="deposit_percent" inputMode="decimal" value={draft.deposit_percent}
              onChange={(e) => set("deposit_percent", e.target.value)} className="h-12 rounded-xl bg-card px-3.5" {...invalid("deposit_percent")} />
            {fieldError("deposit_percent")}
          </div>
        </div>
        <dl className="grid gap-2 rounded-2xl bg-card p-4 text-sm tabular-nums ring-1 ring-border">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(totals.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Tax</dt><dd>{formatMoney(totals.tax_amount)}</dd></div>
          <div className="flex items-baseline justify-between border-t pt-2 font-bold"><dt>Total</dt><dd className="display text-2xl">{formatMoney(totals.total)}</dd></div>
          <div className="flex justify-between rounded-lg bg-hivis/30 px-3 py-2 font-semibold dark:bg-hivis/15"><dt>Deposit due</dt><dd>{formatMoney(totals.deposit_amount)}</dd></div>
        </dl>
        <p className="text-sm text-muted-foreground">
          Client link: <span className="break-all text-foreground select-all">{publicUrl}</span>
        </p>
      </section>
    </fieldset>

    <div className="fixed inset-x-0 bottom-0 border-t bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="mx-auto grid max-w-2xl gap-3 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8">
        <div className="flex min-h-10 items-center justify-between gap-3">
          <p className="text-sm">
            <span className="wide font-bold tabular-nums">{formatMoney(totals.total)}</span>
            <span className="text-muted-foreground"> · {formatMoney(totals.deposit_amount)} deposit</span>
          </p>
          {dirty
            ? <Button type="button" variant="secondary" className="h-10 px-4" onClick={save} disabled={pending}>
                {pending ? "Saving…" : "Save changes"}
              </Button>
            : !locked && <span className="text-sm text-muted-foreground">All changes saved</span>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button type="button" variant="outline" className="h-12 rounded-xl text-base font-bold" onClick={copyLink}>
            <Copy aria-hidden="true" />Copy Link
          </Button>
          <Button type="button" variant="hivis" className="h-12 rounded-xl text-base" onClick={sendSms} disabled={pending}>
            <MessageSquareText aria-hidden="true" />Send via SMS
          </Button>
        </div>
      </div>
    </div>
  </>
}
