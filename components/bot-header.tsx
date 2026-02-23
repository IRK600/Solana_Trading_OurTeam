import { Activity } from "lucide-react"

export function BotHeader() {
  return (
    <header className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)]">
          <Activity className="h-5 w-5" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
          Solana Trading Bot
        </h1>
      </div>
      <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
        Raydium V4 liquidity pool sniper &mdash; monitors new pools and
        automatically executes buy/sell orders with configurable take-profit and
        stop-loss thresholds.
      </p>
    </header>
  )
}
