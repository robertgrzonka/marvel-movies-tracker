import { MCU_OMDB_POSTERS } from "@/data/mcuOmdbBundle.generated";
import type { McuTitle } from "@/types/mcu";

/** Committed OMDb (IMDb-linked) snapshots, then curated catalog `posterUrl`. */
export function resolvePosterUrl(
  title: Pick<McuTitle, "id" | "posterUrl">,
): string | undefined {
  const u = MCU_OMDB_POSTERS[title.id] ?? title.posterUrl;
  return typeof u === "string" && u.length > 0 ? u : undefined;
}
