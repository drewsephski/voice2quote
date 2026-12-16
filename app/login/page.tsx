import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { FlowStack } from "@/components/landing/flow-stack"
import { Brand } from "@/components/workspace/brand"
import { createClient } from "@/lib/supabase/server"
import { LoginForm } from "./login-form"

export const metadata: Metadata = {
  title: "Sign in · Voice-to-Quote",
  robots: { index: false, follow: true },
}

export default async function Login({ searchParams }: PageProps<"/login">) {
  const supabase = await createClient()
  const {data} = await supabase.auth.getClaims()
  if (data?.claims.sub) redirect("/dashboard")
  const invalidLink = (await searchParams).link === "invalid"
  return <main className="grid min-h-svh lg:grid-cols-[minmax(0,1fr)_minmax(0,38rem)]">
    <div className="flex flex-col px-6 py-6 sm:px-10">
      <Link href="/" aria-label="Voice-to-Quote home" className="inline-flex min-h-11 w-fit items-center"><Brand /></Link>
      <section className="mx-auto my-auto w-full max-w-sm py-14">
        <h1 className="display text-5xl">Sign in</h1>
        <p className="mt-4 mb-8 text-lg leading-relaxed text-muted-foreground">
          We’ll email you a link. New here? The same link creates your account.
        </p>
        {invalidLink && <p role="alert" className="mb-5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          This sign-in link is invalid or expired. Request a new one below.
        </p>}
        <LoginForm />
      </section>
      <p className="text-center text-sm text-muted-foreground lg:text-left">Free for 3 quotes a month. No credit card.</p>
    </div>

    <aside aria-label="How Voice-to-Quote works" className="on-ink relative hidden overflow-hidden bg-ink p-12 lg:flex lg:flex-col lg:justify-center xl:p-16">
      <p className="display max-w-[12ch] text-4xl xl:text-5xl">Quote it from the truck.</p>
      <p className="mt-4 max-w-[30ch] text-lg text-[#a9b3c1]">Talk for ten seconds. Your client signs and pays the deposit from a text.</p>
      <FlowStack className="mt-12 max-w-md" />
    </aside>
  </main>
}
