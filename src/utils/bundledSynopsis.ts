import { MCU_OMDB_SYNOPSES } from "@/data/mcuOmdbBundle.generated";

export function bundledSynopsisForTitle(id: string): string | undefined {
  const s = MCU_OMDB_SYNOPSES[id];
  return typeof s === "string" && s.trim().length > 0 ? s.trim() : undefined;
}
