import { MCU_TITLES } from "@/data/mcuTitles";
import type { ProgressMap, TitleProgress } from "@/types/mcu";
import { STORAGE_KEY } from "@/types/mcu";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

function readStorage(): ProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const out: ProgressMap = {};
    for (const [id, row] of Object.entries(
      parsed as Record<string, unknown>,
    )) {
      if (!row || typeof row !== "object" || Array.isArray(row)) continue;
      const obj = row as Record<string, unknown>;
      out[id] = {
        watched: Boolean(obj.watched),
        rewatch: Boolean(obj.rewatch),
        favorite: Boolean(obj.favorite),
      };
    }
    return out;
  } catch {
    return {};
  }
}

function writeStorage(map: ProgressMap) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}

const DEFAULT: TitleProgress = {
  watched: false,
  rewatch: false,
  favorite: false,
};

export interface UseWatchProgress {
  progress: ProgressMap;
  get: (id: string) => TitleProgress;
  toggleWatched: (id: string) => void;
  toggleRewatch: (id: string) => void;
  toggleFavorite: (id: string) => void;
  setAllEssentialsUnwatched: () => void;
  resetAll: () => void;
  importProgress: (next: ProgressMap) => void;
  exportJson: () => string;
}

export function useWatchProgress(): UseWatchProgress {
  const [progress, setProgress] = useState<ProgressMap>(() => readStorage());
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persist = useCallback((next: ProgressMap) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      writeStorage(next);
    }, 120);
  }, []);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const update = useCallback(
    (fn: (prev: ProgressMap) => ProgressMap) => {
      setProgress((prev) => {
        const next = fn(prev);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const get = useCallback(
    (id: string): TitleProgress =>
      progress[id] ?? { ...DEFAULT },
    [progress],
  );

  const toggleWatched = useCallback(
    (id: string) =>
      update((prev) => {
        const cur = prev[id] ?? { ...DEFAULT };
        const watched = !cur.watched;
        return {
          ...prev,
          [id]: {
            ...cur,
            watched,
            rewatch: watched ? cur.rewatch : false,
          },
        };
      }),
    [update],
  );

  const toggleRewatch = useCallback(
    (id: string) =>
      update((prev) => {
        const cur = prev[id] ?? { ...DEFAULT };
        if (!cur.watched) return prev;
        return {
          ...prev,
          [id]: { ...cur, rewatch: !cur.rewatch },
        };
      }),
    [update],
  );

  const toggleFavorite = useCallback(
    (id: string) =>
      update((prev) => {
        const cur = prev[id] ?? { ...DEFAULT };
        return {
          ...prev,
          [id]: { ...cur, favorite: !cur.favorite },
        };
      }),
    [update],
  );

  const setAllEssentialsUnwatched = useCallback(() => {
    update((prev) => {
      const essentialIds = new Set(
        MCU_TITLES.filter((t) => t.isEssentialForDoomsday).map((t) => t.id),
      );
      const next: ProgressMap = { ...prev };
      for (const id of essentialIds) {
        const cur = next[id] ?? { ...DEFAULT };
        next[id] = { ...cur, watched: false };
      }
      return next;
    });
  }, [update]);

  const resetAll = useCallback(() => {
    update(() => ({}));
  }, [update]);

  const importProgress = useCallback(
    (next: ProgressMap) => {
      setProgress(next);
      writeStorage(next);
    },
    [],
  );

  const exportJson = useCallback(
    (): string =>
      JSON.stringify(
        {
          version: 1 as const,
          savedAt: new Date().toISOString(),
          progress,
        },
        null,
        2,
      ),
    [progress],
  );

  return useMemo(
    () => ({
      progress,
      get,
      toggleWatched,
      toggleRewatch,
      toggleFavorite,
      setAllEssentialsUnwatched,
      resetAll,
      importProgress,
      exportJson,
    }),
    [
      exportJson,
      get,
      importProgress,
      progress,
      resetAll,
      setAllEssentialsUnwatched,
      toggleFavorite,
      toggleRewatch,
      toggleWatched,
    ],
  );
}
