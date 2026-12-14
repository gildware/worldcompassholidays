import { theme } from "@/config/theme";
import { kashmirTours, type KashmirTour } from "@/lib/demo/kashmir-tours";
import { tourFamilySnowGulmargSpecial } from "@/lib/demo/tours/family-snow-gulmarg-special";
import { kashmirNewYearPath, kashmirNewYearWindow } from "@/lib/kashmir-new-year-message";

const placeNames: Record<string, string> = {
  srinagar: "Srinagar",
  gulmarg: "Gulmarg",
  pahalgam: "Pahalgam",
  sonamarg: "Sonamarg",
  tangmarg: "Tangmarg",
  doodhpathri: "Doodhpathri",
};

const dayPhotoCount: Record<string, number> = {
  "winter-white-gulmarg": 4,
  "kashmir-snow-tour": 5,
  "winter-honeymoon-circuit": 6,
  "family-snow-gulmarg-special": 4,
};

export type KashmirNewYearDay = {
  dayNumber: number;
  title: string;
  image: string;
  imageAlt: string;
  activities: string;
  stay: string;
  travel: string;
};

export type KashmirNewYearPackage = {
  slug: string;
  title: string;
  durationLabel: string;
  nights: number;
  destinations: string[];
  priceFrom: number;
  hotelCategory: string;
  inclusions: string[];
  exclusions: string[];
  image: string;
  imageAlt: string;
  popular: boolean;
  days: KashmirNewYearDay[];
};

export type KashmirNewYearLanding = {
  path: string;
  travelWindow: string;
  suggestedArrival: string;
  startingPrice: number;
  packages: KashmirNewYearPackage[];
  experiences: {
    name: string;
    text: string;
    image: string;
    imageAlt: string;
  }[];
  faqs: { title: string; content: string }[];
  why: { title: string; text: string }[];
};

function tourBySlug(slug: string) {
  const tour = kashmirTours.find((item) => item.slug === slug);
  if (!tour) throw new Error(`Missing Kashmir tour ${slug}`);
  return tour;
}

function places(slugs: string[]) {
  const names: string[] = [];
  for (const slug of slugs) {
    const name = placeNames[slug];
    if (name && !names.includes(name)) names.push(name);
  }
  return names;
}

function dayImage(slug: string, dayNumber: number) {
  const count = dayPhotoCount[slug] ?? 0;
  if (dayNumber <= count) return `/uploads/tours/${slug}-d${dayNumber}.jpg`;
  return `/uploads/tours/${slug}-cover.jpg`;
}

