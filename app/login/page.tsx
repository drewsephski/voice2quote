import { redirect } from "next/navigation"
import { Brand } from "@/components/workspace/brand"
import { createClient } from "@/lib/supabase/server"
import { LoginForm } from "./login-form"

export const metadata = {title: "Sign in · Voice-to-Quote"}

export default async function Login({ searchParams }: PageProps<"/login">) {
  const supabase = await createClient()
  const {data} = await supabase.auth.getClaims()
  if (data?.claims.sub) redirect("/dashboard")
  const invalidLink = (await searchParams).link === "invalid"
  return <main className="mx-auto flex min-h-svh max-w-md flex-col px-6 py-8">
    <Brand />
    <section className="my-auto py-12">
      <h1 className="text-4xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-3 mb-7 text-muted-foreground">We’ll email you a link to sign in or create your account.</p>
      {invalidLink && <p role="alert" className="mb-4 text-sm text-destructive">This sign-in link is invalid or expired. Request a new one below.</p>}
      <LoginForm />
    </section>
  </main>
}
