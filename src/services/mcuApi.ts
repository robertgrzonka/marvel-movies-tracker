/**
 * MCUAPI client — https://mcuapi.up.railway.app/api/v1
 * Passive fetch helpers. Failures return `ok: false` (no thrown errors for network/HTTP failures).
 */

import type { McuApiMovieJson, McuApiTvShowJson } from "./mcuApi.types";

export const MCU_API_DEFAULT_BASE = "https://mcuapi.up.railway.app/api/v1";

const DEFAULT_MS = 12_000;

function mergeSignals(a: AbortSignal, b: AbortSignal): AbortSignal {
  const ctrl = new AbortController();
  if (a.aborted || b.aborted) {
    ctrl.abort();
    return ctrl.signal;
  }
  const onAbort = (): void => {
    ctrl.abort();
  };
  a.addEventListener("abort", onAbort);
  b.addEventListener("abort", onAbort);
  return ctrl.signal;
}

async function boundedFetch(url: string, outer?: AbortSignal, timeoutMs?: number): Promise<Response> {
  const ms = timeoutMs ?? DEFAULT_MS;
  const ttl = new AbortController();
  const timer = globalThis.setTimeout(() => ttl.abort(), ms);
  const signal = outer
    ? mergeSignals(outer, ttl.signal)
    : ttl.signal;
  try {
    return await fetch(url, { signal });
  } finally {
    globalThis.clearTimeout(timer);
  }
}

function extractMovieArray(parsed: unknown): readonly McuApiMovieJson[] {
  if (Array.isArray(parsed)) {
    return parsed as McuApiMovieJson[];
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
    return [];
  const obj = parsed as Record<string, unknown>;
  let list: unknown = obj.data;
  if (!Array.isArray(list) && Array.isArray(obj.movies)) list = obj.movies;
  if (!Array.isArray(list) && Array.isArray(obj.movie)) list = obj.movie;
  return Array.isArray(list) ? (list as McuApiMovieJson[]) : [];
}

function extractTvArray(parsed: unknown): readonly McuApiTvShowJson[] {
  if (Array.isArray(parsed)) {
    return parsed as McuApiTvShowJson[];
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
    return [];
  const obj = parsed as Record<string, unknown>;
  let list: unknown = obj.data;
  if (!Array.isArray(list) && Array.isArray(obj.tvshows)) list = obj.tvshows;
  if (!Array.isArray(list) && Array.isArray(obj.tvShows)) list = obj.tvShows;
  return Array.isArray(list) ? (list as McuApiTvShowJson[]) : [];
}

async function safeJson(resp: Response): Promise<unknown> {
  try {
    return await resp.json() as unknown;
  } catch {
    return undefined;
  }
}

export async function fetchMcuMovies(
  baseUrl = MCU_API_DEFAULT_BASE,
  signal?: AbortSignal,
  timeoutMs = DEFAULT_MS,
): Promise<
  { ok: true; movies: readonly McuApiMovieJson[] } | { ok: false; reason: string }
> {
  try {
    const resp = await boundedFetch(`${baseUrl}/movies`, signal, timeoutMs);
    if (!resp.ok) {
      return { ok: false, reason: `Movies HTTP ${resp.status}` };
    }
    const json = await safeJson(resp);
    return { ok: true, movies: extractMovieArray(json) };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, reason: msg };
  }
}

export async function fetchMcuTvShows(
  baseUrl = MCU_API_DEFAULT_BASE,
  signal?: AbortSignal,
  timeoutMs = DEFAULT_MS,
): Promise<
  { ok: true; shows: readonly McuApiTvShowJson[] } | { ok: false; reason: string }
> {
  try {
    const resp = await boundedFetch(`${baseUrl}/tvshows`, signal, timeoutMs);
    if (!resp.ok) {
      return { ok: false, reason: `TV shows HTTP ${resp.status}` };
    }
    const json = await safeJson(resp);
    return { ok: true, shows: extractTvArray(json) };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, reason: msg };
  }
}
