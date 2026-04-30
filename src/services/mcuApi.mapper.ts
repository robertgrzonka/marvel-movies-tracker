import type { McuTitle, McuTitleEnrichment } from "@/types/mcu";
import type { McuApiMovieJson, McuApiTvShowJson } from "./mcuApi.types";

export interface McuApiMappedRecord {
  source: "movie" | "tvshow";
  sourceId: number;
  canonicalTitleKey: string;
  releaseYear: number;
  posterUrl?: string;
  runtimeMinutes?: number;
  phase?: number;
  overviewSnippet?: string;
}

function normalizeTitleKey(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s:]/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Parse calendar year from API date string when possible. */
function yearFromDateStr(s: string | undefined): number | undefined {
  if (!s) return undefined;
  const y = Number(s.slice(0, 4));
  return Number.isFinite(y) && y >= 1900 ? y : undefined;
}

export function mapMovieToRecord(movie: McuApiMovieJson): McuApiMappedRecord {
  const year = yearFromDateStr(movie.release_date) ?? new Date().getFullYear();
  return {
    source: "movie",
    sourceId: movie.id,
    canonicalTitleKey: normalizeTitleKey(movie.title),
    releaseYear: year,
    posterUrl: typeof movie.cover_url === "string" ? movie.cover_url : undefined,
    runtimeMinutes:
      typeof movie.duration === "number" && Number.isFinite(movie.duration)
        ? movie.duration
        : undefined,
    phase: typeof movie.phase === "number" ? movie.phase : undefined,
    overviewSnippet:
      typeof movie.overview === "string"
        ? movie.overview.slice(0, 220)
        : undefined,
  };
}

export function mapTvShowToRecord(show: McuApiTvShowJson): McuApiMappedRecord {
  const year =
    yearFromDateStr(show.release_date ?? show.last_aired_date)
    ?? yearFromDateStr(show.last_aired_date)
    ?? new Date().getFullYear();
  return {
    source: "tvshow",
    sourceId: show.id,
    canonicalTitleKey: normalizeTitleKey(show.title),
    releaseYear: year,
    posterUrl: typeof show.cover_url === "string" ? show.cover_url : undefined,
    overviewSnippet:
      typeof show.overview === "string"
        ? show.overview.slice(0, 220)
        : undefined,
    phase: typeof show.phase === "number" ? show.phase : undefined,
  };
}

/**
 * Builds enrichment keyed by curated catalog ids via explicit MCU API ids first,
 * then conservative title/year disambiguation.
 */
export function buildCatalogEnrichmentMap(params: {
  catalog: readonly McuTitle[];
  movies: readonly McuApiMovieJson[];
  tvShows: readonly McuApiTvShowJson[];
}): Record<string, McuTitleEnrichment> {
  const { catalog, movies, tvShows } = params;
  const mappedMovies = movies.map(mapMovieToRecord);
  const mappedShows = tvShows.map(mapTvShowToRecord);

  const byMovieApiId = new Map<number, McuApiMappedRecord>();
  for (const r of mappedMovies) byMovieApiId.set(r.sourceId, r);

  const byTvApiId = new Map<number, McuApiMappedRecord>();
  for (const r of mappedShows) byTvApiId.set(r.sourceId, r);

  const byTitleBucket = new Map<string, McuApiMappedRecord[]>();
  const pushBucket = (
    titleKey: string,
    rec: McuApiMappedRecord,
  ): void => {
    const list = byTitleBucket.get(titleKey);
    if (list) list.push(rec);
    else byTitleBucket.set(titleKey, [rec]);
  };
  for (const r of mappedMovies) pushBucket(r.canonicalTitleKey, r);
  for (const r of mappedShows) pushBucket(r.canonicalTitleKey, r);

  const out: Record<string, McuTitleEnrichment> = {};

  const pickCandidate = (
    bucket: readonly McuApiMappedRecord[],
    year: number,
  ): McuApiMappedRecord | undefined => {
    if (bucket.length === 0) return undefined;
    if (bucket.length === 1) return bucket[0];
    const nearYear = bucket.filter((r) => Math.abs(r.releaseYear - year) <= 1);
    if (nearYear.length === 1) return nearYear[0];
    const exact = bucket.filter((r) => r.releaseYear === year);
    if (exact.length === 1) return exact[0];
    return undefined;
  };

  for (const t of catalog) {
    let cand: McuApiMappedRecord | undefined;

    if (t.mcuApiMovieId !== undefined) {
      cand = byMovieApiId.get(t.mcuApiMovieId);
    }
    if (!cand && t.mcuApiTvShowId !== undefined) {
      cand = byTvApiId.get(t.mcuApiTvShowId);
    }

    if (!cand) {
      const key = normalizeTitleKey(t.title);
      const bucket =
        key.length > 0
          ? (byTitleBucket.get(key) ?? [])
          : ([] as McuApiMappedRecord[]);

      cand = pickCandidate(bucket, t.releaseYear);
      if (
        cand === undefined &&
        key.length >= 8 &&
        (t.type === "series" || t.type === "special")
      ) {
        for (const [k, bundle] of byTitleBucket.entries()) {
          if (k.startsWith(key) || key.startsWith(k)) {
            cand = pickCandidate(bundle, t.releaseYear);
            if (cand) break;
          }
        }
      }
    }

    if (!cand) continue;

    const enrichment: McuTitleEnrichment = {};

    if (
      t.runtimeMinutes === undefined &&
      cand.runtimeMinutes !== undefined
    ) {
      enrichment.runtimeMinutes = cand.runtimeMinutes;
    }

    if (typeof cand.posterUrl === "string" && cand.posterUrl.length > 0) {
      enrichment.posterUrl = cand.posterUrl;
    }

    if (typeof cand.phase === "number") enrichment.phase = cand.phase;

    if (typeof cand.overviewSnippet === "string") {
      enrichment.overviewSnippet = cand.overviewSnippet;
    }

    if (Object.keys(enrichment).length > 0) out[t.id] = enrichment;
  }

  return out;
}
