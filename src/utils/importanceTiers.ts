import type { McuImportance } from "@/types/mcu";

const TIERS: readonly McuImportance[] = [
  "essential",
  "recommended",
  "optional",
];

const ORDER: Record<McuImportance, number> = {
  essential: 0,
  recommended: 1,
  optional: 2,
};

const LABELS: Record<McuImportance, string> = {
  essential: "Essential",
  recommended: "Recommended",
  optional: "Optional",
};

/** Empty selection = full catalog. All three tiers = full catalog summary label. */
export function importanceTiersSummary(
  selected: readonly McuImportance[],
): string {
  if (selected.length === 0 || new Set(selected).size >= TIERS.length) {
    return "All tiers";
  }
  const unique = [...new Set(selected)].sort((a, b) => ORDER[a] - ORDER[b]);
  return unique.map((t) => LABELS[t]).join(" · ");
}