function dayLines(description: string) {
  return description
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function stayLine(description: string) {
  const lines = dayLines(description);
  return (
    lines.find((item) => /overnight/i.test(item)) ||
    lines.find((item) => /hotel|houseboat|check in/i.test(item)) ||
    "The hotel for this night is named on your quote."
  );
}

function travelLine(description: string, stay: string) {
  const line = dayLines(description).find(
    (item) => item !== stay && /airport|drive|transfer|descend|return/i.test(item),
  );
  return line || "No separate transfer is listed for this day.";
}

function toDays(slug: string, days: { dayNumber: number; title: string; description: string }[]): KashmirNewYearDay[] {
  return days.map((day) => ({
    dayNumber: day.dayNumber,
    title: day.title,
    image: dayImage(slug, day.dayNumber),
    imageAlt: `${day.title}, day ${day.dayNumber}`,
    activities: day.description.replace(/\s*\n\s*/g, " ").trim(),
    stay: stayLine(day.description),
    travel: travelLine(day.description, stayLine(day.description)),
  }));
}

function fromCatalog(tour: KashmirTour, hotelCategory: string, popular = false): KashmirNewYearPackage {
  return {
    slug: tour.slug,
    title: tour.title,
    durationLabel: tour.durationLabel,
    nights: tour.durationNights,
    destinations: places(tour.destinationSlugs),
    priceFrom: tour.priceFrom,
    hotelCategory,
    inclusions: tour.includes,
    exclusions: tour.excludes,
    image: `/uploads/tours/${tour.slug}-cover.jpg`,
    imageAlt: tour.title,
    popular,
    days: toDays(tour.slug, tour.days),
  };
}

function familyPackage(): KashmirNewYearPackage {
  const tour = tourFamilySnowGulmargSpecial;
  const stayMatch = tour.content.descriptionHtml.match(/<strong>Stays:<\/strong>\s*([^<]+)/i);
  const days = tour.itinerary.days.map((day) => {
    const description = [day.morning, day.afternoon, day.evening].filter(Boolean).join("\n");
    return { dayNumber: day.dayNumber, title: day.title, description };
  });
  return {
    slug: tour.slug,
    title: tour.general.title,
    durationLabel: tour.general.durationLabel,
    nights: tour.general.durationNights,
    destinations: places(tour.itinerary.destinationSlugs),
    priceFrom: tour.pricing.priceFrom,
    hotelCategory: stayMatch?.[1]?.replace(/\s+/g, " ").trim() || "Named on your quote",
    inclusions: tour.details.includeTitles,
    exclusions: tour.details.excludeTitles,
    image: `/uploads/${tour.images.cover}`,
    imageAlt: tour.general.title,
    popular: false,
    days: toDays(tour.slug, days),
  };
}

function buildPackages(): KashmirNewYearPackage[] {
  const winterWhite = tourBySlug("winter-white-gulmarg");
  const snow = tourBySlug("kashmir-snow-tour");
  const honeymoon = tourBySlug("winter-honeymoon-circuit");
  return [
    fromCatalog(
      winterWhite,
      winterWhite.stays?.join(" · ") || "Heated hotels named on your quote",
      true,
    ),
    fromCatalog(snow, snow.includes.find((item) => /heated stay/i.test(item)) || "Heated stays named on your quote"),
    fromCatalog(
      honeymoon,
      honeymoon.includes.find((item) => /heated room/i.test(item)) || "Heated rooms named on your quote",
    ),
    familyPackage(),
  ];
}

const packages = buildPackages();
const popular = packages.find((item) => item.popular) ?? packages[0];
const startingPrice = Math.min(...packages.map((item) => item.priceFrom));

const inclusionSummary = popular.inclusions.slice(0, 4).join("; ");

export const kashmirNewYearLanding: KashmirNewYearLanding = {
  path: kashmirNewYearPath,
  travelWindow: kashmirNewYearWindow.label,
  suggestedArrival: kashmirNewYearWindow.arrival,
  startingPrice,
  packages,
  experiences: [
    {
      name: "Gulmarg",
      text: "Snow on the meadow, the Gulmarg Gondola, and mountain views above the pines. Phase II toward Apharwat closes in high wind.",
      image: "/uploads/tours/winter-white-gulmarg-cover.jpg",
      imageAlt: "Snow-covered Gulmarg meadow and pines",
    },
    {
      name: "Pahalgam",
      text: "Snow-quiet Lidder Valley forests and riverside evenings. Higher points such as Aru and Betaab depend on the road that week.",
      image: "/uploads/tours/winter-honeymoon-circuit-d4.jpg",
      imageAlt: "Winter landscape on the Pahalgam day of the valley circuit",
    },
    {
      name: "Srinagar",
      text: "Dal Lake, a shikara hour where the itinerary lists it, and heated houseboats or hotels for the city nights.",
      image: "/uploads/tours/kashmir-snow-tour-d1.jpg",
      imageAlt: "Srinagar arrival day on the Kashmir snow tour",
    },
    {
      name: "Sonamarg",
      text: "High Himalayan winter country on the Sindh. The road is checked before the day; a closed road is swapped for a place that is open.",
      image: "/uploads/tours/kashmir-snow-tour-d4.jpg",
      imageAlt: "Sonamarg day on the Kashmir snow tour",
    },
  ],
  why: [
    {
      title: "Local Kashmir travel expertise",
      text: "World Compass Holidays keeps a Kashmir desk in Beehama, Ganderbal, for the valley and the high roads.",
    },
    {
      title: "Handpicked hotels",
      text: "Each package names the hotel category, or a similar property if that date is sold out. The name is confirmed in writing before you pay.",
    },
    {
      title: "Personalised travel planning",
      text: "Change the nights, the hotels, or a valley day in the enquiry. The revised price is on the quote before anything is booked.",
    },
    {
      title: "Reliable transportation coordination",
      text: "A private cab covers Srinagar airport and the days on your itinerary. The Winter White Gulmarg package uses a winter-equipped vehicle, with chains where the road needs them.",
    },
    {
      title: "Dedicated customer assistance",
      text: `Message the Kashmir desk on WhatsApp if a road closes, a hotel changes, or a pickup slips. You can also call ${theme.contact.phone}.`,
    },
    {
      title: "Transparent package information",
      text: "The starting rate, inclusions, and exclusions on this page come from the published winter catalog. The written quote is the price you accept. Nothing is charged here.",
    },
  ],
  faqs: [
    {
      title: "Is snowfall guaranteed?",
      content:
        "No. December to March is the snow window, and Gulmarg usually holds snow then, but a storm, a closed road, or wind can change the day. Gondola Phase II closes in high wind. If a road is shut, that day is moved to a place that is open.",
    },
    {
      title: "What is the best time to visit Kashmir?",
      content: `For snow, December to March. This page is for New Year week, ${kashmirNewYearWindow.label}. Gulmarg is the surest snow. Sonamarg and the higher Pahalgam points depend on the road that week.`,
    },
    {
      title: "What is included in the package?",
      content: `Each card lists its own inclusions. On ${popular.title}, that includes ${inclusionSummary}. Flights, the Gulmarg Gondola, lunch, and local union cabs or ponies are excluded unless your quote says otherwise.`,
    },
    {
      title: "Can the itinerary be customised?",
      content:
        "Yes. Tell us the nights, hotels, or places you want changed in the form or on WhatsApp. The quote shows the new price before you pay.",
    },
    {
      title: "Are flights included?",
      content:
        "No. Flights are not in these package prices. A fare can be added only when the quote names the airline and the airline’s change rule.",
    },
    {
      title: "How much advance payment is required?",
      content:
        "Nothing is paid on this page. After you accept a written quote, we tell you the amount and how to pay. The booking stands when we confirm that the payment has reached us. Sending an enquiry is free.",
    },
    {
      title: "What is the cancellation policy?",
      content: `An enquiry can be dropped at any time. There is nothing to refund, because an enquiry is not a payment. After you accept a quote, the cancellation rule is the one written on that quote. Write to ${theme.contact.email} or WhatsApp the desk, and keep the reply.`,
    },
    {
      title: "How can I confirm my booking?",
      content:
        "Send the form or WhatsApp your dates. The desk replies with a written quote. The booking stands when we confirm that the payment on that quote has reached us.",
    },
  ],
};

export function kashmirNewYearPackage(slug: string) {
  return kashmirNewYearLanding.packages.find((item) => item.slug === slug) ?? null;
}
