import type {
  McuImportance,
  McuTitle,
  ProgressMap,
  SortMode,
  StatusFilter,
  TypeFilter,
} from "@/types/mcu";
import { getProgressOrDefault } from "@/utils/progress";

export interface FilterState {
  searchQuery: string;
  status: StatusFilter;
  type: TypeFilter;
  /** Empty OR all keys selected = treat as „all tiers”; otherwise inclusion filter. */
  importanceTiers: readonly McuImportance[];
  /** Progress: only titles marked for rewatch (implies watched in app logic). */
  rewatchQueueOnly: boolean;
  /** Progress: only starred / favorite titles. */
  favoritesOnly: boolean;
  multiverseOnly: boolean;
  recommendedPathOnly: boolean;
  sort: SortMode;
}

function normalize(s: string): string {
  return s.trim().toLowerCase();
}

/** All keys present (or empty selection) = treat as no tier filter. */
function isFullTierSelection(selection: readonly McuImportance[]): boolean {
  const s = new Set(selection);
  if (s.size === 0) return true;
  const all: McuImportance[] = ["essential", "recommended", "optional"];
  return all.every((k) => s.has(k));
}

export function applyFilters(
  titles: readonly McuTitle[],
  progress: ProgressMap,
  f: FilterState,
): McuTitle[] {
  const q = normalize(f.searchQuery);

  return titles.filter((t) => {
    if (q && !normalize(t.title).includes(q)) return false;

    if (f.status !== "all") {
      const watched = getProgressOrDefault(progress, t.id).watched;
      if (f.status === "watched" && !watched) return false;
      if (f.status === "unwatched" && watched) return false;
    }

    if (f.type !== "all" && t.type !== f.type) return false;

    if (
      !isFullTierSelection(f.importanceTiers) &&
      !f.importanceTiers.includes(t.importance)
    ) {
      return false;
    }

    if (f.multiverseOnly && !t.tags.includes("multiverse")) return false;

    if (f.recommendedPathOnly && t.recommendedOrder === null) {
      return false;
    }

    const p = getProgressOrDefault(progress, t.id);
    if (f.rewatchQueueOnly && !p.rewatch) return false;
    if (f.favoritesOnly && !p.favorite) return false;

    return true;
  });
}
