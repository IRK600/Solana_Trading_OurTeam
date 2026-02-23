import { ArrowUpRight, ArrowDownRight, RefreshCw, Droplets, BarChart3 } from "lucide-react"

const params = [
  {
    icon: Droplets,
    label: "Quote Amount",
    value: "0.1 SOL",
    description: "Amount used per buy order",
  },
  {
    icon: ArrowUpRight,
    label: "Take Profit",
    value: "50%",
    description: "Sell when price rises by this percentage",
    color: "text-[var(--primary)]",
  },
  {
    icon: ArrowDownRight,
    label: "Stop Loss",
    value: "30%",
    description: "Sell when price drops by this percentage",
    color: "text-[var(--destructive)]",
  },
  {
    icon: RefreshCw,
    label: "Max Sell Retries",
    value: "5",
    description: "Number of retry attempts for sell transactions",
  },
  {
    icon: BarChart3,
    label: "Min Pool Size",
    value: "1 WSOL",
    description: "Minimum liquidity pool size to consider",
  },
]

export function TradingParams() {
  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
      <h2 className="mb-4 text-lg font-semibold text-[var(--card-foreground)]">
        Trading Parameters
      </h2>
      <div className="flex flex-col gap-3">
        {params.map((p) => (
          <div
            key={p.label}
            className="flex items-center justify-between rounded-lg bg-[var(--muted)] px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <p.icon className={`h-4 w-4 ${p.color ?? "text-[var(--muted-foreground)]"}`} />
              <div>
                <span className="text-sm font-medium text-[var(--card-foreground)]">
                  {p.label}
                </span>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {p.description}
                </p>
              </div>
            </div>
            <span className="font-mono text-sm font-semibold text-[var(--foreground)]">
              {p.value}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
