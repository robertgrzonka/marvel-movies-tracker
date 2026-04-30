/**
 * Build committed poster URL + synopsis snapshots via OMDb (IMDb-backed metadata).
 *
 * Requires a free API key: https://www.omdbapi.com/apikey.aspx
 *
 *   OMDB_API_KEY=... npm run bundle:posters
 *
 * Writes: src/data/mcuOmdbBundle.generated.ts
 *
 * Rows with `imdbId` use exact IMDb id match; others fall back to title + year lookup
 * (`t` param), which can be ambiguous — prefer adding `imdbId` in curated data when wrong art appears.
 *
 * Respect OMDb rate limits (~1000/day on free tier); script spaces requests by default.
 */

import type { McuTitle } from "../src/types/mcu.ts";
import { MCU_TITLES } from "../src/data/mcuTitles.ts";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const DEFAULT_DELAY_MS = 280;

interface OmdbRow {
  readonly Response?: string;
  readonly Error?: string;
  readonly Poster?: string;
  readonly Plot?: string;
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function omdbType(t: McuTitle): "movie" | "series" {
  return t.type === "series" ? "series" : "movie";
}

function buildUrl(base: URL, apiKey: string, title: McuTitle): string {
  if (title.imdbId?.trim()) {
    base.searchParams.set("i", title.imdbId.trim());
    base.searchParams.delete("t");
    base.searchParams.delete("y");
    base.searchParams.delete("type");
  } else {
    base.searchParams.delete("i");
    base.searchParams.set("t", title.title);
    base.searchParams.set("y", String(title.releaseYear));
    base.searchParams.set("type", omdbType(title));
  }
  base.searchParams.set("apikey", apiKey);
  return base.href;
}

async function fetchRow(
  apiKey: string,
  title: McuTitle,
): Promise<OmdbRow | null> {
  const url = buildUrl(new URL("https://www.omdbapi.com/"), apiKey, title);
  try {
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    const raw = await res.json() as unknown;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    return raw as OmdbRow;
  } catch {
    return null;
  }
}

function emitBundledTs(
  outPath: string,
  posters: Record<string, string>,
  synopses: Record<string, string>,
): void {
  mkdirSync(dirname(outPath), { recursive: true });

  function sortEntries(obj: Record<string, string>): Record<string, string> {
    const out: Record<string, string> = {};
    for (const k of Object.keys(obj).sort((a, b) => a.localeCompare(b))) {
      out[k] = obj[k];
    }
    return out;
  }

  const pj = JSON.stringify(sortEntries(posters), null, 2);
  const sj = JSON.stringify(sortEntries(synopses), null, 2);

  writeFileSync(
    outPath,
    `/**\n * IMDb-linked poster URLs + plots from OMDb.\n * Regenerate: OMDB_API_KEY=… npm run bundle:posters\n * @generated\n */\nexport const MCU_OMDB_POSTERS: Record<string, string> = ${pj};\nexport const MCU_OMDB_SYNOPSES: Record<string, string> = ${sj};\n`,
    "utf8",
  );
}

async function main(): Promise<void> {
  const apiKey = process.env.OMDB_API_KEY?.trim();
  if (!apiKey) {
    console.error(
      "Missing OMDB_API_KEY. Get a free key at https://www.omdbapi.com/apikey.aspx",
    );
    process.exitCode = 1;
    return;
  }

  const outPath = join(
    __dirname,
    "..",
    "src",
    "data",
    "mcuOmdbBundle.generated.ts",
  );

  const posters: Record<string, string> = {};
  const synopses: Record<string, string> = {};

  let ok = 0;
  let miss = 0;

  const delayMs = Number(process.env.OMDB_BUNDLE_DELAY_MS) || DEFAULT_DELAY_MS;

  for (const row of MCU_TITLES) {
    const parsed = await fetchRow(apiKey, row);
    if (parsed?.Response === "True") {
      const p = parsed.Poster?.trim();
      if (p && p !== "N/A") {
        posters[row.id] = p;
        ok += 1;
      } else {
        miss += 1;
      }
      const plot = parsed.Plot?.trim();
      if (plot && plot !== "N/A") {
        synopses[row.id] = plot.slice(0, 280);
      }
    } else {
      miss += 1;
      if (parsed?.Error && process.env.OMDB_BUNDLE_VERBOSE === "1") {
        console.warn(row.id, parsed.Error);
      }
    }
    await sleep(delayMs);
  }

  emitBundledTs(outPath, posters, synopses);
  console.log(
    `Wrote ${Object.keys(posters).length} posters,`,
    `${Object.keys(synopses).length} synopses →`,
    outPath,
    `(OMDb hits≈${ok}, misses≈${miss})`,
  );
}

void main();
