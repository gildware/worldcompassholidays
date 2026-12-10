import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HotelStay } from "@/components/hotel-single/HotelStay";
import type { HotelListLocation } from "@/components/hotel-list/types";
import type { HotelRoomCard, HotelSingleData, SimilarHotelCard } from "@/components/hotel-single/types";
import { modules } from "@/config/modules";
import { prisma } from "@/lib/db";
import { getUserLocale } from "@/i18n/get-locale";
import { loadCopyMap, loadOwnerCopies, withCatalogCopy, withHotelCopy, withPlaceCopy } from "@/lib/i18n/content";
import { cached } from "@/lib/ttl-cache";
import { formatMoney } from "@/lib/format";
import { getCurrentUser } from "@/lib/auth/session";
import { isFavorited } from "@/lib/favorites";
import { loadHotelCatalog } from "@/lib/catalog-query";
import type { CatalogOption } from "@/lib/catalog";
import { resolveFaqs, resolveTitles } from "@/lib/hotels/labels";
import { mealPlanLabel, propertyTypeLabel } from "@/lib/hotels/options";
import { getHotelSettings } from "@/lib/hotels/settings";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  absoluteUrl,
  breadcrumbNode,
  faqNode,
  graphLd,
  organizationNode,
  pageMetadata,
  plainText,
  privateMetadata,
} from "@/lib/seo";
import { recordCatalogView } from "@/lib/catalog-views";
import { parseJsonArray, type GalleryItem } from "@/lib/tours/json";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const ratingLabels = ["", "Pleasant", "Good", "Very good", "Excellent", "Exceptional"];

