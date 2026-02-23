import {
  Activity,
  ArrowDownUp,
  CircleDollarSign,
  Cpu,
  FileCode2,
  Layers,
  ShieldCheck,
  Terminal,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { ConfigCard, ConfigRow } from "@/components/config-card";
import { TokenTable } from "@/components/token-table";
import { StepCard } from "@/components/step-card";
import { StatusBadge } from "@/components/status-badge";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Header */}
      <header className="border-b border-[var(--border)] bg-[var(--card)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--primary)]/15">
              <Cpu className="h-5 w-5 text-[var(--primary)]" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-[var(--card-foreground)]">
                Solana Trading Bot
              </h1>
              <p className="text-xs text-[var(--muted-foreground)]">
                Raydium V4 Liquidity Sniper
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status="ready" label="Configured" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-6 py-8">
        {/* Stat Cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<CircleDollarSign className="h-4 w-4" />}
            label="Quote Amount"
            value="0.1 SOL"
            accent
          />
          <StatCard
            icon={<TrendingUp className="h-4 w-4" />}
            label="Take Profit"
            value="50%"
          />
          <StatCard
            icon={<TrendingDown className="h-4 w-4" />}
            label="Stop Loss"
            value="30%"
          />
          <StatCard
            icon={<ArrowDownUp className="h-4 w-4" />}
            label="Auto Sell"
            value="Enabled"
          />
        </div>

        {/* Config Grid */}
        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Trading Parameters */}
          <ConfigCard
            title="Trading Parameters"
            icon={<Activity className="h-4 w-4" />}
          >
            <ConfigRow label="Quote Token" value="WSOL" />
            <ConfigRow label="Quote Amount" value="0.1 SOL" mono />
            <ConfigRow label="Take Profit" value="50%" mono />
            <ConfigRow label="Stop Loss" value="30%" mono />
            <ConfigRow label="Min Pool Size" value="1 SOL" mono />
            <ConfigRow label="Max Sell Retries" value="5" mono />
            <ConfigRow label="Slippage" value="1%" mono />
            <ConfigRow label="Mint List Refresh" value="20s" mono />
          </ConfigCard>

          {/* Network Configuration */}
          <ConfigCard
            title="Network Configuration"
            icon={<Layers className="h-4 w-4" />}
          >
            <ConfigRow label="Network" value="Mainnet" />
            <ConfigRow label="DEX" value="Raydium V4" />
            <ConfigRow label="Orderbook" value="OpenBook" />
            <ConfigRow label="Transaction Version" value="V0 (Versioned)" />
            <ConfigRow label="Commitment" value="From .env" />
            <ConfigRow label="RPC Endpoint" value="From .env" />
            <ConfigRow label="WebSocket" value="From .env" />
          </ConfigCard>

          {/* Security */}
          <ConfigCard
            title="Security"
            icon={<ShieldCheck className="h-4 w-4" />}
          >
            <ConfigRow label="Private Key" value="From .env (bs58)" />
            <ConfigRow label="Wallet File" value="wallets.txt" />
            <ConfigRow label="Mint List" value="mint-list.txt" />
            <ConfigRow label="Env File" value=".env.mainnet" />
          </ConfigCard>

          {/* Bot Scripts */}
          <ConfigCard
            title="Bot Scripts"
            icon={<FileCode2 className="h-4 w-4" />}
          >
            <ConfigRow label="Main Entry" value="src/swap-cron.js" />
            <ConfigRow label="Config" value="config.js" />
            <ConfigRow label="Utilities" value="src/util.js" />
            <ConfigRow label="Run Command" value="npm run deploy-cron" mono />
          </ConfigCard>
        </div>

        {/* Tokens */}
        <div className="mb-8">
          <ConfigCard
            title="Configured Tokens"
            icon={<Wallet className="h-4 w-4" />}
          >
            <TokenTable />
          </ConfigCard>
        </div>

        {/* Setup Instructions */}
        <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="mb-5 flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--muted)] text-[var(--muted-foreground)]">
              <Terminal className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-semibold text-[var(--card-foreground)]">
              Setup Instructions
            </h2>
          </div>
          <div className="flex flex-col gap-5">
            <StepCard
              number={1}
              title="Install Dependencies"
              description="Run npm install to install all required Node.js modules."
              code="npm install"
            />
            <StepCard
              number={2}
              title="Configure Mint List"
              description="Add token mint addresses you want to snipe to the mint-list.txt file, one address per line."
            />
            <StepCard
              number={3}
              title="Add Wallet Keys"
              description="Place your Solana private keys (base58 encoded) in the wallets.txt file, one per line."
            />
            <StepCard
              number={4}
              title="Set Up Environment"
              description="Create a .env.mainnet file with RPC_ENDPOINT, RPC_WEBSOCKET_ENDPOINT, COMMITMENT_LEVEL, and PRIVATE_KEY."
            />
            <StepCard
              number={5}
              title="Run the Bot"
              description="Start the liquidity sniper bot to listen for new Raydium pools."
              code="npm run deploy-cron"
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] py-6 text-center text-xs text-[var(--muted-foreground)]">
        {"Solana Trading Bot \u00b7 Raydium V4 \u00b7 OpenBook"}
      </footer>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  accent = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-4">
      <div className="mb-2 flex items-center gap-2 text-[var(--muted-foreground)]">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <p
        className={`text-xl font-semibold ${accent ? "text-[var(--primary)]" : "text-[var(--card-foreground)]"}`}
      >
        {value}
      </p>
    </div>
  );
}
