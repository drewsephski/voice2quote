import { z } from "zod"

export const MAX_LINE_ITEMS = 50

const decimal = (label: string, places: number, check: (n: number) => boolean, range: string) =>
  z.string().trim()
    .min(1, `Enter ${label}.`)
    .regex(new RegExp(`^\\d{1,10}(\\.\\d{1,${places}})?$`), `Enter ${label} as a number.`)
    .transform(Number)
    .refine(check, `${label[0].toUpperCase()}${label.slice(1)} ${range}.`)

export const quantityField = decimal("a quantity", 2, (n) => n > 0 && n <= 10_000, "must be above 0 and at most 10,000")
export const priceField = decimal("a price", 2, (n) => n <= 1_000_000, "must be at most $1,000,000")
export const taxRateField = decimal("a tax rate", 3, (n) => n <= 100, "must be between 0 and 100")
export const depositField = decimal("a deposit percentage", 2, (n) => n <= 100, "must be between 0 and 100")

export const phoneField = z.string().trim().max(25)
  .refine((v) => v === "" || (/^[0-9+().\-\s]+$/.test(v) && v.replace(/\D/g, "").length >= 7),
    "Enter a valid phone number or leave it blank.")

export const quoteFormSchema = z.object({
  client_name: z.string().trim().min(1, "Enter the client’s name.").max(120, "Use 120 characters or fewer."),
  client_phone: phoneField,
  job_title: z.string().trim().min(1, "Enter a job title.").max(120, "Use 120 characters or fewer."),
  job_summary: z.string().trim().max(2000, "Use 2,000 characters or fewer."),
  tax_rate: taxRateField,
  deposit_percent: depositField,
  items: z.array(z.object({
    description: z.string().trim().min(1, "Describe this item.").max(300, "Use 300 characters or fewer."),
    quantity: quantityField,
    unit_price: priceField,
  })).min(1, "Add at least one line item.").max(MAX_LINE_ITEMS, `Use ${MAX_LINE_ITEMS} line items or fewer.`),
})

export type QuoteFormInput = z.input<typeof quoteFormSchema>

export function issuesByPath(error: z.ZodError) {
  const issues: Record<string, string> = {}
  for (const issue of error.issues) issues[issue.path.join(".")] ??= issue.message
  return issues
}