function stayDate(daysAhead: number) {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function amenityNames(stored: string, catalog: CatalogOption[]) {
  const resolved = resolveTitles(stored, catalog);
  if (resolved.length > 0) return resolved;
  return parseJsonArray<string>(stored).flatMap((value) => {
    if (typeof value !== "string" || !value) return [];
    const label = value.replace(/^catalog_(hotel|room)_amenity_/, "").replace(/_/g, " ");
    return [label.charAt(0).toUpperCase() + label.slice(1)];
  });
}

function loadHotel(slug: string) {
  return cached(`hotel:${slug}`, 30_000, () =>
    prisma.hotel.findUnique({
      where: { slug },
      include: {
        destination: true,
        rooms: { where: { active: true }, orderBy: { sortOrder: "asc" } },
      },
    }),
  );
}

function loadSimilarHotels() {
  return cached("hotel-similar", 30_000, () =>
    prisma.hotel.findMany({
      where: { published: true },
      include: { destination: { select: { id: true, name: true, summary: true } } },
      orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
      take: 12,
    }),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getUserLocale();
  const loaded = await loadHotel(slug);
  const copy = loaded && locale !== "en" ? (await loadOwnerCopies("hotel", loaded.id))[locale] : undefined;
  const hotel = loaded ? withHotelCopy(loaded, copy) : null;
  if (!hotel?.published) return privateMetadata("Hotel");
  const place = hotel.destination?.name;
  const stars = hotel.starRating > 0 ? `${hotel.starRating}-star ` : "";
  const fallbackTitle = place
    ? `${hotel.name} | ${stars}Hotel in ${place}`.replace(/\s+/g, " ").trim()
    : `${hotel.name} | ${stars}Hotel in India`.replace(/\s+/g, " ").trim();
  return pageMetadata({
    title: hotel.seoTitle.trim() || fallbackTitle,
    description:
      hotel.seoDescription.trim() ||
      hotel.summary.trim() ||
      `${hotel.name}${place ? ` in ${place}` : ""} — rooms, nightly rates, and what is included. Enquire with World Compass Holidays before you pay.`,
    path: `/hotels/${slug}`,
    image: hotel.seoImageUrl || hotel.featuredImageUrl || hotel.imageUrl,
    imageAlt: hotel.name,
    index: hotel.seoIndex,
    type: "article",
  });
}

function one(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function bounded(value: string, min: number, max: number, fallback: number) {
  const number = Number(value);
  return number >= min && number <= max ? number : fallback;
}

export default async function HotelPage({ params, searchParams }: Props) {
  if (!modules.hotels) notFound();
  const { slug } = await params;
  const query = searchParams ? await searchParams : {};

  const locale = await getUserLocale();
  const [loadedHotel, catalog, destinations, user, settings, similarPool] = await Promise.all([
    loadHotel(slug),
    loadHotelCatalog(),
    cached("hotel-detail-places", 30_000, () =>
      prisma.destination.findMany({
        where: { published: true, hotels: { some: { published: true } } },
        select: { id: true, name: true, region: true, country: true, summary: true },
        orderBy: { name: "asc" },
      }),
    ),
    getCurrentUser(),
    getHotelSettings(),
    loadSimilarHotels(),
  ]);
  if (!loadedHotel || !loadedHotel.published) notFound();
  const catalogItems = [
    ...catalog.amenities,
    ...catalog.roomAmenities,
    ...catalog.features,
    ...catalog.faqs,
  ];
  const [hotelCopyMap, catalogCopies, placeCopies] = await Promise.all([
    loadCopyMap("hotel", [loadedHotel.id, ...similarPool.map((item) => item.id)], locale),
    loadCopyMap(
      "catalog",
      catalogItems.map((item) => item.id),
      locale,
    ),
    loadCopyMap(
      "destination",
      [
        ...destinations.map((place) => place.id),
        ...(loadedHotel.destination ? [loadedHotel.destination.id] : []),
      ],
      locale,
    ),
  ]);
  const spokenCatalog = {
    amenities: withCatalogCopy(catalog.amenities, catalogCopies),
    roomAmenities: withCatalogCopy(catalog.roomAmenities, catalogCopies),
    features: withCatalogCopy(catalog.features, catalogCopies),
    faqs: withCatalogCopy(catalog.faqs, catalogCopies),
  };
  const hotel = withHotelCopy(loadedHotel, hotelCopyMap.get(loadedHotel.id));
  recordCatalogView("hotel", hotel.id);
  const saved = user?.scope === "customer" ? await isFavorited(user.id, "hotel", hotel.id) : false;

  const similarRows = similarPool.filter((row) => row.id !== hotel.id).slice(0, 8);

  const gallery = parseJsonArray<GalleryItem>(hotel.galleryJson).flatMap((item) =>
    item?.url ? [item.url] : [],
  );
  const images = [...new Set([hotel.imageUrl, hotel.featuredImageUrl, ...gallery].filter(Boolean))];
  const amenities = amenityNames(hotel.amenitiesJson, spokenCatalog.amenities);
  const faqs = resolveFaqs(hotel.faqsJson, spokenCatalog.faqs);
  const freeCancellation = /free cancellation/i.test(hotel.cancellationPolicy);
  const mapUrl =
    hotel.mapLat && hotel.mapLng
      ? `https://www.google.com/maps?q=${encodeURIComponent(`${hotel.mapLat},${hotel.mapLng}`)}`
      : "";

  const galleryPhotos = [...new Set(gallery.filter(Boolean))];
  const roomPhotoPool = galleryPhotos.length > 0 ? galleryPhotos : images;
  const usedRoomPhotos = new Set<string>();
  const rooms: HotelRoomCard[] = hotel.rooms.map((room, index) => {
    const features = [
      ...resolveTitles(room.featuresJson, spokenCatalog.features),
      ...resolveTitles(room.amenitiesJson, spokenCatalog.roomAmenities),
    ];
    const own = room.imageUrl.trim();
    const photo = own
      ? own
      : roomPhotoPool.find((url) => !usedRoomPhotos.has(url)) ||
        roomPhotoPool[index % Math.max(roomPhotoPool.length, 1)] ||
        "/img/general/map.svg";
    usedRoomPhotos.add(photo);
    return {
      id: room.id,
      name: room.name,
      image: photo,
      images: [photo],
      occupancy: room.occupancy,
      sizeSqm: room.sizeSqm,
      bedLabel: room.bedType ? `1 ${room.bedType.toLowerCase()} bed` : "",
      summary: room.summary,
      price: room.pricePerNight,
      currency: hotel.currency || "INR",
      quantity: room.quantity,
      meal: mealPlanLabel(room.mealPlan),
      features,
      freeCancellation,
      cancellation: hotel.cancellationPolicy,
    };
  });

  const similar: SimilarHotelCard[] = similarRows.map((row) => {
    const item = withHotelCopy(row, hotelCopyMap.get(row.id));
    const place = item.destination ? withPlaceCopy(item.destination, placeCopies.get(item.destination.id)) : null;
    return {
    id: item.id,
    slug: item.slug,
    name: item.name,
    location: place?.name ?? "",
    image: item.featuredImageUrl || item.imageUrl || "/img/general/map.svg",
    priceLabel: formatMoney(item.priceFrom, item.currency || "INR", locale),
    score: item.starRating > 0 ? item.starRating.toFixed(1) : "",
    scoreLabel: ratingLabels[item.starRating] ?? "",
  };
  });

  const locations: HotelListLocation[] = destinations.map((destination) => {
    const place = withPlaceCopy(destination, placeCopies.get(destination.id));
    return {
    id: place.id,
    name: place.name,
    address: [place.region, place.country].filter(Boolean).join(", "),
    };
  });

  const data: HotelSingleData = {
    id: hotel.id,
    name: hotel.name,
    slug: hotel.slug,
    location: hotel.destination
      ? withPlaceCopy(hotel.destination, placeCopies.get(hotel.destination.id)).name
      : "",
    destinationHref: hotel.destination ? `/destinations/${hotel.destination.slug}` : "/hotels",
    address: hotel.address,
    summary: hotel.summary,
    description: hotel.description,
    stars: hotel.starRating,
    scoreLabel: ratingLabels[hotel.starRating] ?? "",
    priceLabel: formatMoney(hotel.priceFrom, hotel.currency || "INR", locale),
    images: images.length > 0 ? images : ["/img/general/map.svg"],
    mapUrl,
    mapLat: hotel.mapLat,
    mapLng: hotel.mapLng,
    mapZoom: hotel.mapZoom,
    amenities,
    checkIn: hotel.checkIn || "2:00 PM",
    checkOut: hotel.checkOut || "11:00 AM",
    cancellation: hotel.cancellationPolicy,
    houseRules: hotel.houseRules,
    propertyType: propertyTypeLabel(hotel.propertyType),
    roomCount: hotel.rooms.reduce((sum, room) => sum + Math.max(1, room.quantity), 0),
    faqs:
      faqs.length > 0
        ? faqs
        : [
            {
              title: "What time is check-in?",
              content: `Check-in from ${hotel.checkIn || "2:00 PM"} and check-out until ${hotel.checkOut || "11:00 AM"}.`,
            },
          ],
    rooms,
    similar,
    locations,
  };

  const path = `/hotels/${hotel.slug}`;
  const description =
    hotel.seoDescription.trim() ||
    hotel.summary.trim() ||
    plainText(hotel.description) ||
    `${hotel.name}${hotel.destination?.name ? ` in ${hotel.destination.name}` : ""}.`;
  const addressCountry = hotel.destination?.country
    ? hotel.destination.country === "India"
      ? "IN"
      : hotel.destination.country
    : "";

  return (
    <>
      <JsonLd
        data={graphLd([
          organizationNode(),
          breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Hotels", path: "/hotels" },
            ...(hotel.destination
              ? [{ name: hotel.destination.name, path: `/destinations/${hotel.destination.slug}` }]
              : []),
            { name: hotel.name, path },
          ]),
          faqNode(data.faqs),
          {
            "@type": "Hotel",
            name: hotel.name,
            description,
            url: absoluteUrl(path),
            image: data.images.map((image) => absoluteUrl(image)),
            ...(hotel.starRating > 0
              ? {
                  starRating: {
                    "@type": "Rating",
                    ratingValue: String(hotel.starRating),
                    bestRating: "5",
                  },
                }
              : {}),
            ...(hotel.address.trim() || hotel.destination?.name || addressCountry
              ? {
                  address: {
                    "@type": "PostalAddress",
                    ...(hotel.address.trim() ? { streetAddress: hotel.address.trim() } : {}),
                    ...(hotel.destination?.name ? { addressLocality: hotel.destination.name } : {}),
                    ...(addressCountry ? { addressCountry } : {}),
                  },
                }
              : {}),
            ...(hotel.priceFrom > 0
              ? { priceRange: formatMoney(hotel.priceFrom, hotel.currency || "INR", locale) }
              : {}),
          },
        ])}
      />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,560;9..144,650&family=Outfit:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <HotelStay
        hotel={data}
        saved={saved}
        customer={user?.scope === "customer" ? { name: user.name, email: user.email, phone: user.phone } : null}
        defaultCheckIn={/^\d{4}-\d{2}-\d{2}$/.test(one(query.in)) ? one(query.in) : stayDate(0)}
        defaultCheckOut={/^\d{4}-\d{2}-\d{2}$/.test(one(query.out)) ? one(query.out) : stayDate(1)}
        defaultAdults={bounded(one(query.adults), 1, 8, 2)}
        defaultChildren={bounded(one(query.children), 0, 6, 0)}
        defaultRooms={bounded(one(query.rooms), 1, 4, 1)}
        taxEnabled={settings.taxEnabled}
      />
    </>
  );
}
