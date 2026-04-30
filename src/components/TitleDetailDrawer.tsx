import { Badge, TagBadge } from "@/components/Badge";
import type { McuTitle, TitleProgress } from "@/types/mcu";
import { formatApproxMinutes } from "@/utils/progress";
import {
  isTitleWatchableNow,
  premiereTooltipFromISO,
} from "@/utils/releaseEligibility";
import { bundledSynopsisForTitle } from "@/utils/bundledSynopsis";
import { resolvePosterUrl } from "@/utils/resolvePosterUrl";
import type { ReactNode } from "react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
} from "react";
import { createPortal } from "react-dom";

function sagaFallback(title: McuTitle): string {
  return title.saga ?? (title.phase <= 3 ? "Infinity Saga" : "Multiverse Saga");
}

function DetailRow(props: {
  label: string;
  children: ReactNode;
}): ReactNode {
  return (
    <div className="grid grid-cols-[minmax(0,7.5rem)_1fr] gap-x-3 gap-y-1 py-2.5 text-sm">
      <div className="font-semibold uppercase tracking-wide text-[11px] text-zinc-500">
        {props.label}
      </div>
      <div className="min-w-0 text-zinc-200">{props.children}</div>
    </div>
  );
}

export function TitleDetailDrawer(props: {
  title: McuTitle | null;
  progress: TitleProgress | null;
  open: boolean;
  onClose: () => void;
  onToggleWatched: () => void;
  onToggleRewatch: () => void;
  onToggleFavorite: () => void;
}): ReactNode {
  const {
    title,
    progress,
    open,
    onClose,
    onToggleWatched,
    onToggleRewatch,
    onToggleFavorite,
  } = props;
  const labelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const prevActive = useRef<HTMLElement | null>(null);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    prevActive.current =
      typeof document !== "undefined"
        ? (document.activeElement as HTMLElement | null)
        : null;
    const timer = window.setTimeout(() => {
      panelRef.current?.focus();
    }, 0);
    const prev = document.body.style.overflow;
    document.body.dataset.drawerPrevOverflow = prev;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow =
        document.body.dataset.drawerPrevOverflow ?? "";
      delete document.body.dataset.drawerPrevOverflow;
      prevActive.current?.focus?.();
      prevActive.current = null;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") handleClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, handleClose]);

  if (!title || !progress) return null;

  const poster = resolvePosterUrl(title);
  const effectiveRuntime = title.runtimeMinutes ?? undefined;
  const runtimeLabel =
    effectiveRuntime !== undefined
      ? `${formatApproxMinutes(effectiveRuntime)} est.`
      : "—";
  const phase = title.phase;
  const releaseDay = title.releaseDateISO
    ? premiereTooltipFromISO(title.releaseDateISO)?.replace(/^Releases /, "")
    : null;
  const watchableNow = isTitleWatchableNow(title);
  const synopsisBundled = bundledSynopsisForTitle(title.id);

  const ui = (
    <div className="fixed inset-0 z-[10001] flex justify-end">
      <button
        type="button"
        aria-label="Close details panel"
        className="absolute inset-0 bg-black/70 backdrop-blur-[2px]"
        onClick={handleClose}
      />
      <aside
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        className="relative flex max-h-[100vh] w-full max-w-md flex-col border-l border-zinc-700/60 bg-[#08080d] shadow-2xl shadow-black outline-none md:max-w-lg"
      >
        <header className="sticky top-0 z-[1] flex items-start justify-between gap-3 border-b border-zinc-700/55 bg-[#08080d]/95 px-5 py-4 backdrop-blur-md">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Title details
            </p>
            <h2
              id={labelId}
              className="font-display mt-1 text-xl font-bold leading-snug text-white"
            >
              {title.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="shrink-0 rounded-lg border border-zinc-600/60 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-300 transition hover:bg-white/10"
          >
            Close
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          {poster ? (
            <div className="mb-5 flex justify-center">
              <div className="w-full max-w-[220px] overflow-hidden rounded-xl border border-zinc-700/50 bg-zinc-900 shadow-lg ring-1 ring-white/5">
                <img
                  src={poster}
                  alt=""
                  decoding="async"
                  className="aspect-[2/3] h-auto w-full object-cover object-center"
                />
              </div>
            </div>
          ) : null}

          <div className="mb-4 flex flex-wrap gap-2">
            <Badge variant="importance" importance={title.importance} />
            <Badge variant="type" kind={title.type} />
            <Badge variant="doomsday" relevance={title.doomsdayRelevance} />
            {title.isEssentialForDoomsday ? (
              <span className="rounded-full border border-amber-500/55 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-100">
                Spine
              </span>
            ) : null}
          </div>

          <div className="mb-6 divide-y divide-zinc-700/35 border-y border-zinc-700/35">
            <DetailRow label="Saga">{sagaFallback(title)}</DetailRow>
            <DetailRow label="Phase">{phase}</DetailRow>
            <DetailRow label="Release">
              <>
                {title.releaseYear}
                {releaseDay ? <> · calendar {releaseDay}</> : null}
              </>
            </DetailRow>
            <DetailRow label="Runtime">{runtimeLabel}</DetailRow>
            {title.numberOfEpisodes !== undefined ? (
              <DetailRow label="Episodes">{title.numberOfEpisodes}</DetailRow>
            ) : null}
            <DetailRow label="Recommended path">
              {title.recommendedOrder !== null ? (
                <>Road #{title.recommendedOrder}</>
              ) : (
                <span className="text-zinc-500">Off-path title</span>
              )}
            </DetailRow>
            <DetailRow label="Catalog release #">
              {title.releaseOrderIndex}
            </DetailRow>
            {title.chronologyOrder !== undefined ? (
              <DetailRow label="Chronology #">
                {title.chronologyOrder}
              </DetailRow>
            ) : null}
          </div>

          {title.importance === "essential" && title.whyEssential ? (
            <section
              aria-label="Why this title is Essential"
              className="mb-6 rounded-xl border border-amber-500/35 bg-amber-500/5 px-4 py-3"
            >
              <h3 className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-amber-200/95">
                Why Essential
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-200">
                {title.whyEssential}
              </p>
            </section>
          ) : null}

          {title.notes ? (
            <section className="mb-6">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Notes
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {title.notes}
              </p>
            </section>
          ) : null}

          {synopsisBundled ? (
            <section className="mb-6">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Synopsis (OMDb)
              </h3>
              <p className="mt-2 text-sm italic leading-relaxed text-zinc-400">
                {synopsisBundled}…
              </p>
            </section>
          ) : null}

          {title.tags.length > 0 ? (
            <section className="mb-6">
              <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Tags
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {title.tags.map((t) => (
                  <TagBadge key={t} tag={t} />
                ))}
              </div>
            </section>
          ) : null}

          <section className="mb-8">
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Links
            </h3>
            <ul className="flex flex-col gap-2 text-sm font-semibold text-sky-300">
              {title.disneyPlusUrl ? (
                <li>
                  <a
                    href={title.disneyPlusUrl}
                    className="underline-offset-4 hover:text-sky-200 hover:underline"
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    Disney+
                  </a>
                </li>
              ) : (
                <li className="text-zinc-600">Disney+ URL not curated</li>
              )}
              {title.trailerUrl ? (
                <li>
                  <a
                    href={title.trailerUrl}
                    className="underline-offset-4 hover:text-sky-200 hover:underline"
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    Trailer
                  </a>
                </li>
              ) : null}
              {title.imdbId ? (
                <li>
                  <a
                    href={`https://www.imdb.com/title/${title.imdbId}/`}
                    className="underline-offset-4 hover:text-sky-200 hover:underline"
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    IMDb
                  </a>
                </li>
              ) : null}
            </ul>
          </section>
        </div>

        <footer className="sticky bottom-0 border-t border-zinc-700/55 bg-[#08080d]/95 px-5 py-4 backdrop-blur-md">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!watchableNow && !progress.watched}
                aria-disabled={!watchableNow && !progress.watched}
                aria-pressed={progress.watched}
                title={
                  !progress.watched && !watchableNow
                    ? title.releaseDateISO
                      ? premiereTooltipFromISO(title.releaseDateISO) ??
                        "Not released yet"
                      : "Not released yet"
                    : undefined
                }
                onClick={onToggleWatched}
                className={`inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition focus-visible:ring-2 ${
                  progress.watched
                    ? "cursor-pointer border-emerald-500/60 bg-emerald-500/15 text-emerald-50"
                    : watchableNow
                      ? "cursor-pointer border-zinc-600/60 bg-black/40 text-zinc-100 hover:border-zinc-500"
                      : "cursor-not-allowed border-zinc-800/60 bg-black/25 text-zinc-500 opacity-70"
                }`}
              >
                <span className="size-2 shrink-0 rounded-full bg-current opacity-75" aria-hidden />
                {progress.watched ? "Watched" : watchableNow ? "Mark watched" : "Coming soon"}
              </button>
              <button
                type="button"
                aria-pressed={progress.favorite}
                aria-label={
                  progress.favorite
                    ? "Remove from favorites"
                    : "Add to favorites"
                }
                onClick={onToggleFavorite}
                className={`inline-flex min-h-[42px] min-w-[48px] cursor-pointer items-center justify-center rounded-xl border px-4 text-xl transition focus-visible:ring-2 ${
                  progress.favorite
                    ? "border-amber-500/65 bg-amber-500/12 text-amber-100"
                    : "border-zinc-600/60 bg-black/40 text-zinc-400 hover:text-zinc-200"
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
              onClick={onToggleRewatch}
              className={`inline-flex min-h-[40px] w-full items-center justify-center rounded-xl border text-xs font-semibold uppercase tracking-wider transition focus-visible:ring-2 ${
                !progress.watched
                  ? "cursor-not-allowed border-zinc-800/55 text-zinc-600 opacity-60"
                  : progress.rewatch
                    ? "cursor-pointer border-sky-500/55 bg-sky-950/45 text-sky-100 hover:border-sky-400/70"
                    : "cursor-pointer border-zinc-600/60 bg-black/40 text-zinc-200 hover:border-zinc-500"
              }`}
            >
              {progress.rewatch ? "Rewatch queued" : "Plan rewatch"}
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );

  return open ? createPortal(ui, document.body) : null;
}
