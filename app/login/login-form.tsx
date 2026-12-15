"use client"

import { useActionState } from "react"
import { MailCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { requestLink } from "./actions"

export function LoginForm() {
  const [state, action, pending] = useActionState(requestLink, {})
  return <form action={action} className="grid gap-4">
    <label className="grid gap-2 text-sm font-semibold">Email address
      <Input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@yourbusiness.com" defaultValue={state.sent}
        className="h-13 rounded-xl bg-card px-4 text-base md:text-base" />
    </label>
    <Button type="submit" variant="hivis" className="h-13 rounded-xl text-base" disabled={pending}>
      {pending ? "Sending…" : state.sent ? "Send another link" : "Send sign-in link"}
    </Button>
    {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
    {state.sent && <p role="status" className="flex gap-3 rounded-xl bg-card p-4 text-sm leading-relaxed ring-1 ring-border">
      <MailCheck className="mt-0.5 size-5 shrink-0 text-paid" aria-hidden="true" />
      <span>Check the inbox for <strong>{state.sent}</strong>. Open the link in this browser to sign in.</span>
    </p>}
  </form>
}
