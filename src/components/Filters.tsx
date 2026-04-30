import type { FilterState } from "@/lib/filterTitles";
import type {
  ImportanceFilter,
  SortMode,
  StatusFilter,
  TypeFilter,
} from "@/types/mcu";
import type { ChangeEvent, ReactNode } from "react";

export function Filters(props: {
  value: FilterState;
  onChange: (next: FilterState) => void;
  resultCount: number;
}): ReactNode {
  const { value, onChange, resultCount } = props;

  const patch = (partial: Partial<FilterState>) =>
    onChange({ ...value, ...partial });

  return (
    <section
      aria-label="Catalog filters"
      className="rounded-2xl border border-[var(--color-dd-border)] bg-[var(--color-dd-surface)]/65 p-4 shadow-inner shadow-black/30 backdrop-blur-sm sm:p-6"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex-1 space-y-2">
          <label
            htmlFor="path-search"
            className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500"
          >
            Search titles
          </label>
          <input
            id="path-search"
            type="search"
            autoComplete="off"
            spellCheck={false}
            placeholder="Iron Man, Loki, Doomsday…"
            value={value.searchQuery}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              patch({ searchQuery: e.target.value })
            }
            className="w-full rounded-xl border border-zinc-600/50 bg-black/35 px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[var(--color-dd-accent)]"
          />
        </div>

        <p className="text-sm text-zinc-500 lg:text-right">
          Showing{" "}
          <span className="font-semibold text-zinc-200">{resultCount}</span>{" "}
          titles
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <FilterSelect
          id="filter-status"
          label="Watch status"
          value={value.status}
          onChange={(v) => patch({ status: v as StatusFilter })}
          options={[
            { value: "all", label: "All statuses" },
            { value: "watched", label: "Watched" },
            { value: "unwatched", label: "Not watched" },
          ]}
        />
        <FilterSelect
          id="filter-type"
          label="Format"
          value={value.type}
          onChange={(v) => patch({ type: v as TypeFilter })}
          options={[
            { value: "all", label: "All formats" },
            { value: "movie", label: "Movies only" },
            { value: "series", label: "Series only" },
            { value: "special", label: "Specials only" },
          ]}
        />
        <FilterSelect
          id="filter-importance"
          label="Importance"
          value={value.importance}
          onChange={(v) => patch({ importance: v as ImportanceFilter })}
          options={[
            { value: "all", label: "All tiers" },
            { value: "essential", label: "Essential only" },
            { value: "recommended", label: "Recommended only" },
            { value: "optional", label: "Optional only" },
          ]}
        />
        <FilterSelect
          id="filter-sort"
          label="Sort by"
          value={value.sort}
          onChange={(v) => patch({ sort: v as SortMode })}
          options={[
            { value: "recommended", label: "Recommended watch order" },
            { value: "release", label: "Release order" },
            { value: "phase", label: "Phase order" },
          ]}
        />
      </div>

      <fieldset className="mt-6 border border-zinc-700/35 rounded-xl p-4">
        <legend className="px-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          Path modes
        </legend>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <ToggleRow
            id="toggle-multiverse"
            label="Multiverse-related only"
            checked={value.multiverseOnly}
            onChange={(c) => patch({ multiverseOnly: c })}
          />
          <ToggleRow
            id="toggle-recommended-path"
            label="Recommended path — curated order to Doomsday"
            checked={value.recommendedPathOnly}
            onChange={(c) => patch({ recommendedPathOnly: c })}
            hint="Hides titles off the default watch spine. The dataset can change later."
          />
        </div>
      </fieldset>
    </section>
  );
}

function FilterSelect(props: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly { value: string; label: string }[];
}): ReactNode {
  return (
    <div className="space-y-2">
      <label
        htmlFor={props.id}
        className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500"
      >
        {props.label}
      </label>
      <select
        id={props.id}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        className="w-full rounded-xl border border-zinc-600/50 bg-black/35 px-3 py-2.5 text-sm text-zinc-100 focus:border-[var(--color-dd-accent)]"
      >
        {props.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function ToggleRow(props: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: string;
}): ReactNode {
  return (
    <label
      htmlFor={props.id}
      className="flex cursor-pointer items-start gap-3 rounded-lg border border-transparent p-2 hover:border-zinc-600/40 hover:bg-black/20"
    >
      <input
        id={props.id}
        type="checkbox"
        checked={props.checked}
        onChange={(e) => props.onChange(e.target.checked)}
        className="mt-1 size-4 shrink-0 rounded border-zinc-500 bg-zinc-900 text-[var(--color-dd-accent)] focus:ring-[var(--color-dd-accent)]"
      />
      <span>
        <span className="block text-sm font-medium text-zinc-200">
          {props.label}
        </span>
        {props.hint ? (
          <span className="mt-0.5 block text-xs text-zinc-500">{props.hint}</span>
        ) : null}
      </span>
    </label>
  );
}
