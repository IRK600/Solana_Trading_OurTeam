import { Coins } from "lucide-react"

const tokens = [
  {
    symbol: "WSOL",
    name: "Wrapped SOL",
    mint: "So11111111111111111111111111111111111111112",
    decimals: 9,
  },
  {
    symbol: "KSPR",
    name: "KSPR Token",
    mint: "4KQ2vqoAMwvo9qDtpxLdcURBuDkW1DVxcHgoxpEJNGDV",
    decimals: 6,
  },
  {
    symbol: "PLLE",
    name: "PLLE Token",
    mint: "BHEJ7icZwFFDkDssoeULp288DNHkPAJwf4PZCMmRMkRk",
    decimals: 6,
  },
]

export function TokenList() {
  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
      <div className="mb-4 flex items-center gap-2">
        <Coins className="h-5 w-5 text-[var(--primary)]" />
        <h2 className="text-lg font-semibold text-[var(--card-foreground)]">
          Configured Tokens
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wider text-[var(--muted-foreground)]">
              <th className="pb-3 pr-4">Symbol</th>
              <th className="pb-3 pr-4">Name</th>
              <th className="pb-3 pr-4">Decimals</th>
              <th className="pb-3">Mint Address</th>
            </tr>
          </thead>
          <tbody>
            {tokens.map((t) => (
              <tr
                key={t.symbol}
                className="border-b border-[var(--border)] last:border-0"
              >
                <td className="py-3 pr-4 font-mono font-semibold text-[var(--primary)]">
                  {t.symbol}
                </td>
                <td className="py-3 pr-4 text-[var(--card-foreground)]">
                  {t.name}
                </td>
                <td className="py-3 pr-4 font-mono text-[var(--muted-foreground)]">
                  {t.decimals}
                </td>
                <td className="py-3 font-mono text-xs text-[var(--muted-foreground)]">
                  <span className="inline-block max-w-[200px] truncate lg:max-w-[300px]">
                    {t.mint}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
