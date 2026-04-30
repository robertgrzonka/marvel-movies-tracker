import type {
  ImportanceFilter,
  McuTitle,
  ProgressMap,
  SortMode,
  StatusFilter,
  TypeFilter,
} from "@/types/mcu";
import { getProgressOrDefault } from "@/lib/stats";

export interface FilterState {
  searchQuery: string;
  status: StatusFilter;
  type: TypeFilter;
  importance: ImportanceFilter;
  /** Only titles tagged `multiverse`. */
  multiverseOnly: boolean;
  /** Only titles on the curated recommended path. */
  recommendedPathOnly: boolean;
  sort: SortMode;
}

function normalize(s: string): string {
  return s.trim().toLowerCase();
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

    if (f.importance !== "all" && t.importance !== f.importance) return false;

    if (f.multiverseOnly && !t.tags.includes("multiverse")) return false;

    if (f.recommendedPathOnly && t.recommendedPathOrder === null) {
      return false;
    }

    return true;
  });
}
