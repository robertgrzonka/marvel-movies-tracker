import { TitleCard } from "@/components/TitleCard";
import { TitleDetailDrawer } from "@/components/TitleDetailDrawer";
import { MCU_TITLES } from "@/data/mcuTitles";
import type { UseWatchProgress } from "@/hooks/useWatchProgress";
import type { McuTitle, McuTitleEnrichment } from "@/types/mcu";
import { isTitleWatchableNow } from "@/utils/releaseEligibility";
import type { ReactNode } from "react";
import { useCallback, useMemo, useState } from "react";

export function WatchPath(props: {
  titles: readonly McuTitle[];
  enrichmentById?: Readonly<Record<string, McuTitleEnrichment>>;
  progressApi: Pick<
    UseWatchProgress,
    "get" | "toggleWatched" | "toggleRewatch" | "toggleFavorite"
  >;
}): ReactNode {
  const { titles, progressApi, enrichmentById } = props;
  const [drawerId, setDrawerId] = useState<string | null>(null);

  const drawerTitle = useMemo(
    (): McuTitle | null =>
      drawerId === null ? null : MCU_TITLES.find((t) => t.id === drawerId) ?? null,
    [drawerId],
  );
  const drawerProgress =
    drawerId === null ? null : progressApi.get(drawerId);

  const drawerOpen = drawerId !== null && drawerTitle !== null;

  const progressForDrawerWatched = useCallback((): void => {
    if (!drawerTitle) return;
    const p = progressApi.get(drawerTitle.id);
    if (!p.watched && !isTitleWatchableNow(drawerTitle)) return;
    progressApi.toggleWatched(drawerTitle.id);
  }, [drawerTitle, progressApi]);

  return (
    <>
      {titles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-600/60 bg-black/25 px-6 py-16 text-center">
          <p className="font-display text-xl font-semibold text-zinc-200">
            Nothing matches these filters yet
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm text-zinc-500">
            Relax a filter, clear search, or turn off Recommended path mode —
            titles off the curated spine may be hidden deliberately.
          </p>
        </div>
      ) : (
        <ul className="grid list-none auto-rows-fr gap-4 p-0 sm:grid-cols-2 xl:grid-cols-3">
          {titles.map((t) => (
            <li key={t.id} className="flex h-full min-h-0">
              <TitleCard
                title={t}
                enrichment={enrichmentById?.[t.id]}
                progress={progressApi.get(t.id)}
                onOpenDetails={() => setDrawerId(t.id)}
                onToggleWatched={() => {
                  const p = progressApi.get(t.id);
                  if (!p.watched && !isTitleWatchableNow(t)) return;
                  progressApi.toggleWatched(t.id);
                }}
                onToggleFavorite={() => progressApi.toggleFavorite(t.id)}
                onToggleRewatch={() => progressApi.toggleRewatch(t.id)}
              />
            </li>
          ))}
        </ul>
      )}
      <TitleDetailDrawer
        open={drawerOpen}
        title={drawerOpen ? drawerTitle : null}
        enrichment={
          drawerOpen && drawerTitle
            ? enrichmentById?.[drawerTitle.id]
            : undefined
        }
        progress={drawerOpen ? drawerProgress : null}
        onClose={() => setDrawerId(null)}
        onToggleWatched={progressForDrawerWatched}
        onToggleFavorite={() => {
          if (drawerTitle) progressApi.toggleFavorite(drawerTitle.id);
        }}
        onToggleRewatch={() => {
          if (drawerTitle) progressApi.toggleRewatch(drawerTitle.id);
        }}
      />
    </>
  );
}
