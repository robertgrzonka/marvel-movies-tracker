import type { McuImportance } from "@/types/mcu";
import { importanceTiersSummary } from "@/utils/importanceTiers";
import { usePopoverAnchor } from "@/hooks/usePopoverAnchor";
import type { ReactNode } from "react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

const TIERS: readonly { key: McuImportance; label: string }[] = [
  { key: "essential", label: "Essential" },
  { key: "recommended", label: "Recommended" },
  { key: "optional", label: "Optional" },
];

export function ImportanceTierDropdown(props: {
  id: string;
  label: string;
  value: readonly McuImportance[];
  onChange: (tiers: readonly McuImportance[]) => void;
}): ReactNode {
  const { id, label, value, onChange } = props;
  const listId = useId();
  const anchorRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const anchorRect = usePopoverAnchor(open, anchorRef);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent): void => {
      const t = e.target as Node;
      if (anchorRef.current?.contains(t)) return;
      if (panelRef.current?.contains(t)) return;
      close();
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open, close]);

  const selectedSet = new Set(value);
  const summary = importanceTiersSummary(value);

  const toggle = (key: McuImportance): void => {
    const next = new Set(selectedSet);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    const arr = TIERS.map((t) => t.key).filter((k) => next.has(k));
    onChange(arr);
  };

  return (
    <div className="flex flex-col gap-2">
      <span
        id={`${id}-label`}
        className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500"
      >
        {label}
      </span>
      <div ref={anchorRef}>
        <button
          ref={triggerRef}
          id={id}
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          aria-labelledby={`${id}-label ${id}`}
          onClick={() => setOpen((o) => !o)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              close();
            }
          }}
          className="flex w-full items-center justify-between gap-3 rounded-xl border border-zinc-600/55 bg-black/35 px-3 py-2.5 text-left text-sm text-zinc-100 outline-none ring-[var(--color-dd-accent)]/0 transition hover:border-zinc-500 focus-visible:border-[var(--color-dd-accent)]/70 focus-visible:ring-2"
        >
          <span className="min-w-0 truncate" title={summary}>
            {summary}
          </span>
          <svg
            aria-hidden
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            className={`shrink-0 text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`}
          >
            <path
              d="M7 10l5 5 5-5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {open && anchorRect
        ? createPortal(
            <div
              ref={panelRef}
              id={listId}
              role="group"
              aria-labelledby={`${id}-label`}
              style={{
                position: "fixed",
                top: anchorRect.top,
                left: anchorRect.left,
                width: anchorRect.width,
              }}
              className="z-[9999] rounded-xl border border-zinc-600/55 bg-[var(--color-dd-elevated)] p-2 pb-3 shadow-xl shadow-black/50 ring-1 ring-white/5"
            >
              <ul className="space-y-1">
                {TIERS.map((t) => {
                  const checked = selectedSet.has(t.key);
                  return (
                    <li key={t.key}>
                      <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 hover:bg-white/10 focus-within:bg-white/5 focus-within:ring-2 focus-within:ring-[var(--color-dd-accent)]/40">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggle(t.key)}
                          className="size-4 shrink-0 rounded border-zinc-500 bg-zinc-900 text-[var(--color-dd-accent)] focus:ring-[var(--color-dd-accent)]"
                        />
                        <span className="text-sm text-zinc-200">{t.label}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-700/50 px-1 pt-2">
                <button
                  type="button"
                  className="rounded-lg px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onChange([])}
                >
                  Clear all
                </button>
                <button
                  type="button"
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-dd-accent)] hover:bg-amber-500/10"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => close()}
                >
                  Done
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
