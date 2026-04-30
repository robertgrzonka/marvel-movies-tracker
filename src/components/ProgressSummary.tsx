import { formatApproxMinutes, type WatchStats } from "@/utils/progress";
import type { ReactNode } from "react";

export function ProgressSummary({ stats }: { stats: WatchStats }): ReactNode {
  const watched = stats.watchedCount;
  const total = stats.totalTitles;
  const pct = stats.completionPercent;

  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Path progress"
        value={`${pct}%`}
        hint={`${watched} of ${total} titles marked watched`}
      />
      <StatCard
        label="Remaining"
        value={String(stats.remainingCount)}
        hint="Titles left in this list"
      />
      <StatCard
        label="Doomsday spine"
        value={`${stats.essentialWatched}/${stats.essentialTotal}`}
        hint="Titles flagged isEssentialForDoomsday in data"
      />
      <StatCard
        label="Approx. time left"
        value={formatApproxMinutes(stats.estimatedMinutesRemaining)}
        hint="Based on listed runtimes (rough)"
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}): ReactNode {
  return (
    <div className="rounded-2xl border border-[var(--color-dd-border)] bg-[var(--color-dd-surface)]/80 p-4 shadow-lg shadow-black/30 ring-1 ring-white/5 backdrop-blur-sm">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        {label}
      </p>
      <p className="font-display mt-1 text-2xl font-bold text-white">{value}</p>
      <p className="mt-2 text-xs leading-relaxed text-zinc-400">{hint}</p>
    </div>
  );
}
