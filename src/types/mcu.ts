/** Kind of MCU title for filtering and badges. */
export type McuType = "movie" | "series" | "special";

/** Curator importance — drives “essential only” filters and summaries. */
export type McuImportance = "essential" | "recommended" | "optional";

/**
 * Loose tag vocabulary for thematic filters.
 * Extend freely in data; filtering is substring/normalized match on strings.
 */
export type McuTag =
  | "multiverse"
  | "avengers"
  | "fantastic-four"
  | "x-men"
  | "doctor-doom"
  | "kang"
  | "loki"
  | "scarlet-witch"
  | "thunderbolts"
  | "spider-man"
  | "guardians"
  | "secret-wars-setup"
  | (string & {});

/** Static catalog row — immutable app data. */
export interface McuTitle {
  readonly id: string;
  readonly title: string;
  readonly releaseYear: number;
  readonly type: McuType;
  /** MCU saga phase number (approximate for shows). */
  readonly phase: number;
  readonly runtimeMinutes?: number;
  readonly posterUrl?: string;
  readonly disneyPlusUrl?: string;
  readonly importance: McuImportance;
  readonly tags: readonly McuTag[];
  /** Lower = earlier in calendar release order (for sorting). */
  readonly releaseOrderIndex: number;
  /**
   * Position on the curated “Road to Doomsday” list.
   * `null` = not part of the recommended path (still listed in full catalog).
   */
  readonly recommendedPathOrder: number | null;
}

/** Per-title user state persisted to localStorage. */
export interface TitleProgress {
  watched: boolean;
  /** User plans a rewatch — optional, does not unmark watched. */
  rewatch: boolean;
  favorite: boolean;
}

export type ProgressMap = Record<string, TitleProgress>;

export type StatusFilter = "all" | "watched" | "unwatched";

export type TypeFilter = "all" | "movie" | "series" | "special";

export type ImportanceFilter = "all" | "essential" | "recommended" | "optional";

export type SortMode = "release" | "recommended" | "phase";

export const STORAGE_KEY = "road-to-doomsday-progress-v1";

export interface ExportedProgress {
  version: 1;
  savedAt: string;
  progress: ProgressMap;
}
