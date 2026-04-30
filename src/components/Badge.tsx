import type {
  DoomsdayRelevance,
  McuImportance,
  McuTag,
  McuType,
} from "@/types/mcu";
import type { ReactNode } from "react";

const IMPORTANCE_UI: Record<
  McuImportance,
  { label: string; className: string }
> = {
  essential: {
    label: "Essential",
    className:
      "border-amber-500/55 bg-amber-500/10 text-amber-100 backdrop-blur-sm",
  },
  recommended: {
    label: "Recommended",
    className:
      "border-emerald-500/40 bg-emerald-500/8 text-emerald-100 backdrop-blur-sm",
  },
  optional: {
    label: "Optional",
    className:
      "border-zinc-500/40 bg-zinc-700/35 text-zinc-200 backdrop-blur-sm",
  },
};

const TYPE_UI: Record<McuType, { label: string; className: string }> = {
  movie: {
    label: "Movie",
    className: "border-sky-500/35 bg-sky-950/55 text-sky-100",
  },
  series: {
    label: "Series",
    className: "border-violet-500/35 bg-violet-950/45 text-violet-100",
  },
  special: {
    label: "Special",
    className: "border-fuchsia-500/35 bg-fuchsia-950/40 text-fuchsia-100",
  },
};

/** Curator “Doomsday tie-in” strength — not from MCU API. */
const RELEVANCE_UI: Record<
  DoomsdayRelevance,
  { label: string; className: string }
> = {
  pillar: {
    label: "Core spine",
    className:
      "border-red-500/40 bg-red-950/40 text-red-100",
  },
  high: {
    label: "Strong tie-in",
    className: "border-rose-500/35 bg-rose-950/35 text-rose-100",
  },
  supporting: {
    label: "Supporting",
    className: "border-zinc-500/40 bg-zinc-900/50 text-zinc-300",
  },
  low: {
    label: "Low tie-in",
    className: "border-zinc-600/30 bg-zinc-900/30 text-zinc-500",
  },
};

type BadgeProps =
  | { variant: "importance"; importance: McuImportance }
  | { variant: "type"; kind: McuType }
  | { variant: "doomsday"; relevance: DoomsdayRelevance };

/** Small pill for importance / catalog type / doomsday relevance. */
export function Badge(props: BadgeProps): ReactNode {
  const spec =
    props.variant === "importance"
      ? IMPORTANCE_UI[props.importance]
      : props.variant === "type"
        ? TYPE_UI[props.kind]
        : RELEVANCE_UI[props.relevance];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${spec.className}`}
    >
      {spec.label}
    </span>
  );
}

/** Tag chips for thematic labels (muted). */
export function TagBadge({ tag }: { tag: McuTag | string }): ReactNode {
  const label = String(tag).replace(/-/g, " ");
  return (
    <span className="inline-flex rounded-md border border-zinc-600/35 bg-black/35 px-2 py-0.5 text-[11px] font-medium capitalize text-zinc-400">
      {label}
    </span>
  );
}
