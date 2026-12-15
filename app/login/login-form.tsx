"use client"

import { useActionState } from "react"
import { Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { requestLink } from "./actions"

export function LoginForm() {
  const [state, action, pending] = useActionState(requestLink, {})
  return <form action={action} className="grid gap-4">
    <label className="grid gap-2 text-sm font-medium">Email address
      <Input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@yourbusiness.com" defaultValue={state.sent} className="h-12" />
    </label>
    <Button type="submit" className="h-12" disabled={pending}><Mail />{pending ? "Sending…" : state.sent ? "Send another link" : "Send sign-in link"}</Button>
    {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
    {state.sent && <p role="status" className="text-sm">Check the inbox for <strong>{state.sent}</strong>. Open the link in this browser to sign in.</p>}
  </form>
}
