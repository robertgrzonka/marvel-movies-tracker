import { Badge, TagBadge } from "@/components/Badge";
import { formatApproxMinutes } from "@/lib/stats";
import type { McuTitle, TitleProgress } from "@/types/mcu";
import type { ReactNode } from "react";

export function TitleCard(props: {
  title: McuTitle;
  progress: TitleProgress;
  onToggleWatched: () => void;
  onToggleRewatch: () => void;
  onToggleFavorite: () => void;
}): ReactNode {
  const { title, progress, onToggleWatched, onToggleRewatch, onToggleFavorite } =
    props;
  const runtime =
    title.runtimeMinutes !== undefined
      ? formatApproxMinutes(title.runtimeMinutes)
      : "—";

  const pathPosition =
    title.recommendedPathOrder !== null
      ? `Path #${title.recommendedPathOrder}`
      : "Off-path title";

  return (
    <article
      className={`group flex h-full flex-col rounded-2xl border bg-[var(--color-dd-surface)]/70 p-4 shadow-lg shadow-black/25 ring-1 ring-white/5 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[var(--color-dd-accent)]/45 hover:ring-[var(--color-dd-accent)]/25 ${
        progress.watched
          ? "border-emerald-500/35"
          : "border-[var(--color-dd-border)]"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <Badge variant="importance" importance={title.importance} />
          <Badge variant="type" kind={title.type} />
        </div>
        <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          Phase {title.phase}
        </p>
      </div>

      <h2 className="font-display mt-3 text-lg font-bold leading-snug text-white sm:text-xl">
        {title.title}
      </h2>
      <p className="mt-1 text-sm text-zinc-400">
        {title.releaseYear} · {runtime} est. · {pathPosition}
      </p>

      {title.tags.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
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

      <div className="mt-auto flex flex-col gap-2 border-t border-zinc-700/40 pt-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={progress.watched}
            onClick={onToggleWatched}
            className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition focus-visible:ring-2 ${
              progress.watched
                ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-50"
                : "border-zinc-600/60 bg-black/30 text-zinc-200 hover:border-zinc-500"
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
            {progress.watched ? "Watched" : "Mark watched"}
          </button>

          <button
            type="button"
            aria-pressed={progress.favorite}
            aria-label={
              progress.favorite ? "Remove from favorites" : "Add to favorites"
            }
            onClick={onToggleFavorite}
            className={`inline-flex min-h-[40px] min-w-[44px] items-center justify-center rounded-xl border px-3 text-lg transition focus-visible:ring-2 ${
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
          aria-pressed={progress.rewatch}
          onClick={onToggleRewatch}
          className={`inline-flex min-h-[38px] w-full items-center justify-center rounded-xl border text-xs font-semibold uppercase tracking-wider transition ${
            progress.rewatch
              ? "border-sky-500/55 bg-sky-950/55 text-sky-100"
              : "border-zinc-700/55 bg-transparent text-zinc-500 hover:text-zinc-300"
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
