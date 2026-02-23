export function StatusBadge({
  status,
  label,
}: {
  status: "ready" | "warning" | "error";
  label: string;
}) {
  const colors = {
    ready:
      "bg-[var(--primary)]/15 text-[var(--primary)] border-[var(--primary)]/30",
    warning: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    error:
      "bg-[var(--destructive)]/15 text-[var(--destructive)] border-[var(--destructive)]/30",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${colors[status]}`}
    >
      <span className="relative flex h-1.5 w-1.5">
        <span
          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
            status === "ready"
              ? "bg-[var(--primary)]"
              : status === "warning"
                ? "bg-amber-400"
                : "bg-[var(--destructive)]"
          }`}
        />
        <span
          className={`relative inline-flex h-1.5 w-1.5 rounded-full ${
            status === "ready"
              ? "bg-[var(--primary)]"
              : status === "warning"
                ? "bg-amber-400"
                : "bg-[var(--destructive)]"
          }`}
        />
      </span>
      {label}
    </span>
  );
}
