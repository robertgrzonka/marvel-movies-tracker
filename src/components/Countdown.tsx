import { useEffect, useMemo, useState, type ReactNode } from "react";

const DOOMSDAY_RELEASE = new Date(2026, 11, 18, 0, 0, 0);

function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

export function Countdown(): ReactNode {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const parts = useMemo(() => {
    const diffMs = Math.max(0, DOOMSDAY_RELEASE.getTime() - now);
    const totalSec = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;
    const arrived = DOOMSDAY_RELEASE.getTime() <= now;
    return { arrived, days, hours, minutes, seconds };
  }, [now]);

  if (parts.arrived) {
    return (
      <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-center text-sm font-semibold tracking-wide text-amber-50">
        Release window reached — Avengers: Doomsday is here.
      </p>
    );
  }

  const cells = [
    { label: "Days", value: parts.days },
    { label: "Hours", value: pad(parts.hours) },
    { label: "Minutes", value: pad(parts.minutes) },
    { label: "Seconds", value: pad(parts.seconds) },
  ] as const;

  return (
    <div className="w-full rounded-2xl border border-[var(--color-dd-border)] bg-black/35 p-4 shadow-inner shadow-black/40 backdrop-blur-md sm:p-5">
      <p className="mb-4 text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
        Avengers: Doomsday — December 18, 2026
      </p>
      <div
        role="timer"
        aria-live="polite"
        aria-atomic="true"
        aria-label={`Time until Avengers Doomsday: ${parts.days} days, ${parts.hours} hours, ${parts.minutes} minutes, ${parts.seconds} seconds`}
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {cells.map((c) => (
          <div
            key={c.label}
            className="rounded-xl bg-[var(--color-dd-surface)]/90 px-3 py-3 text-center ring-1 ring-white/5 sm:py-4"
          >
            <span className="font-display block text-2xl tabular-nums font-bold tracking-tight text-white sm:text-3xl">
              {c.label === "Days" ? c.value : c.value}
            </span>
            <span className="mt-1 block text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              {c.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
