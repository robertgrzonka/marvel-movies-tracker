import { TitleCard } from "@/components/TitleCard";
import type { UseWatchProgress } from "@/hooks/useWatchProgress";
import type { McuTitle } from "@/types/mcu";
import type { ReactNode } from "react";

export function WatchPath(props: {
  titles: readonly McuTitle[];
  progressApi: Pick<
    UseWatchProgress,
    "get" | "toggleWatched" | "toggleRewatch" | "toggleFavorite"
  >;
}): ReactNode {
  const { titles, progressApi } = props;

  if (titles.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-600/60 bg-black/25 px-6 py-16 text-center">
        <p className="font-display text-xl font-semibold text-zinc-200">
          Nothing matches these filters yet
        </p>
        <p className="mx-auto mt-3 max-w-md text-sm text-zinc-500">
          Relax a filter, clear search, or turn off Recommended path mode —
          titles off the curated spine may be hidden deliberately.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid list-none gap-4 p-0 sm:grid-cols-2 xl:grid-cols-3">
      {titles.map((t) => (
        <li key={t.id}>
          <TitleCard
            title={t}
            progress={progressApi.get(t.id)}
            onToggleWatched={() => progressApi.toggleWatched(t.id)}
            onToggleFavorite={() => progressApi.toggleFavorite(t.id)}
            onToggleRewatch={() => progressApi.toggleRewatch(t.id)}
          />
        </li>
      ))}
    </ul>
  );
}
