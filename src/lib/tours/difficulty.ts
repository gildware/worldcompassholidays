export const TOUR_DIFFICULTIES = ["easy", "moderate", "challenging"] as const;

export type TourDifficulty = (typeof TOUR_DIFFICULTIES)[number];

export const TOUR_DIFFICULTY_OPTIONS: { value: TourDifficulty; label: string }[] =
  [
    { value: "easy", label: "Easy" },
    { value: "moderate", label: "Moderate" },
    { value: "challenging", label: "Challenging" },
  ];

/** Older tour copy used "difficult" for the same level as "challenging". */
export function normalizeTourDifficulty(value: unknown): TourDifficulty {
  const raw = String(value ?? "")
    .trim()
    .toLowerCase();
  if (raw === "easy") return "easy";
  if (
    raw === "challenging" ||
    raw === "difficult" ||
    raw === "hard" ||
    raw.includes("challeng") ||
    raw.includes("difficult")
  ) {
    return "challenging";
  }
  return "moderate";
}
