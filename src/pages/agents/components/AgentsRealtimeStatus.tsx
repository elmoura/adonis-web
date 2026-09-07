type Tone = "ok" | "warning" | "muted";

type Props = {
  label: string;
  tone: Tone;
};

export function AgentsRealtimeStatus({ label, tone }: Props) {
  const dot =
    tone === "ok"
      ? "bg-emerald-500"
      : tone === "warning"
        ? "bg-amber-500"
        : "bg-slate-400";

  return (
    <div
      className="inline-flex items-center gap-2 rounded-md border border-border bg-surfaceAlt px-3 py-1 text-xs text-text-secondary"
      role="status"
      aria-live="polite"
    >
      <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} aria-hidden />
      <span>{label}</span>
    </div>
  );
}
