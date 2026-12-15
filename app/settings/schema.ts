import { z } from "zod"

const percent = (label: string, places: number) => z.string().trim()
  .min(1, `Enter a ${label}.`)
  .regex(new RegExp(`^\\d{1,3}(\\.\\d{1,${places}})?$`), `Use a number like 8.25 for the ${label}.`)
  .transform(Number)
  .refine((n) => n >= 0 && n <= 100, `The ${label} must be between 0 and 100.`)

export const profileSchema = z.object({
  business_name: z.string().trim().min(1, "Enter your business name.").max(120, "Use 120 characters or fewer."),
  phone: z.string().trim()
    .regex(/^[0-9+().\-\s]{7,25}$/, "Enter a phone number clients can call or text.")
    .refine((v) => v.replace(/\D/g, "").length >= 7, "Enter a phone number clients can call or text."),
  email: z.email("Enter a valid email address.").trim().max(254),
  default_tax_rate: percent("tax rate", 3),
  default_deposit_percent: percent("deposit percentage", 2),
})

export type ProfileField = keyof z.input<typeof profileSchema> | "logo"
export type ProfileFormValues = Record<keyof z.input<typeof profileSchema>, string>

export type SettingsState = {
  values?: ProfileFormValues
  fieldErrors?: Partial<Record<ProfileField, string>>
  error?: string
  savedAt?: number
}

export const LOGO_TYPES = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" } as const
export const MAX_LOGO_BYTES = 2 * 1024 * 1024
