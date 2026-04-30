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

export interface FilterDropdownOption {
  value: string;
  label: string;
}

/** Single-select dropdown (custom menu, keyboard-friendly). */
export function FilterDropdown(props: {
  id: string;
  label: string;
  value: string;
  options: readonly FilterDropdownOption[];
  onChange: (value: string) => void;
}): ReactNode {
  const { id, label, value, options, onChange } = props;
  const listId = useId();
  const anchorRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const anchorRect = usePopoverAnchor(open, anchorRef);

  const selected = options.find((o) => o.value === value) ?? options[0];

  const close = useCallback(() => {
    setOpen(false);
  }, []);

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

  useEffect(() => {
    if (!open) return;
    const idx = Math.max(
      0,
      options.findIndex((o) => o.value === value),
    );
    setHighlight(idx);
  }, [open, options, value]);

  const pick = useCallback(
    (v: string): void => {
      onChange(v);
      close();
      triggerRef.current?.focus();
    },
    [onChange, close],
  );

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
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-labelledby={`${id}-label ${id}`}
          onClick={() => setOpen((o) => !o)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              close();
              return;
            }
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              if (!open) {
                setOpen(true);
                return;
              }
              e.preventDefault();
              const dir = e.key === "ArrowDown" ? 1 : -1;
              setHighlight((h) =>
                Math.min(Math.max(h + dir, 0), options.length - 1),
              );
            }
            if ((e.key === "Enter" || e.key === " ") && open) {
              e.preventDefault();
              const opt = options[highlight];
              if (opt) pick(opt.value);
            }
          }}
          className="flex w-full items-center justify-between gap-3 rounded-xl border border-zinc-600/55 bg-black/35 px-3 py-2.5 text-left text-sm text-zinc-100 outline-none ring-[var(--color-dd-accent)]/0 transition hover:border-zinc-500 focus-visible:border-[var(--color-dd-accent)]/70 focus-visible:ring-2"
        >
          <span className="min-w-0 truncate" title={selected.label}>
            {selected.label}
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
            <ul
              ref={panelRef}
              id={listId}
              role="listbox"
              tabIndex={-1}
              style={{
                position: "fixed",
                top: anchorRect.top,
                left: anchorRect.left,
                width: anchorRect.width,
              }}
              className="z-[9999] max-h-52 overflow-auto rounded-xl border border-zinc-600/55 bg-[var(--color-dd-elevated)] py-1 shadow-xl shadow-black/50 ring-1 ring-white/5"
            >
              {options.map((o, i) => (
                <li
                  key={o.value}
                  id={`${listId}-opt-${i}`}
                  role="option"
                  aria-selected={o.value === value}
                  title={o.label}
                  className={`cursor-pointer px-3 py-2.5 text-sm ${
                    i === highlight
                      ? "bg-white/10 text-white"
                      : "text-zinc-200"
                  } ${o.value === value ? "font-semibold text-[var(--color-dd-accent)]" : ""}`}
                  onMouseEnter={() => setHighlight(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(o.value)}
                >
                  {o.label}
                </li>
              ))}
            </ul>,
            document.body,
          )
        : null}
    </div>
  );
}
