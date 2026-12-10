import { prisma } from "@/lib/db";

export function isPlaceholderImage(url: string | null | undefined) {
  const value = (url || "").trim();
  return !value || value.includes("seed-kashmir") || /\.svg(?:$|\?)/i.test(value);
}

export function firstRealPhoto(urls: Array<string | null | undefined>) {
  return urls.find((url) => url && !isPlaceholderImage(url)) || "";
}

export type TourCoverage = {
  tourIds: Set<string>;
  imageUrl: string;
};

export async function loadTourCoverage() {
  const tours = await prisma.tour.findMany({
    where: { published: true },
    select: {
      id: true,
      destinationId: true,
      imageUrl: true,
      featuredImageUrl: true,
      destinationLinks: { select: { destinationId: true } },
    },
  });

  const byDestination = new Map<string, TourCoverage>();
  const touch = (destinationId: string | null, tour: (typeof tours)[number]) => {
    if (!destinationId) return;
    let row = byDestination.get(destinationId);
    if (!row) {
      row = { tourIds: new Set(), imageUrl: "" };
      byDestination.set(destinationId, row);
    }
    row.tourIds.add(tour.id);
    if (!row.imageUrl) {
      row.imageUrl = firstRealPhoto([tour.featuredImageUrl, tour.imageUrl]);
    }
  };

  for (const tour of tours) {
    touch(tour.destinationId, tour);
    for (const link of tour.destinationLinks) touch(link.destinationId, tour);
  }

  return byDestination;
}

export function placePhoto(imageUrl: string, coverage?: TourCoverage) {
  return firstRealPhoto([imageUrl, coverage?.imageUrl]) || imageUrl || "";
}

export function propertyLine(counts: { hotels: number; tours: number; vehicles: number }) {
  const total = counts.hotels + counts.tours + counts.vehicles;
  if (total <= 0) return "Listings coming soon";
  return `${total.toLocaleString("en-US")} ${total === 1 ? "property" : "properties"}`;
}
