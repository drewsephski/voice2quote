"use client"

import { useActionState, useEffect, useState } from "react"
import { ImageUp } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { saveProfile } from "./actions"
import { MAX_LOGO_BYTES, type ProfileField, type ProfileFormValues, type SettingsState } from "./schema"

type Props = { initial: ProfileFormValues; logoUrl: string | null; isSetup: boolean }

export function SettingsForm({ initial, logoUrl, isSetup }: Props) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveProfile, {})
  const [preview, setPreview] = useState<string | null>(null)
  const [removeLogo, setRemoveLogo] = useState(false)
  const values = state.values ?? initial
  const errors = state.fieldErrors ?? {}

  useEffect(() => {
    if (state.savedAt) toast.success("Settings saved")
  }, [state.savedAt])

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  const shownLogo = preview ?? (removeLogo ? null : logoUrl)

  const field = (name: keyof ProfileFormValues, label: string, props: React.ComponentProps<typeof Input>, hint?: string) =>
    <div className="grid gap-2">
      <label htmlFor={name} className="text-sm font-medium">{label}</label>
      <Input id={name} name={name} defaultValue={values[name]} aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `${name}-error` : hint ? `${name}-hint` : undefined} className="h-12 rounded-xl bg-card px-3.5" {...props} />
      {errors[name]
        ? <p id={`${name}-error`} className="text-sm text-destructive">{errors[name]}</p>
        : hint && <p id={`${name}-hint`} className="text-sm text-muted-foreground">{hint}</p>}
    </div>

  const logoError: string | undefined = errors["logo" satisfies ProfileField]

  return <form action={action} className="grid gap-8">
    <fieldset className="grid gap-5">
      <legend className="mb-4 text-xl font-bold">Business</legend>
      {field("business_name", "Business name", { autoComplete: "organization", required: true, maxLength: 120 })}
      {field("phone", "Phone", { type: "tel", autoComplete: "tel", inputMode: "tel", required: true }, "Shown on your estimates so clients can reach you.")}
      {field("email", "Email", { type: "email", autoComplete: "email", required: true, maxLength: 254 }, "We’ll send quote updates here.")}

      <div className="grid gap-3">
        <span id="logo-label" className="text-sm font-medium">Logo</span>
        <div className="flex items-center gap-4">
          <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl border bg-muted">
            {shownLogo
              // eslint-disable-next-line @next/next/no-img-element -- user-uploaded logo or local preview
              ? <img src={shownLogo} alt="Your logo" className="size-full object-contain" />
              : <ImageUp className="size-6 text-muted-foreground" aria-hidden="true" />}
          </div>
          <div className="grid gap-2">
            <label className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border px-4 text-sm font-medium hover:bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
              {shownLogo ? "Replace logo" : "Upload logo"}
              <input type="file" name="logo" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-labelledby="logo-label"
                aria-describedby="logo-hint"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file && file.size > MAX_LOGO_BYTES) {
                    toast.error("Choose an image under 2 MB.")
                    e.target.value = ""
                    return
                  }
                  setPreview(file ? URL.createObjectURL(file) : null)
                  if (file) setRemoveLogo(false)
                }} />
            </label>
            {logoUrl && !preview && <label className="inline-flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" name="remove_logo" checked={removeLogo} onChange={(e) => setRemoveLogo(e.target.checked)} className="size-5" />
              Remove logo
            </label>}
          </div>
        </div>
        {logoError
          ? <p className="text-sm text-destructive">{logoError}</p>
          : <p id="logo-hint" className="text-sm text-muted-foreground">PNG, JPEG, or WebP, up to 2 MB.</p>}
      </div>
    </fieldset>

    <fieldset className="grid gap-5">
      <legend className="mb-4 text-xl font-bold">Quote defaults</legend>
      <div className="grid gap-5 sm:grid-cols-2">
        {field("default_tax_rate", "Tax rate (%)", { inputMode: "decimal", required: true })}
        {field("default_deposit_percent", "Deposit (%)", { inputMode: "decimal", required: true })}
      </div>
    </fieldset>

    {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
    <Button type="submit" disabled={pending} className="h-13 rounded-xl text-base font-bold">
      {pending ? "Saving…" : isSetup ? "Save and continue" : "Save settings"}
    </Button>
  </form>
}
