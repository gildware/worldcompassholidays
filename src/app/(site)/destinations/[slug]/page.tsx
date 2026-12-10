import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import CallToActions from "@/components/common/CallToActions";
import {
  CarCards,
  CategoryPills,
  DestinationHeroGallery,
  HotelCards,
  NearbyDestinations,
  TopSights,
  TourCards,
} from "@/components/destinations/single/widgets";
import { MapEmbed } from "@/components/site/MapEmbed";
import { modules } from "@/config/modules";
import { isPlaceholderImage, loadTourCoverage, placePhoto, propertyLine } from "@/lib/destination-coverage";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/format";
import { mapApiKey } from "@/lib/map-key";
import { parseMapPoint } from "@/lib/maps";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  absoluteUrl,
  breadcrumbNode,
  clipText,
  graphLd,
  organizationNode,
  pageMetadata,
  plainText,
  privateMetadata,
} from "@/lib/seo";
import { parseJsonArray, type GalleryItem } from "@/lib/tours/json";
import { getUserLocale } from "@/i18n/get-locale";
import {
  loadCopyMap,
  loadOwnerCopies,
  translated,
  withHotelCopy,
  withNameCopy,
  withPlaceCopy,
  withTourCopy,
  withVehicleCopy,
} from "@/lib/i18n/content";
import "@/styles/destination-page.css";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getUserLocale();
  const loaded = await prisma.destination.findUnique({
    where: { slug },
    select: { id: true, name: true, summary: true, region: true, country: true, imageUrl: true, published: true },
  });
  const copy = loaded && locale !== "en" ? (await loadOwnerCopies("destination", loaded.id))[locale] : undefined;
  const destination = loaded ? withPlaceCopy(loaded, copy) : null;
  if (!destination?.published) return privateMetadata("Destination");
  const place = [destination.region, destination.country].filter(Boolean).join(", ");
  const description =
    clipText(destination.summary, 158) ||
    `Plan ${destination.name} trips with World Compass Holidays — tours, hotels, and car or bike rentals${place ? ` in ${place}` : ""}. Quotes before you pay.`;
  return pageMetadata({
    title: `${destination.name} Tours, Hotels & Rentals`,
    description,
    path: `/destinations/${slug}`,
    image: destination.imageUrl,
    imageAlt: destination.name,
    keywords: [
      `${destination.name} tours`,
      `${destination.name} hotels`,
      `${destination.name} travel`,
      destination.region,
      destination.country,
    ].filter(Boolean),
  });
}

function slideImages(...groups: Array<string | GalleryItem[] | undefined>) {
  const urls: string[] = [];
  for (const group of groups) {
    if (!group) continue;
    if (typeof group === "string") {
      if (group) urls.push(group);
      continue;
    }
    for (const item of group) {
      if (item?.url) urls.push(item.url);
    }
  }
  return [...new Set(urls)];
}

