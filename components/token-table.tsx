const TOKENS = [
  {
    symbol: "SOL",
    name: "USDC (Currency)",
    decimals: 9,
    address: "Native",
  },
  {
    symbol: "WSOL",
    name: "Wrapped SOL",
    decimals: 9,
    address: "So11111111111111111111111111111111111111112",
  },
  {
    symbol: "KSPR",
    name: "KSPR",
    decimals: 6,
    address: "4KQ2vqoAMwvo9qDtpxLdcURBuDkW1DVxcHgoxpEJNGDV",
  },
  {
    symbol: "PLLE",
    name: "PLLE",
    decimals: 6,
    address: "BHEJ7icZwFFDkDssoeULp288DNHkPAJwf4PZCMmRMkRk",
  },
];

export function TokenTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--border)] text-xs text-[var(--muted-foreground)]">
            <th className="pb-2.5 pr-4 font-medium">Symbol</th>
            <th className="pb-2.5 pr-4 font-medium">Name</th>
            <th className="pb-2.5 pr-4 font-medium">Decimals</th>
            <th className="pb-2.5 font-medium">Address</th>
          </tr>
        </thead>
        <tbody>
          {TOKENS.map((token) => (
            <tr
              key={token.symbol}
              className="border-b border-[var(--border)] last:border-0"
            >
              <td className="py-2.5 pr-4">
                <span className="inline-flex items-center gap-2 font-medium text-[var(--card-foreground)]">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)]/15 text-xs font-bold text-[var(--accent)]">
                    {token.symbol.charAt(0)}
                  </span>
                  {token.symbol}
                </span>
              </td>
              <td className="py-2.5 pr-4 text-[var(--muted-foreground)]">
                {token.name}
              </td>
              <td className="py-2.5 pr-4 font-mono text-[var(--card-foreground)]">
                {token.decimals}
              </td>
              <td className="py-2.5 font-mono text-xs text-[var(--muted-foreground)]">
                {token.address.length > 20
                  ? `${token.address.slice(0, 8)}...${token.address.slice(-8)}`
                  : token.address}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
