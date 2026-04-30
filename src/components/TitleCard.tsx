import { Badge, TagBadge } from "@/components/Badge";
import {
  isTitleWatchableNow,
  premiereTooltipFromISO,
} from "@/utils/releaseEligibility";
import { formatApproxMinutes } from "@/utils/progress";
import { bundledSynopsisForTitle } from "@/utils/bundledSynopsis";
import { resolvePosterUrl } from "@/utils/resolvePosterUrl";
import type { McuTitle, TitleProgress } from "@/types/mcu";
import type { ReactNode } from "react";

function resolveCardSurfaceBlurb(title: McuTitle): string {
  const n = title.notes?.trim();
  if (n) return n;
  const plot = bundledSynopsisForTitle(title.id);
  if (plot) return plot;
  return title.whyEssential?.trim() ?? "";
}

export function TitleCard(props: {
  title: McuTitle;
  progress: TitleProgress;
  onOpenDetails: () => void;
  onToggleWatched: () => void;
  onToggleRewatch: () => void;
  onToggleFavorite: () => void;
}): ReactNode {
  const {
    title,
    progress,
    onOpenDetails,
    onToggleWatched,
    onToggleRewatch,
    onToggleFavorite,
  } = props;

  const effectiveRuntime = title.runtimeMinutes ?? undefined;
  const runtime =
    effectiveRuntime !== undefined
      ? formatApproxMinutes(effectiveRuntime)
      : "—";

  const poster = resolvePosterUrl(title);

  const pathPosition =
    title.recommendedOrder !== null
      ? `Road #${title.recommendedOrder}`
      : "Off-path title";

  const watchableNow = isTitleWatchableNow(title);
  const cardBlurb = resolveCardSurfaceBlurb(title);
  const watchedHint =
    !progress.watched && !watchableNow
      ? title.releaseDateISO
        ? premiereTooltipFromISO(title.releaseDateISO) ?? "Not released yet"
        : "Not released yet"
      : undefined;

  return (
    <article
      className={`group flex h-full w-full min-h-0 flex-col rounded-2xl border bg-[var(--color-dd-surface)]/70 shadow-lg shadow-black/25 ring-1 ring-white/5 backdrop-blur-md transition-[border-color,box-shadow,ring-color] duration-200 hover:border-[var(--color-dd-accent)]/45 hover:shadow-xl hover:shadow-black/30 hover:ring-[var(--color-dd-accent)]/25 ${
        progress.watched
          ? "border-emerald-500/35"
          : "border-[var(--color-dd-border)]"
      }`}
    >
      <div
        role="button"
        tabIndex={0}
        aria-label={`Show details — ${title.title}`}
        onClick={onOpenDetails}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenDetails();
          }
        }}
        className="flex min-h-0 cursor-pointer flex-1 flex-col gap-0 rounded-t-2xl outline-none outline-offset-8 focus-visible:ring-2 focus-visible:ring-[var(--color-dd-accent)]/90 sm:flex-row sm:flex-nowrap"
      >
        {poster ? (
          <div className="relative aspect-[2/3] w-full shrink-0 overflow-hidden rounded-t-2xl bg-zinc-900 sm:w-28 sm:rounded-l-2xl sm:rounded-tr-none">
            <img
              src={poster}
              alt=""
              aria-hidden
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
        ) : null}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col p-4">
          <div className="min-w-0 shrink-0">
            <header className="flex min-w-0 items-start gap-3">
              <div className="flex min-w-0 flex-1 flex-wrap gap-2">
                <Badge variant="importance" importance={title.importance} />
                <Badge variant="type" kind={title.type} />
                <Badge
                  variant="doomsday"
                  relevance={title.doomsdayRelevance}
                />
              </div>
              <div
                role="group"
                aria-label={`MCU phase ${title.phase}`}
                className="shrink-0 rounded-md border border-zinc-700/50 bg-black/30 px-2 py-1 text-center"
              >
                <span
                  aria-hidden
                  className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500"
                >
                  Phase
                </span>
                <span
                  aria-hidden
                  className="font-display text-sm font-bold tabular-nums text-zinc-100"
                >
                  {title.phase}
                </span>
              </div>
            </header>

            <h2 className="font-display mt-3 text-lg font-bold leading-snug text-white sm:text-xl">
              {title.title}
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              {title.releaseYear} · {runtime} est. · {pathPosition}
              {title.isEssentialForDoomsday ? (
                <>
                  {" "}
                  · <span className="text-amber-300/90">Spine</span>
                </>
              ) : null}
              {!watchableNow && !progress.watched ? (
                <>
                  {" "}
                  ·{" "}
                  <span className="text-amber-200/90">Not released yet</span>
                </>
              ) : null}
            </p>
          </div>

          {cardBlurb.length > 0 ? (
            <p className="mt-2 line-clamp-2 min-w-0 text-left text-xs leading-relaxed text-zinc-500">
              {cardBlurb}
            </p>
          ) : null}

          {title.tags.length > 0 ? (
            <div className="mt-auto shrink-0 flex flex-wrap gap-1.5 pt-3">
              {title.tags.slice(0, 6).map((t) => (
                <TagBadge key={t} tag={t} />
              ))}
              {title.tags.length > 6 ? (
                <span className="text-[11px] text-zinc-600">
                  +{title.tags.length - 6} more
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-auto flex shrink-0 flex-col gap-2 border-t border-zinc-700/40 px-4 pb-4 pt-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!watchableNow && !progress.watched}
            aria-disabled={!watchableNow && !progress.watched}
            aria-pressed={progress.watched}
            title={watchedHint}
            onClick={onToggleWatched}
            className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition focus-visible:ring-2 ${
              progress.watched
                ? "cursor-pointer border-emerald-500/60 bg-emerald-500/15 text-emerald-50"
                : watchableNow
                  ? "cursor-pointer border-zinc-600/60 bg-black/30 text-zinc-200 hover:border-zinc-500"
                  : "cursor-not-allowed border-zinc-800/60 bg-black/20 text-zinc-500 opacity-70"
            }`}
          >
            <span
              className="inline-block size-2 rounded-full"
              style={{
                background:
                  progress.watched
                    ? "oklch(0.75 0.14 155)"
                    : "oklch(0.45 0.02 280)",
              }}
              aria-hidden
            />
            {progress.watched
              ? "Watched"
              : !watchableNow
                ? "Coming soon"
                : "Mark watched"}
          </button>

          <button
            type="button"
            aria-pressed={progress.favorite}
            aria-label={
              progress.favorite ? "Remove from favorites" : "Add to favorites"
            }
            onClick={onToggleFavorite}
            className={`inline-flex min-h-[40px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border px-3 text-lg transition focus-visible:ring-2 ${
              progress.favorite
                ? "border-amber-500/65 bg-amber-500/12 text-amber-100"
                : "border-zinc-600/60 bg-black/30 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {progress.favorite ? "★" : "☆"}
          </button>
        </div>

        <button
          type="button"
          disabled={!progress.watched}
          aria-disabled={!progress.watched}
          aria-pressed={progress.rewatch}
          title={
            progress.watched
              ? undefined
              : "Mark as watched before planning a rewatch"
          }
          onClick={onToggleRewatch}
          className={`inline-flex min-h-[38px] w-full items-center justify-center rounded-xl border text-xs font-semibold uppercase tracking-wider transition focus-visible:ring-2 ${
            !progress.watched
              ? "cursor-not-allowed border-zinc-800/60 bg-transparent text-zinc-600 opacity-60"
              : progress.rewatch
                ? "cursor-pointer border-sky-500/55 bg-sky-950/55 text-sky-100 hover:border-sky-400/70"
                : "cursor-pointer border-zinc-600/60 bg-black/30 text-zinc-200 hover:border-zinc-500 hover:text-white"
          }`}
        >
          {progress.rewatch ? "Rewatch queued" : "Plan rewatch"}
        </button>

        {title.disneyPlusUrl ? (
          <a
            href={title.disneyPlusUrl}
            className="text-center text-xs font-semibold text-sky-300 underline-offset-4 hover:text-sky-200 hover:underline"
            target="_blank"
            rel="noreferrer noopener"
          >
            Disney+
          </a>
        ) : null}
      </div>
    </article>
  );
}
