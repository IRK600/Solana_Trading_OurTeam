export function StepCard({
  number,
  title,
  description,
  code,
}: {
  number: number;
  title: string;
  description: string;
  code?: string;
}) {
  return (
    <div className="flex gap-4">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--primary)]/15 text-xs font-bold text-[var(--primary)]">
        {number}
      </div>
      <div className="flex-1">
        <h3 className="text-sm font-medium text-[var(--card-foreground)]">
          {title}
        </h3>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          {description}
        </p>
        {code && (
          <pre className="mt-2 overflow-x-auto rounded-md bg-[var(--background)] px-3 py-2 font-mono text-xs text-[var(--primary)]">
            {code}
          </pre>
        )}
      </div>
    </div>
  );
}
