import { Countdown } from "@/components/Countdown";
import { ProgressSummary } from "@/components/ProgressSummary";
import type { WatchStats } from "@/utils/progress";
import type { ReactNode } from "react";

export function Hero({ stats }: { stats: WatchStats }): ReactNode {
  return (
    <header className="relative overflow-hidden rounded-3xl border border-[var(--color-dd-border)] bg-gradient-to-br from-[var(--color-dd-elevated)]/95 via-zinc-950/90 to-black/90 p-6 shadow-2xl shadow-black/50 ring-1 ring-white/5 sm:p-10">
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,oklch(0.55_0.22_25/0.22),transparent_65%)] blur-2xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-[radial-gradient(circle,oklch(0.45_0.15_292/0.18),transparent_60%)] blur-3xl"
        aria-hidden
      />

      <div className="relative">
        <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[var(--color-dd-accent)]">
          MCU watch path
        </p>
        <h1 className="font-display mt-3 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
          Road to Doomsday
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
          A focused tracker for your Multiverse Saga watchlist — mark what you
          have seen, favor what matters, and stay on course toward{" "}
          <span className="text-zinc-200">Avengers: Doomsday</span>. This is a
          curated path, not a full encyclopedia.
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-2 lg:items-start">
          <Countdown />
          <div className="lg:pt-1">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Your summary
            </p>
            <div className="rounded-2xl border border-[var(--color-dd-border)] bg-black/30 p-4">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm text-zinc-400">Completion</p>
                  <p className="font-display text-4xl font-bold text-white">
                    {stats.completionPercent}%
                  </p>
                </div>
                <div className="text-right text-sm text-zinc-400">
                  <p>
                    <span className="font-semibold text-zinc-200">
                      {stats.watchedCount}
                    </span>{" "}
                    watched
                  </p>
                  <p>
                    <span className="font-semibold text-zinc-200">
                      {stats.remainingCount}
                    </span>{" "}
                    to go
                  </p>
                </div>
              </div>
              <div
                className="mt-4 h-2.5 overflow-hidden rounded-full bg-zinc-800"
                role="progressbar"
                aria-valuenow={Math.round(stats.completionPercent)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Overall watch progress"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--color-dd-crimson)] via-[var(--color-dd-accent)] to-amber-200 transition-[width] duration-500 ease-out"
                  style={{ width: `${stats.completionPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <ProgressSummary stats={stats} />
      </div>
    </header>
  );
}
