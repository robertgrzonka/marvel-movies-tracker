/** Kind of MCU title for filtering and badges. */
export type McuType = "movie" | "series" | "special";

/** Curator importance — badges and “importance” filter (editorial tier). */
export type McuImportance = "essential" | "recommended" | "optional";

/** Curator judgement of how tightly a title relates to the Doomsday storyline. Not from MCU API. */
export type DoomsdayRelevance = "pillar" | "high" | "supporting" | "low";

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

/** Canonical rows used by the app — manual curation owns path + editorial fields; API may hydrate metadata only elsewhere. */
export interface McuTitle {
  readonly id: string;
  readonly title: string;
  readonly releaseYear: number;
  /**
   * When set, “Mark watched” stays disabled until this calendar day (local timezone).
   * Use for titles whose `releaseYear` is already current but the premiere is still upcoming.
   */
  readonly releaseDateISO?: string;
  readonly type: McuType;
  /** MCU saga phase number (approximate for Disney+ originals). */
  readonly phase: number;
  /** Saga label for storytelling context (Infinity vs Multiverse, etc.). */
  readonly saga?: string;
  readonly runtimeMinutes?: number;
  /** For series entries — episodic count where known. */
  readonly numberOfEpisodes?: number;
  readonly posterUrl?: string;
  readonly disneyPlusUrl?: string;
  /** Official promo / trailer URL (often YouTube or Marvel embed). */
  readonly trailerUrl?: string;
  /** IMDb identifier including `tt` prefix (e.g. tt0848228). */
  readonly imdbId?: string;
  readonly importance: McuImportance;
  /**
   * Curator rationale for Essential tier titles — shown in detail drawer only
   * (avoid clutter on the compact card grid).
   */
  readonly whyEssential?: string;
  readonly tags: readonly McuTag[];
  /** Lower = earlier in calendar release order (for sorting “release”). */
  readonly releaseOrderIndex: number;
  /**
   * MCU timeline chronology ordinal for fans who sort by viewing order —
   * optional editorial field; unrelated to theatrical `releaseOrderIndex`.
   */
  readonly chronologyOrder?: number;
  /**
   * Manual curated spine order toward Avengers: Doomsday.
   * `null` = not part of the recommended Road to Doomsday path filter.
   */
  readonly recommendedOrder: number | null;
  readonly notes?: string;
  readonly doomsdayRelevance: DoomsdayRelevance;
  /**
   * Titles flagged here drive “essential spine” KPIs and “mark essentials unwatched”.
   * Not derived from MCU API — can diverge from `importance` when you want narrower metrics.
   */
  readonly isEssentialForDoomsday: boolean;
  /** Optional mapping for enrichment / scripts — MCU API `/movies/:id`. */
  readonly mcuApiMovieId?: number;
  readonly mcuApiTvShowId?: number;
}

/** Per-title user state persisted to localStorage. */
export interface TitleProgress {
  watched: boolean;
  rewatch: boolean;
  favorite: boolean;
}

export type ProgressMap = Record<string, TitleProgress>;

export type StatusFilter = "all" | "watched" | "unwatched";

export type TypeFilter = "all" | "movie" | "series" | "special";

export type SortMode = "release" | "recommended" | "phase";

export const STORAGE_KEY = "road-to-doomsday-progress-v1";

export interface ExportedProgress {
  version: 1;
  savedAt: string;
  progress: ProgressMap;
}

/** Optional metadata merged onto catalog rows — never dictates curated editorial fields at runtime build. */
export interface McuTitleEnrichment {
  runtimeMinutes?: number;
  posterUrl?: string;
  phase?: number;
  overviewSnippet?: string;
}
