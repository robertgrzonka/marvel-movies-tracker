import { MCU_TITLES } from "@/data/mcuTitles";
import { buildCatalogEnrichmentMap } from "@/services/mcuApi.mapper";
import { fetchMcuMovies, fetchMcuTvShows } from "@/services/mcuApi";
import type { McuTitleEnrichment } from "@/types/mcu";
import { useEffect, useState } from "react";

/** Optional MCUAPI hydration — fires once post-mount; catalog stays authoritative if networking fails entirely. */
export function useMcuCatalogEnrichment(): Record<
  string,
  McuTitleEnrichment
> {
  const [byId, setById] = useState<Record<string, McuTitleEnrichment>>({});

  useEffect(() => {
    let cancelled = false;
    const ctl = new AbortController();

    void (async (): Promise<void> => {
      const [mRes, tvRes] = await Promise.all([
        fetchMcuMovies(undefined, ctl.signal),
        fetchMcuTvShows(undefined, ctl.signal),
      ]);
      if (cancelled) return;

      const movies = mRes.ok ? mRes.movies : [];
      const tvShows = tvRes.ok ? tvRes.shows : [];
      if (movies.length + tvShows.length === 0) {
        return;
      }

      const enrichment = buildCatalogEnrichmentMap({
        catalog: MCU_TITLES,
        movies,
        tvShows,
      });
      if (!cancelled) setById(enrichment);
    })();

    return (): void => {
      cancelled = true;
      ctl.abort();
    };
  }, []);

  return byId;
}
