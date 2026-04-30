import type { McuTitle } from "@/types/mcu";

function startOfLocalDayFromISO(iso: string): Date {
  const parts = iso.trim().split("-").map((x) => Number(x));
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return new Date(NaN);
  }
  const [y, m, d] = parts;
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

/** Whether the user should be allowed to mark this title as watched (local clock). */
export function isTitleWatchableNow(
  title: McuTitle,
  now: Date = new Date(),
): boolean {
  if (title.releaseDateISO) {
    const start = startOfLocalDayFromISO(title.releaseDateISO);
    if (Number.isNaN(start.getTime())) return true;
    return now >= start;
  }
  return title.releaseYear <= now.getFullYear();
}

/** Short English hint for tooltips (e.g. `Releases December 18, 2026`). */
export function premiereTooltipFromISO(iso: string): string | undefined {
  const start = startOfLocalDayFromISO(iso);
  if (Number.isNaN(start.getTime())) return undefined;
  try {
    const s = new Intl.DateTimeFormat("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(start);
    return `Releases ${s}`;
  } catch {
    return `Releases ${iso}`;
  }
}
