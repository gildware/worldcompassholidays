export const kashmirNewYearPath = "/kashmir-new-year-2027";

/** Campaign desk for this landing page. */
export const kashmirNewYearWhatsAppDigits = "919906615998";
export const kashmirNewYearWhatsAppDisplay = "+91 99066 15998";

export const kashmirNewYearWindow = {
  label: "28 December 2026 – 5 January 2027",
  arrival: "2026-12-28",
} as const;

export function inr(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function kashmirNewYearWhatsAppText(input: {
  packageTitle?: string;
  travelDate?: string;
  adults?: string;
  children?: string;
  nights?: string;
}) {
  const lines = [
    "Hello World Compass Holidays, I want the Kashmir New Year 2027 trip.",
    input.packageTitle ? `Package: ${input.packageTitle}` : "Package: help me choose",
    `Travel date: ${input.travelDate || kashmirNewYearWindow.label}`,
    input.adults ? `Adults: ${input.adults}` : "",
    input.children ? `Children: ${input.children}` : "",
    input.nights ? `Nights: ${input.nights}` : "",
    "Please send the itinerary and the confirmed price for these dates.",
  ];
  return lines.filter(Boolean).join("\n");
}

export function kashmirNewYearWhatsAppLink(text: string) {
  return `https://wa.me/${kashmirNewYearWhatsAppDigits}?text=${encodeURIComponent(text)}`;
}