export default async function DestinationPage({ params }: Props) {
  const { slug } = await params;
  const locale = await getUserLocale();
  const loadedPlace = await prisma.destination.findUnique({
    where: { slug },
    include: {
      parent: { select: { id: true, name: true, slug: true, published: true } },
      children: {
        where: { published: true },
        orderBy: { name: "asc" },
      },
      tours: { where: { published: true }, orderBy: { title: "asc" } },
      hotels: { where: { published: true }, orderBy: { name: "asc" } },
      vehicles: {
        where: { published: true },
        orderBy: { name: "asc" },
        include: {
          images: { orderBy: { sortOrder: "asc" } },
          transmission: { select: { id: true, name: true } },
        },
      },
      busRoutes: { where: { published: true }, orderBy: { name: "asc" } },
    },
  });

  if (!loadedPlace || !loadedPlace.published) notFound();
  const placeCopy = locale === "en" ? undefined : (await loadOwnerCopies("destination", loadedPlace.id))[locale];
  const destination = withPlaceCopy(loadedPlace, placeCopy);
  const [hotelCopies, vehicleCopies, childCopies, parentCopies, configCopies, routeCopies] = await Promise.all([
    loadCopyMap(
      "hotel",
      loadedPlace.hotels.map((hotel) => hotel.id),
      locale,
    ),
    loadCopyMap(
      "vehicle",
      loadedPlace.vehicles.map((vehicle) => vehicle.id),
      locale,
    ),
    loadCopyMap(
      "destination",
      loadedPlace.children.map((child) => child.id),
      locale,
    ),
    loadCopyMap("destination", loadedPlace.parent ? [loadedPlace.parent.id] : [], locale),
    loadCopyMap(
      "rentalConfig",
      loadedPlace.vehicles.flatMap((vehicle) => (vehicle.transmission ? [vehicle.transmission.id] : [])),
      locale,
    ),
    loadCopyMap(
      "busRoute",
      loadedPlace.busRoutes.map((route) => route.id),
      locale,
    ),
  ]);
  const parentName = loadedPlace.parent
    ? withPlaceCopy({ ...loadedPlace.parent, summary: "" }, parentCopies.get(loadedPlace.parent.id)).name
    : "";

  const linkedTours = await prisma.tour.findMany({
    where: {
      published: true,
      destinationLinks: { some: { destinationId: destination.id } },
      NOT: { destinationId: destination.id },
    },
    orderBy: { title: "asc" },
  });
  const tourCopies = await loadCopyMap(
    "tour",
    [...destination.tours, ...linkedTours].map((tour) => tour.id),
    locale,
  );
  const tours = [...destination.tours, ...linkedTours]
    .map((tour) => withTourCopy(tour, tourCopies.get(tour.id)))
    .sort((a, b) => a.title.localeCompare(b.title));

  const nearbyWhere = [
    ...(loadedPlace.region ? [{ region: loadedPlace.region }] : []),
    ...(loadedPlace.parentId ? [{ parentId: loadedPlace.parentId }, { id: loadedPlace.parentId }] : []),
    ...(!loadedPlace.region && loadedPlace.country ? [{ country: loadedPlace.country }] : []),
  ];
  const [nearbyRows, coverage] = await Promise.all([
    nearbyWhere.length
      ? prisma.destination.findMany({
          where: {
            published: true,
            NOT: { id: destination.id },
            OR: nearbyWhere,
          },
          orderBy: [{ popular: "desc" }, { name: "asc" }],
          take: 12,
          include: {
            _count: {
              select: {
                hotels: { where: { published: true } },
                vehicles: { where: { published: true } },
              },
            },
          },
        })
      : Promise.resolve([]),
    loadTourCoverage(),
  ]);
  const nearbyCopies = await loadCopyMap(
    "destination",
    nearbyRows.map((row) => row.id),
    locale,
  );
  const nearby = nearbyRows.map((row) => ({
    slug: row.slug,
    name: withPlaceCopy(row, nearbyCopies.get(row.id)).name,
    imageUrl: placePhoto(row.imageUrl, coverage.get(row.id)),
    meta: propertyLine({
      hotels: row._count.hotels,
      tours: coverage.get(row.id)?.tourIds.size ?? 0,
      vehicles: row._count.vehicles,
    }),
  }));

  const apiKey = mapApiKey();
  const mapPoint = parseMapPoint(
    destination.mapLat,
    destination.mapLng,
    destination.mapZoom,
  );
  const cars = destination.vehicles.filter((vehicle) => vehicle.kind === "car");
  const bikes = destination.vehicles.filter((vehicle) => vehicle.kind === "bike");
  const placeLabel = [destination.region, destination.country].filter(Boolean).join(", ");
  const galleryItems = parseJsonArray<GalleryItem>(destination.galleryJson);
  const placeholderCover = isPlaceholderImage(destination.imageUrl);
  const destinationPhotos = slideImages(
    placeholderCover ? "" : destination.imageUrl,
    placeholderCover ? [] : galleryItems,
    ...(placeholderCover
      ? tours.flatMap((tour) => [
          tour.featuredImageUrl,
          tour.imageUrl,
          parseJsonArray<GalleryItem>(tour.galleryJson),
        ])
      : []),
  );

  const categories = [
    modules.hotels && destination.hotels.length
      ? { href: "#hotels", icon: "icon-bed", name: "Hotel" }
      : null,
    modules.tours && tours.length
      ? { href: "#tours", icon: "icon-destination", name: "Tour" }
      : null,
    destination.children.length
      ? { href: "#sights", icon: "icon-ski", name: "Sights" }
      : null,
    modules.cars && cars.length
      ? { href: "#cars", icon: "icon-car", name: "Car" }
      : null,
    modules.bikes && bikes.length
      ? { href: "#bikes", icon: "icon-speedometer", name: "Bike" }
      : null,
    modules.buses && destination.busRoutes.length
      ? { href: "#buses", icon: "icon-tickets", name: "Bus" }
      : null,
  ].filter((item): item is { href: string; icon: string; name: string } => Boolean(item));

  const crumbs = [
    { href: "/destinations", label: "Destinations" },
    destination.parent?.published
      ? { href: `/destinations/${destination.parent.slug}`, label: parentName }
      : { href: "/destinations", label: destination.country },
    { href: "", label: destination.name },
  ];

  const placeLine = [destination.region, destination.country].filter(Boolean).join(", ");

  return (
    <div className="worldcompassholiday-page destination-page">
      <JsonLd
        data={graphLd([
          organizationNode(),
          breadcrumbNode(
            crumbs.map((crumb) => ({
              name: crumb.label,
              path: crumb.href || `/destinations/${destination.slug}`,
            })),
          ),
          {
            "@type": "TouristDestination",
            name: destination.name,
            description: plainText(destination.summary) || `Tours, hotels, and rentals in ${destination.name}.`,
            url: absoluteUrl(`/destinations/${destination.slug}`),
            image: destinationPhotos.map((url) => absoluteUrl(url)),
            ...(placeLine
              ? { containedInPlace: { "@type": "Place", name: placeLine } }
              : {}),
          },
        ])}
      />
      <section data-aos="fade" className="destination-page__crumb d-flex items-center py-15 border-top-light">
        <div className="container">
          <div className="row y-gap-10 items-center justify-between">
            <div className="col-auto">
              <nav aria-label="Breadcrumb" className="row x-gap-10 y-gap-5 items-center text-14 text-light-1">
                {crumbs.map((crumb, index) => (
                  <div className="col-auto d-flex items-center x-gap-10" key={`${crumb.label}-${index}`}>
                    {index > 0 ? <div>&gt;</div> : null}
                    {crumb.href ? (
                      <Link href={crumb.href}>{crumb.label}</Link>
                    ) : (
                      <div className="text-dark-1">{crumb.label}</div>
                    )}
                  </div>
                ))}
              </nav>
            </div>
            <div className="col-auto destination-page__crumb-place">
              <div className="text-14 text-light-1">{placeLine || destination.name}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="destination-page__main layout-pb-md">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <DestinationHeroGallery
                name={destination.name}
                images={destinationPhotos}
                summary={
                  clipText(destination.summary, 180) ||
                  `Tours, hotels, and rentals in ${destination.name}.`
                }
              />
            </div>
          </div>

          {categories.length > 0 ? (
            <div className="destination-page__chips">
              <CategoryPills items={categories} />
            </div>
          ) : null}

          <div className="destination-page__intro row y-gap-20 pt-40">
            <div className="col-auto">
              <h2>What to know before visiting {destination.name}</h2>
            </div>
            <div className={mapPoint && apiKey ? "col-xl-8" : "col-12"}>
              {destination.summary ? (
                <div
                  className="destination-page__prose text-15 text-dark-1"
                  dangerouslySetInnerHTML={{ __html: destination.summary }}
                />
              ) : (
                <p className="text-15 text-dark-1">
                  Tours, hotels, and rentals in {destination.name}.
                </p>
              )}
              <p className="text-15 text-light-1 mt-10">{placeLabel}</p>
            </div>
            {mapPoint && apiKey ? (
              <div className="col-xl-4">
                <div className="destination-page__intro-map relative d-flex ml-35 xl:ml-0">
                  <MapEmbed
                    apiKey={apiKey}
                    lat={destination.mapLat}
                    lng={destination.mapLng}
                    zoom={destination.mapZoom}
                    title={`Map of ${destination.name}`}
                    className="destination-page__map-frame col-12 rounded-4"
                    style={{ minHeight: 300, width: "100%", border: 0, display: "block" }}
                  />
                  {tours.length > 0 ? (
                    <div className="destination-page__map-cta">
                      <Link
                        href="#tours"
                        className="button h-50 px-25 -blue-1 bg-white text-dark-1 text-14 fw-500 col-12"
                      >
                        <i className="icon-eye text-18 mr-10" />
                        See popular tours
                      </Link>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>

          <div className="pt-30 mt-30 border-top-light" />
        </div>
      </section>

      {modules.hotels && destination.hotels.length > 0 ? (
        <ListingSection
          id="hotels"
          title="Recommended Hotels"
          text={`Places to stay in ${destination.name}`}
          moreHref="/hotels"
        >
          <HotelCards
            hotels={destination.hotels.map((row) => {
              const hotel = withHotelCopy(row, hotelCopies.get(row.id));
              return {
              id: hotel.id,
              href: `/hotels/${hotel.slug}`,
              title: hotel.name,
              location: hotel.address.trim() || placeLabel,
              price: formatMoney(hotel.priceFrom, hotel.currency, locale),
              ratings: hotel.starRating > 0 ? hotel.starRating.toFixed(1) : "",
              reviews: "",
              tag: hotel.isFeatured ? "best seller" : "",
              slideImg: slideImages(
                hotel.featuredImageUrl,
                hotel.imageUrl,
                parseJsonArray<GalleryItem>(hotel.galleryJson),
              ),
            };
            })}
          />
        </ListingSection>
      ) : null}

      {modules.tours && tours.length > 0 ? (
        <ListingSection
          id="tours"
          title="Most Popular Tours"
          text={`Trips that start in ${destination.name}`}
          moreHref="/tours"
        >
          <TourCards
            tours={tours.map((tour) => ({
              id: tour.id,
              href: `/tours/${tour.slug}`,
              title: tour.title,
              location: placeLabel,
              duration: tour.durationLabel.trim() || `${tour.durationDays} days`,
              tourType: tour.category.trim(),
              price: formatMoney(tour.priceFrom, tour.currency, locale),
              tag: tour.isFeatured ? "best seller" : "",
              slideImg: slideImages(
                tour.imageUrl,
                tour.featuredImageUrl,
                parseJsonArray<GalleryItem>(tour.galleryJson),
              ),
            }))}
          />
        </ListingSection>
      ) : null}

      {modules.cars && cars.length > 0 ? (
        <ListingSection
          id="cars"
          title="Popular Car Hire"
          text={`Cars available in ${destination.name}`}
          moreHref="/rentals/cars"
        >
          <CarCards
            cars={cars.map((row) => {
              const vehicle = withVehicleCopy(row, vehicleCopies.get(row.id));
              return {
              id: vehicle.id,
              href: `/rentals/${vehicle.slug}`,
              title: vehicle.name,
              location: placeLabel,
              type: "Car",
              seat: String(vehicle.seats),
              luggage: vehicle.luggage ? String(vehicle.luggage) : "",
              transmission: row.transmission
                ? withNameCopy(row.transmission, configCopies.get(row.transmission.id)).name
                : "",
              price: formatMoney(vehicle.pricePerDay, vehicle.currency, locale),
              tag: "",
              slideImg: vehicle.images.map((image) => image.url),
            };
            })}
          />
        </ListingSection>
      ) : null}

      {modules.bikes && bikes.length > 0 ? (
        <ListingSection
          id="bikes"
          title="Bike rental"
          text={`Bikes available in ${destination.name}`}
          moreHref="/rentals/bikes"
        >
          <CarCards
            cars={bikes.map((row) => {
              const vehicle = withVehicleCopy(row, vehicleCopies.get(row.id));
              return {
              id: vehicle.id,
              href: `/rentals/${vehicle.slug}`,
              title: vehicle.name,
              location: placeLabel,
              type: "Bike",
              seat: String(vehicle.seats),
              luggage: vehicle.luggage ? String(vehicle.luggage) : "",
              transmission: row.transmission
                ? withNameCopy(row.transmission, configCopies.get(row.transmission.id)).name
                : "",
              price: formatMoney(vehicle.pricePerDay, vehicle.currency, locale),
              tag: "",
              slideImg: vehicle.images.map((image) => image.url),
            };
            })}
          />
        </ListingSection>
      ) : null}

      {modules.buses && destination.busRoutes.length > 0 ? (
        <ListingSection
          id="buses"
          title="Bus routes"
          text={`Routes through ${destination.name}`}
          moreHref="/buses"
        >
          <div className="row y-gap-30">
            {destination.busRoutes.map((route) => {
              const copy = routeCopies.get(route.id);
              const name = translated(route.name, copy?.name);
              const fromCity = translated(route.fromCity, copy?.fromCity);
              const toCity = translated(route.toCity, copy?.toCity);
              const summary = translated(route.summary, copy?.summary);
              return (
              <div className="col-lg-4 col-md-6" key={route.id}>
                <Link
                  href={`/buses/${route.slug}`}
                  className="destination-page__bus-card rounded-4 border-light px-30 py-30 d-block"
                >
                  <h3 className="text-18 fw-500">{name}</h3>
                  <p className="text-15 text-light-1 mt-10">
                    {fromCity} to {toCity}
                  </p>
                  {summary ? (
                    <p className="text-15 mt-10">{summary}</p>
                  ) : null}
                </Link>
              </div>
              );
            })}
          </div>
        </ListingSection>
      ) : null}

      {destination.children.length > 0 ? (
        <section id="sights" className="layout-pt-md layout-pb-lg">
          <div className="container">
            <div className="row">
              <div className="col-auto">
                <div className="sectionTitle -md">
                  <h2 className="sectionTitle__title">Top sights in {destination.name}</h2>
                  <p className="sectionTitle__text mt-5 sm:mt-0">
                    Places inside {destination.name}, with their own tours, stays, and rentals.
                  </p>
                </div>
              </div>
            </div>
            <div className="destination-page__listing-row pt-40">
              <TopSights
                places={destination.children.map((child) => withPlaceCopy(child, childCopies.get(child.id)))}
              />
            </div>
          </div>
        </section>
      ) : null}

      {nearby.length > 0 ? (
        <section className="layout-pt-md layout-pb-lg">
          <div className="container">
            <div className="row y-gap-20">
              <div className="col-auto">
                <div className="sectionTitle -md">
                  <h2 className="sectionTitle__title">Destinations near {destination.name}</h2>
                  <p className="sectionTitle__text mt-5 sm:mt-0">
                    Other published places you can plan from the same trip.
                  </p>
                </div>
              </div>
            </div>
            <div className="pt-24 sm:pt-16">
              <NearbyDestinations destinations={nearby} />
            </div>
          </div>
        </section>
      ) : null}

      <CallToActions />
    </div>
  );
}

function ListingSection({
  id,
  title,
  text,
  moreHref,
  children,
}: {
  id: string;
  title: string;
  text: string;
  moreHref: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="layout-pt-md layout-pb-md">
      <div className="container">
        <div className="destination-page__listing-head row y-gap-20 justify-between items-end">
          <div className="col-auto">
            <div className="sectionTitle -md">
              <h2 className="sectionTitle__title">{title}</h2>
              <p className="sectionTitle__text mt-5 sm:mt-0">{text}</p>
            </div>
          </div>
          <div className="col-auto">
            <Link href={moreHref} className="destination-page__more button -blue-1 bg-blue-1-05 text-blue-1">
              More <i className="icon-arrow-top-right" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="destination-page__listing-row pt-24 sm:pt-16">
          {children}
        </div>
      </div>
    </section>
  );
}
