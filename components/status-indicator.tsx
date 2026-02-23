import { Radio, ShieldCheck, Zap } from "lucide-react"

const features = [
  {
    icon: Radio,
    label: "Pool Listener",
    description: "Monitors Raydium V4 for newly opened liquidity pools in real-time",
  },
  {
    icon: Zap,
    label: "Auto Swap",
    description: "Executes versioned transactions with configurable slippage",
  },
  {
    icon: ShieldCheck,
    label: "Risk Management",
    description: "Take-profit and stop-loss guards with automatic sell retries",
  },
]

export function StatusIndicator() {
  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
      <h2 className="mb-4 text-lg font-semibold text-[var(--card-foreground)]">
        Bot Capabilities
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {features.map((f) => (
          <div
            key={f.label}
            className="flex flex-col gap-2 rounded-lg bg-[var(--muted)] p-4"
          >
            <div className="flex items-center gap-2 text-[var(--primary)]">
              <f.icon className="h-4 w-4" />
              <span className="text-sm font-medium">{f.label}</span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
              {f.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
