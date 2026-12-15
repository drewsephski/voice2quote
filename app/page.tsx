import { redirect } from "next/navigation"

export default async function Home({searchParams}: PageProps<"/">) {
  // Supabase falls back to the configured Site URL for unlisted redirect URLs.
  const { code, error } = await searchParams
  if (typeof code === "string") redirect(`/auth/confirm?code=${encodeURIComponent(code)}`)
  if (error) redirect("/login?link=invalid")
  redirect("/dashboard")
}
