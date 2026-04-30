import { formatApproxMinutes, type WatchStats } from "@/utils/progress";
import type { ReactNode } from "react";

/** Compact stats strip referencing the full curated catalog (not only visible filters). */
export function StatsSection({ stats }: { stats: WatchStats }): ReactNode {
  return (
    <section
      aria-labelledby="stats-heading"
      className="rounded-2xl border border-[var(--color-dd-border)] bg-black/30 p-5 sm:p-6"
    >
      <h2
        id="stats-heading"
        className="font-display text-lg font-bold text-white sm:text-xl"
      >
        Progress intelligence
      </h2>
      <p className="mt-1 text-sm text-zinc-500">
        Numbers below reflect the entire saved list in this app, independent of
        active filters.
      </p>
      <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatItem label="Watched" value={String(stats.watchedCount)} />
        <StatItem label="Remaining" value={String(stats.remainingCount)} />
        <StatItem
          label="Completion"
          value={`${stats.completionPercent}%`}
        />
        <StatItem
          label="Doomsday spine"
          value={`${stats.essentialWatched}/${stats.essentialTotal}`}
        />
        <StatItem
          label="Time remaining (est.)"
          value={formatApproxMinutes(stats.estimatedMinutesRemaining)}
        />
      </dl>
    </section>
  );
}

function StatItem({ label, value }: { label: string; value: string }): ReactNode {
  return (
    <div className="rounded-xl border border-zinc-700/40 bg-[var(--color-dd-surface)]/60 px-4 py-3">
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        {label}
      </dt>
      <dd className="font-display mt-1 text-xl font-bold text-white">{value}</dd>
    </div>
  );
}
