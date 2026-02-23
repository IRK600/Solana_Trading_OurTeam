import type { ReactNode } from "react";

export function ConfigCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-5">
      <div className="mb-4 flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--muted)] text-[var(--muted-foreground)]">
          {icon}
        </div>
        <h2 className="text-sm font-semibold text-[var(--card-foreground)]">
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}

export function ConfigRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between border-b border-[var(--border)] py-2.5 last:border-0">
      <span className="text-sm text-[var(--muted-foreground)]">{label}</span>
      <span
        className={`text-sm text-[var(--card-foreground)] ${mono ? "font-mono" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}
