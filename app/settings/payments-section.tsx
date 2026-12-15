import { CheckCircle2, Landmark } from "lucide-react"
import { Button } from "@/components/ui/button"
import { connectBankAccount } from "./stripe/actions"

const NOTICES: Record<string, { text: string; tone: "ok" | "error" | "info" }> = {
  connected: { text: "Your bank account is connected. Clients can now pay deposits online.", tone: "ok" },
  pending: { text: "Stripe still needs a few details before you can accept deposits. Continue setup to finish.", tone: "info" },
  error: { text: "We couldn’t reach Stripe. Please try again.", tone: "error" },
  unavailable: { text: "Online payments aren’t configured for this app yet.", tone: "error" },
}

export function PaymentsSection({ state, notice }: { state: "none" | "pending" | "connected"; notice?: string | string[] }) {
  const message = typeof notice === "string" ? NOTICES[notice] : undefined
  return <section className="mt-10 border-t pt-8" aria-labelledby="payments-heading">
    <h2 id="payments-heading" className="text-xl font-bold">Deposits</h2>
    {message && <p role={message.tone === "error" ? "alert" : "status"}
      className={message.tone === "error" ? "mt-3 text-sm text-destructive" : "mt-3 text-sm"}>{message.text}</p>}
    {state === "connected"
      ? <p className="mt-3 flex items-center gap-2 text-sm">
          <CheckCircle2 className="size-5 text-paid" aria-hidden="true" />
          Bank account connected. Clients can pay deposits when they approve a quote.
        </p>
      : <>
          <p className="mt-2 text-sm text-muted-foreground">
            Connect a bank account through Stripe so clients can pay the deposit when they approve a quote.
          </p>
          <form action={connectBankAccount} className="mt-4">
            <Button type="submit" className="h-12 rounded-xl px-5 text-base font-bold">
              <Landmark aria-hidden="true" />{state === "pending" ? "Continue setup" : "Connect Bank Account"}
            </Button>
          </form>
        </>}
  </section>
}
