import { AppShell } from "@/components/AppShell";
import { Filters } from "@/components/Filters";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { ProgressTools } from "@/components/ProgressTools";
import { StatsSection } from "@/components/StatsSection";
import { WatchPath } from "@/components/WatchPath";
import { MCU_TITLES } from "@/data/mcuTitles";
import { useMcuCatalogEnrichment } from "@/hooks/useMcuCatalogEnrichment";
import { useWatchProgress } from "@/hooks/useWatchProgress";
import { applyFilters, type FilterState } from "@/lib/filterTitles";
import { computeStats, sortTitles } from "@/utils/progress";
import { useMemo, useState } from "react";

const INITIAL_FILTERS: FilterState = {
  searchQuery: "",
  status: "all",
  type: "all",
  importanceTiers: [],
  rewatchQueueOnly: false,
  favoritesOnly: false,
  multiverseOnly: false,
  recommendedPathOnly: false,
  sort: "recommended",
};

export default function App() {
  const progressApi = useWatchProgress();
  const mcuEnrichment = useMcuCatalogEnrichment();
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);

  const stats = useMemo(
    () => computeStats(MCU_TITLES, progressApi.progress),
    [progressApi.progress],
  );

  const visibleTitles = useMemo(() => {
    const filtered = applyFilters(MCU_TITLES, progressApi.progress, filters);
    return sortTitles(filtered, filters.sort);
  }, [filters, progressApi.progress]);

  return (
    <AppShell>
      <Hero stats={stats} />
      <main className="mt-12 flex flex-col gap-10">
        <StatsSection stats={stats} />
        <section aria-labelledby="path-heading" className="flex flex-col gap-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2
              id="path-heading"
              className="font-display text-2xl font-bold text-white sm:text-3xl"
            >
              Watch path
            </h2>
            <div className="max-w-full min-w-0 shrink overflow-x-auto sm:max-w-md">
              <p className="text-nowrap text-sm text-zinc-500 sm:text-base">
                Curate your Multiverse marathon — progress saves locally in your
                browser.
              </p>
            </div>
          </div>
          <Filters
            value={filters}
            onChange={setFilters}
            resultCount={visibleTitles.length}
          />
          <WatchPath
            titles={visibleTitles}
            enrichmentById={mcuEnrichment}
            progressApi={progressApi}
          />
        </section>
        <ProgressTools progressApi={progressApi} />
      </main>
      <Footer />
    </AppShell>
  );
}
