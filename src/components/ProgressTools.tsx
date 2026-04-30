import { parseExportedProgress } from "@/utils/progress";
import type { UseWatchProgress } from "@/hooks/useWatchProgress";
import { useRef, useState, type ChangeEvent, type ReactNode } from "react";

export function ProgressTools(props: {
  progressApi: Pick<
    UseWatchProgress,
    | "exportJson"
    | "importProgress"
    | "resetAll"
    | "setAllEssentialsUnwatched"
  >;
}): ReactNode {
  const { progressApi } = props;
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);

  const download = () => {
    const json = progressApi.exportJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `road-to-doomsday-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage("Backup downloaded.");
    window.setTimeout(() => setMessage(null), 4000);
  };

  const onPickFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const text = await file.text();
    let parsed: unknown;
    try {
      parsed = JSON.parse(text) as unknown;
    } catch {
      setMessage("Import failed: could not parse JSON.");
      return;
    }
    const result = parseExportedProgress(parsed);
    if (!result.ok) {
      setMessage(result.reason);
      return;
    }
    progressApi.importProgress(result.progress);
    setMessage("Progress imported from backup.");
    window.setTimeout(() => setMessage(null), 4000);
  };

  const confirmReset = () => {
    if (
      window.confirm(
        "Reset ALL watch progress on this device? This cannot be undone unless you have a backup.",
      )
    ) {
      progressApi.resetAll();
      setMessage("All progress cleared.");
      window.setTimeout(() => setMessage(null), 4000);
    }
  };

  const confirmEssentials = () => {
    if (
      window.confirm(
        "Mark every Doomsday spine title (isEssentialForDoomsday) as not watched? Favorites and rewatch flags stay unchanged.",
      )
    ) {
      progressApi.setAllEssentialsUnwatched();
      setMessage("Doomsday spine titles marked unwatched.");
      window.setTimeout(() => setMessage(null), 4000);
    }
  };

  return (
    <section
      aria-label="Backup and reset tools"
      className="rounded-2xl border border-[var(--color-dd-border)] bg-[var(--color-dd-surface)]/50 p-4 sm:p-5"
    >
      <h2 className="font-display text-base font-bold text-white">
        Data & backups
      </h2>
      <p className="mt-1 text-sm text-zinc-500">
        Everything stays in your browser via localStorage — export often if you
        switch devices.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={download}
          className="rounded-xl border border-zinc-600/60 bg-black/30 px-4 py-2 text-sm font-semibold text-zinc-100 hover:border-[var(--color-dd-accent)]/60"
        >
          Export JSON
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="rounded-xl border border-zinc-600/60 bg-black/30 px-4 py-2 text-sm font-semibold text-zinc-100 hover:border-[var(--color-dd-accent)]/60"
        >
          Import JSON
        </button>
        <button
          type="button"
          onClick={confirmEssentials}
          className="rounded-xl border border-amber-500/35 bg-amber-500/5 px-4 py-2 text-sm font-semibold text-amber-100 hover:border-amber-400/55"
        >
          Unwatch Doomsday spine
        </button>
        <button
          type="button"
          onClick={confirmReset}
          className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-2 text-sm font-semibold text-red-100 hover:border-red-400/60"
        >
          Reset all progress
        </button>
      </div>
      <input
        ref={fileRef}
        id="progress-import-input"
        type="file"
        accept="application/json,.json"
        className="hidden"
        aria-label="Import previously exported JSON backup"
        onChange={onPickFile}
      />
      {message ? (
        <p className="mt-3 text-sm text-zinc-400" role="status">
          {message}
        </p>
      ) : null}
    </section>
  );
}
