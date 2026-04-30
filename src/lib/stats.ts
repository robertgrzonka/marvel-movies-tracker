import type { McuTitle, ProgressMap, SortMode, TitleProgress } from "@/types/mcu";

const DEFAULT_PROGRESS: TitleProgress = {
  watched: false,
  rewatch: false,
  favorite: false,
};

export interface WatchStats {
  totalTitles: number;
  watchedCount: number;
  remainingCount: number;
  completionPercent: number;
  essentialTotal: number;
  essentialWatched: number;
  essentialRemaining: number;
  estimatedMinutesTotal: number;
  estimatedMinutesWatched: number;
  estimatedMinutesRemaining: number;
}

export function getProgressOrDefault(
  map: ProgressMap,
  id: string,
): TitleProgress {
  return map[id] ?? DEFAULT_PROGRESS;
}

export function computeStats(
  titles: readonly McuTitle[],
  progress: ProgressMap,
): WatchStats {
  let watchedCount = 0;
  let essentialTotal = 0;
  let essentialWatched = 0;
  let estimatedMinutesTotal = 0;
  let estimatedMinutesWatched = 0;

  for (const t of titles) {
    const p = getProgressOrDefault(progress, t.id);
    const runtime = t.runtimeMinutes ?? 0;
    estimatedMinutesTotal += runtime;
    if (p.watched) {
      watchedCount++;
      estimatedMinutesWatched += runtime;
    }
    if (t.importance === "essential") {
      essentialTotal++;
      if (p.watched) essentialWatched++;
    }
  }

  const totalTitles = titles.length;
  const remainingCount = Math.max(0, totalTitles - watchedCount);
  const completionPercent =
    totalTitles === 0 ? 0 : Math.round((watchedCount / totalTitles) * 1000) / 10;

  const essentialRemaining = Math.max(0, essentialTotal - essentialWatched);
  const estimatedMinutesRemaining =
    estimatedMinutesTotal - estimatedMinutesWatched;

  return {
    totalTitles,
    watchedCount,
    remainingCount,
    completionPercent,
    essentialTotal,
    essentialWatched,
    essentialRemaining,
    estimatedMinutesTotal,
    estimatedMinutesWatched,
    estimatedMinutesRemaining,
  };
}

/** Format approximate watch time as “12h 30m” or “—” when unknown totals are zero. */
export function formatApproxMinutes(totalMinutes: number): string {
  if (totalMinutes <= 0) return "—";
  const h = Math.floor(totalMinutes / 60);
  const m = Math.round(totalMinutes % 60);
  if (h === 0) return `${m}m`;
  return `${h}h${m ? ` ${m}m` : ""}`;
}

export function sortTitles(list: readonly McuTitle[], mode: SortMode): McuTitle[] {
  const out = [...list];
  switch (mode) {
    case "phase":
      out.sort((a, b) => {
        const ph = a.phase - b.phase;
        return ph !== 0 ? ph : a.releaseOrderIndex - b.releaseOrderIndex;
      });
      break;
    case "recommended":
      out.sort((a, b) => {
        const ao =
          a.recommendedPathOrder === null ? Infinity : a.recommendedPathOrder;
        const bo =
          b.recommendedPathOrder === null ? Infinity : b.recommendedPathOrder;
        const ro = ao - bo;
        return ro !== 0 ? ro : a.releaseOrderIndex - b.releaseOrderIndex;
      });
      break;
    case "release":
    default:
      out.sort((a, b) => a.releaseOrderIndex - b.releaseOrderIndex);
  }
  return out;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Validate imported JSON shape from backups / clipboard. */
export function parseExportedProgress(raw: unknown): {
  ok: true;
  progress: ProgressMap;
} | { ok: false; reason: string } {
  if (!isRecord(raw)) {
    return { ok: false, reason: "Invalid file: empty or missing object." };
  }
  if (raw.version !== 1) {
    return { ok: false, reason: "Unsupported backup version." };
  }
  const body = raw.progress;
  if (!isRecord(body)) {
    return { ok: false, reason: "Backup missing progress object." };
  }
  const progress: ProgressMap = {};
  for (const [key, entry] of Object.entries(body)) {
    if (!isRecord(entry)) continue;
    const watched =
      typeof entry.watched === "boolean" ? entry.watched : false;
    const rewatch =
      typeof entry.rewatch === "boolean" ? entry.rewatch : false;
    const favorite =
      typeof entry.favorite === "boolean" ? entry.favorite : false;
    progress[key] = { watched, rewatch, favorite };
  }
  return { ok: true, progress };
}
