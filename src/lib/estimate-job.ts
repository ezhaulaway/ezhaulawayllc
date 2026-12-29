export const ACCESS_OPTIONS = [
  { id: "ground", label: "Ground floor" },
  { id: "stairs", label: "Stairs" },
  { id: "long-carry", label: "Long carry" },
] as const;

export const PLACEMENT_OPTIONS = [
  { id: "inside", label: "Inside" },
  { id: "curbside", label: "Curbside" },
] as const;

export const MATERIAL_OPTIONS = [
  { id: "household", label: "Household junk" },
  { id: "wood", label: "Wood / flooring / siding" },
  { id: "heavy", label: "Heavy material" },
] as const;

export const MATTRESS_OPTIONS = [
  { id: "twin", label: "Twin / twin XL" },
  { id: "full", label: "Full" },
  { id: "queen", label: "Queen" },
  { id: "king", label: "King / cal king" },
] as const;

export const FREON_OPTIONS = [
  { id: "fridge", label: "Fridge" },
  { id: "freezer", label: "Freezer" },
  { id: "ac", label: "AC unit" },
] as const;

export type EstimateJobDetails = {
  access?: (typeof ACCESS_OPTIONS)[number]["id"];
  placement?: (typeof PLACEMENT_OPTIONS)[number]["id"];
  material?: (typeof MATERIAL_OPTIONS)[number]["id"];
  mattress?: (typeof MATTRESS_OPTIONS)[number]["id"];
  freonAppliance?: (typeof FREON_OPTIONS)[number]["id"];
};

const ACCESS_LABEL: Record<string, string> = Object.fromEntries(
  ACCESS_OPTIONS.map((option) => [option.id, option.label]),
);
const PLACEMENT_LABEL: Record<string, string> = Object.fromEntries(
  PLACEMENT_OPTIONS.map((option) => [option.id, option.label]),
);
const MATERIAL_LABEL: Record<string, string> = Object.fromEntries(
  MATERIAL_OPTIONS.map((option) => [option.id, option.label]),
);
const MATTRESS_LABEL: Record<string, string> = Object.fromEntries(
  MATTRESS_OPTIONS.map((option) => [option.id, option.label]),
);
const FREON_LABEL: Record<string, string> = Object.fromEntries(
  FREON_OPTIONS.map((option) => [option.id, option.label]),
);

export function hasJobDetails(details: EstimateJobDetails | undefined): boolean {
  if (!details) return false;
  return Boolean(
    details.access ||
    details.placement ||
    details.material ||
    details.mattress ||
    details.freonAppliance,
  );
}

/** Plain sentences the estimator and the saved lead both receive. */
export function formatJobDetails(details: EstimateJobDetails | undefined): string {
  if (!details || !hasJobDetails(details)) return "";
  const lines: string[] = [];
  if (details.access) lines.push(`Access: ${ACCESS_LABEL[details.access] ?? details.access}`);
  if (details.placement) {
    lines.push(`Pickup: ${PLACEMENT_LABEL[details.placement] ?? details.placement}`);
  }
  if (details.material) {
    lines.push(`Material: ${MATERIAL_LABEL[details.material] ?? details.material}`);
  }
  if (details.mattress) {
    lines.push(`Mattress: ${MATTRESS_LABEL[details.mattress] ?? details.mattress}`);
  }
  if (details.freonAppliance) {
    lines.push(`Freon appliance: ${FREON_LABEL[details.freonAppliance] ?? details.freonAppliance}`);
  }
  return lines.join("\n");
}

export function composeEstimateDescription(
  description: string,
  details: EstimateJobDetails | undefined,
  photoCount: number,
): string {
  const note = description.trim();
  const detailsText = formatJobDetails(details);
  const alreadyHasDetails = detailsText.length > 0 && note.includes(detailsText);
  const parts = [
    note ||
      (photoCount > 0
        ? "No written description. Estimate from the photos and the job details."
        : ""),
    alreadyHasDetails ? "" : detailsText,
  ].filter(Boolean);
  return parts.join("\n\n").slice(0, 2000);
}
