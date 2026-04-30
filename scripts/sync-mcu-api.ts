/**
 * Fetch MCUAPI and write gitignored snapshots + enrichment preview for local review.
 *
 * Usage: `npm run sync:mcu-api`
 *
 * Optionally: `MCU_API_BASE_URL=https://... npm run sync:mcu-api`
 *
 * Outputs (gitignored *.local.json):
 * - src/data/mcuApi.snapshot.local.json — raw payloads + diagnostics
 * - src/data/mcu.enrichment.preview.local.json — keyed by curated ids (after successful fetch)
 */
import { MCU_TITLES } from "../src/data/mcuTitles.ts";
import { buildCatalogEnrichmentMap } from "../src/services/mcuApi.mapper.ts";
import {
  MCU_API_DEFAULT_BASE,
  fetchMcuMovies,
  fetchMcuTvShows,
} from "../src/services/mcuApi.ts";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

async function main(): Promise<void> {
  const base = process.env.MCU_API_BASE_URL ?? MCU_API_DEFAULT_BASE;

  const [moviesRes, tvRes] = await Promise.all([
    fetchMcuMovies(base),
    fetchMcuTvShows(base),
  ]);

  const outDir = join(__dirname, "..", "src", "data");
  mkdirSync(outDir, { recursive: true });

  const snapshotPath = join(outDir, "mcuApi.snapshot.local.json");

  const fullSnapshot = process.env.MCU_API_FULL_SNAPSHOT === "1";

  writeFileSync(
    snapshotPath,
    JSON.stringify(
      {
        fetchedAt: new Date().toISOString(),
        baseUrl: base,
        moviesFetchOk: moviesRes.ok,
        tvFetchOk: tvRes.ok,
        moviesReason: moviesRes.ok ? undefined : moviesRes.reason,
        tvReason: tvRes.ok ? undefined : tvRes.reason,
        movieCount: moviesRes.ok ? moviesRes.movies.length : 0,
        tvCount: tvRes.ok ? tvRes.shows.length : 0,
        moviesPreview: moviesRes.ok ? moviesRes.movies.slice(0, 5) : [],
        tvPreview: tvRes.ok ? tvRes.shows.slice(0, 5) : [],
        movies: fullSnapshot && moviesRes.ok ? moviesRes.movies : undefined,
        tvShows: fullSnapshot && tvRes.ok ? tvRes.shows : undefined,
      },
      null,
      2,
    ),
  );
  console.log("Wrote", snapshotPath);

  const movies = moviesRes.ok ? moviesRes.movies : [];
  const tvShows = tvRes.ok ? tvRes.shows : [];

  if (movies.length + tvShows.length > 0) {
    const enrichment = buildCatalogEnrichmentMap({
      catalog: MCU_TITLES,
      movies,
      tvShows,
    });
    const previewPath = join(outDir, "mcu.enrichment.preview.local.json");
    writeFileSync(previewPath, JSON.stringify(enrichment, null, 2));
    console.log(
      Object.keys(enrichment).length,
      "curated rows received metadata preview →",
      previewPath,
    );
  } else {
    console.error(
      "No dataset returned — enrichment preview skipped. Reasons:",
      !moviesRes.ok ? moviesRes.reason : "",
      !tvRes.ok ? tvRes.reason : "",
    );
    process.exitCode = 1;
  }

  if (!(moviesRes.ok || tvRes.ok)) {
    process.exitCode = 1;
  }
}

void main();
