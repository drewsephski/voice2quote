"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { LOGO_TYPES, MAX_LOGO_BYTES, profileSchema, type ProfileFormValues, type SettingsState } from "./schema"

const BUCKET = "contractor-logos"

function ownLogoPath(url: string | null, userId: string) {
  if (!url) return null
  const marker = `/storage/v1/object/public/${BUCKET}/`
  const at = url.indexOf(marker)
  if (at === -1) return null
  const path = decodeURIComponent(url.slice(at + marker.length))
  return path.startsWith(`${userId}/`) ? path : null
}

export async function saveProfile(_previous: SettingsState, form: FormData): Promise<SettingsState> {
  const values = Object.fromEntries(
    (["business_name", "phone", "email", "default_tax_rate", "default_deposit_percent"] as const)
      .map((key) => [key, String(form.get(key) ?? "")]),
  ) as ProfileFormValues

  const supabase = await createClient("read-write")
  const { data: auth } = await supabase.auth.getClaims()
  const userId = auth?.claims.sub
  if (!userId) redirect("/login")

  const parsed = profileSchema.safeParse(values)
  const fieldErrors: SettingsState["fieldErrors"] = {}
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof ProfileFormValues
      fieldErrors[key] ??= issue.message
    }
  }

  const logo = form.get("logo")
  const newLogo = logo instanceof File && logo.size > 0 ? logo : null
  const logoExt = newLogo ? LOGO_TYPES[newLogo.type as keyof typeof LOGO_TYPES] : undefined
  if (newLogo && !logoExt) fieldErrors.logo = "Upload a PNG, JPEG, or WebP image."
  else if (newLogo && newLogo.size > MAX_LOGO_BYTES) fieldErrors.logo = "Upload an image under 2 MB."

  if (!parsed.success || Object.keys(fieldErrors).length > 0) return { values, fieldErrors }

  const { data: existing, error: loadError } = await supabase.from("profiles")
    .select("logo_url").eq("id", userId).maybeSingle()
  if (loadError) return { values, error: "We couldn’t save your settings. Please try again." }

  const previousLogo = existing?.logo_url ?? null
  let logo_url = form.get("remove_logo") === "on" ? null : previousLogo
  let uploadedPath: string | null = null

  if (newLogo && logoExt) {
    uploadedPath = `${userId}/logo-${Date.now()}.${logoExt}`
    const { error } = await supabase.storage.from(BUCKET)
      .upload(uploadedPath, newLogo, { contentType: newLogo.type, cacheControl: "31536000", upsert: false })
    if (error) return { values, fieldErrors: { logo: "We couldn’t upload that logo. Please try again." } }
    logo_url = supabase.storage.from(BUCKET).getPublicUrl(uploadedPath).data.publicUrl
  }

  const row = { ...parsed.data, logo_url }
  const { error: saveError } = existing
    ? await supabase.from("profiles").update(row).eq("id", userId)
    : await supabase.from("profiles").insert({ id: userId, ...row })

  if (saveError) {
    if (uploadedPath) await supabase.storage.from(BUCKET).remove([uploadedPath])
    return { values, error: "We couldn’t save your settings. Please try again." }
  }

  // Clean up the replaced logo. A failure only leaves an unused file behind.
  const stalePath = logo_url !== previousLogo ? ownLogoPath(previousLogo, userId) : null
  if (stalePath) await supabase.storage.from(BUCKET).remove([stalePath])

  revalidatePath("/dashboard")
  if (!existing) redirect("/dashboard")
  return { values, savedAt: Date.now() }
}
