import { Check, MessageSquareText, Mic } from "lucide-react"
import { cn } from "cn"

const BARS = [8, 14, 10, 18, 12, 20, 9, 16, 11, 19, 8, 13, 17, 10, 15, 9]

// The whole product in three notifications: nine minutes from voice note to deposit.
export function FlowStack({ className }: { className?: string }) {
  return (
    <ol aria-label="A quote from voice note to paid deposit" className={cn("on-paper grid gap-3", className)}>
      <Notice
        delay={150}
        time="7:42 AM"
        icon={
          <span className="grid size-10 place-items-center rounded-full bg-hivis text-ink">
            <Mic className="size-5" strokeWidth={2.25} aria-hidden="true" />
          </span>
        }
        title="Voice note, 0:10"
        className="sm:mr-10"
      >
        <span className="mt-2 flex h-5 items-center gap-[3px]" aria-hidden="true">
          {BARS.map((h, i) => (
            <span key={i} className="w-[3px] rounded-full bg-ink/25" style={{ height: h }} />
          ))}
        </span>
      </Notice>
      <Notice
        delay={450}
        time="7:43 AM"
        icon={
          <span className="grid size-10 place-items-center rounded-full bg-ink text-white">
            <MessageSquareText className="size-5" aria-hidden="true" />
          </span>
        }
        title="Estimate texted to Maria Lopez"
        className="sm:mx-5"
      >
        Kitchen faucet replacement, <span className="font-semibold text-ink tabular-nums">$315.00</span>
      </Notice>
      <Notice
        delay={800}
        time="7:51 AM"
        icon={
          <span className="grid size-10 place-items-center rounded-full bg-[#1e8e4e] text-white">
            <Check className="size-5" strokeWidth={3} aria-hidden="true" />
          </span>
        }
        title="Maria signed. Deposit paid."
        className="ring-2 ring-[#1e8e4e]/25 sm:ml-10"
      >
        <span className="font-semibold text-[#1e8e4e] tabular-nums">$78.75</span> is on its way to your bank.
      </Notice>
    </ol>
  )
}

function Notice({
  delay,
  time,
  icon,
  title,
  className,
  children,
}: {
  delay: number
  time: string
  icon: React.ReactNode
  title: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <li
      className={cn(
        "rise-in flex gap-3 rounded-2xl bg-white/95 p-4 shadow-[0_1px_0_rgb(19_35_58/0.06),0_18px_40px_-24px_rgb(19_35_58/0.45)] ring-1 ring-ink/[0.07] backdrop-blur",
        className
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      <span className="shrink-0">{icon}</span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate text-[0.95rem] font-bold text-ink">{title}</p>
          <p className="shrink-0 text-xs text-[#5a6676] tabular-nums">{time}</p>
        </div>
        <div className="mt-0.5 text-sm text-[#5a6676]">{children}</div>
      </div>
    </li>
  )
}
