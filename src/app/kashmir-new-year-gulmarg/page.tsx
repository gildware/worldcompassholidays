import type { Metadata } from "next";
import Image from "next/image";
import { Cormorant_Garamond } from "next/font/google";
import { BrandMark } from "@/components/worldcompassholiday/BrandLogo";
import { GulmargLeadForm } from "@/components/gulmarg-snow/GulmargLeadForm";
import { GwDock } from "@/components/gulmarg-winter/dock";
import {
  OfferCountdown,
  PackageChoiceProvider,
  PackageGrid,
  SelectedCover,
  SelectedOffer,
  type WinterPackageChoice,
} from "@/components/gulmarg-winter/package-choice";
import { LandingTracker } from "@/components/gulmarg-winter/tracking";
import { theme } from "@/config/theme";
import { kashmirTours } from "@/lib/demo/kashmir-tours";
import { kashmirNewYearLanding } from "@/lib/kashmir-new-year";
import { getSiteSettings } from "@/lib/brand";
import { getGoogleReviewsForPlace, type GoogleReview } from "@/lib/google-reviews";
import { getHomePageContent } from "@/lib/home-page";
import { JsonLd } from "@/components/seo/JsonLd";
import { RecognitionBadge } from "@/components/site/RecognitionBadge";
import { recognition } from "@/lib/recognition";
import {
  absoluteUrl,
  breadcrumbNode,
  faqNode,
  graphLd,
  offerNode,
  organizationNode,
  pageMetadata,
} from "@/lib/seo";
import { whatsAppHref } from "@/lib/visa";
import "./gulmarg-winter.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
  variable: "--font-gw",
});

const phoneDisplay = "+91 70064 22204";
const phoneHref = "tel:+917006422204";
const company = "Negotrip Private Limited";
const address = "Beehama, Ganderbal, Jammu and Kashmir 191201";
const instagramHref = "https://www.instagram.com/worldcompass_holidays/";
const photo = "/uploads/tours/gulmarg-beginner-ski-package-g1.jpg";
const photoAlt = "Snow-covered Gulmarg meadow and pine forest under the Gondola cable line";
const srinagarHotels = [
  {
    name: "The Sapphire",
    image: "https://res.cloudinary.com/h1f2fe52/image/upload/v1793779289/worldcompass/destinations/srinagar-3.jpg",
  },
  { name: "Lake and Leaf", image: "/img/company/service-hotels.jpg" },
  {
    name: "Hotel Marvilla",
    image:
      "https://res.cloudinary.com/h1f2fe52/image/upload/v1794233553/worldcompass/hotels/marvilla-srinagar/cover.jpg",
  },
];

const newYearWhatsAppText =
  "Hello, I want a Kashmir New Year / winter package in Gulmarg. Arrival date: . Travellers: . Please send the itinerary and price.";

const winterWhatsAppText =
  "Hello, I want a Kashmir winter package in Gulmarg for January or February. Arrival date: . Travellers: . Please send the itinerary and price.";

const rentalWhatsAppText =
  "Hi, I am planning a Kashmir trip and would like to know about car and bike rental options. Please share available vehicles, rental prices and booking details.";

const rentalServices = [
  {
    title: "Maruti Dzire",
    text: "Sedan for couples and small families. Up to 4 travellers and 2 bags.",
    image: "/uploads/vehicles/photos/maruti-dzire.jpg",
    imageAlt: "A grey Maruti Dzire sedan",
    width: 1152,
    height: 864,
  },
  {
    title: "Toyota Innova Crysta",
    text: "Roomy MPV for families. Up to 6 travellers and 3 large bags.",
    image: "/uploads/vehicles/photos/toyota-innova-crysta.jpg",
    imageAlt: "A silver Toyota Innova Crysta",
    width: 930,
    height: 620,
  },
  {
    title: "Tempo Traveller",
    text: "For larger groups. The seat count is confirmed on your quote.",
    image: "/uploads/vehicles/photos/tempo-traveller.jpg",
    imageAlt: "A white Force Tempo Traveller van driving along a highway",
    width: 1600,
    height: 1067,
  },
  {
    title: "Bike Rental",
    text: "Explore Kashmir on two wheels with suitable motorcycle rental options.",
    image: "/img/bikes/bike-rental-banner.jpg",
    imageAlt: "A touring motorcycle parked beside a winding Himalayan road",
    width: 1280,
    height: 720,
  },
];

const moreTrips = [
  {
    slug: "luxury-houseboat-escape",
    text: "A heated deluxe houseboat on Dal Lake, with an optional Gulmarg snow day.",
    image: "/uploads/tours/luxury-houseboat-escape-d1.jpg",
  },
  {
    slug: "kashmir-snow-tour",
    text: "Two nights in Gulmarg, Sonamarg in the snow, and a Pahalgam or houseboat finish.",
    image: "/uploads/tours/winter-white-gulmarg-d3.jpg",
  },
  {
    slug: "winter-adventure-mini",
    text: "Gulmarg ski coordination, a Doodhpathri snow trek and a Pahalgam night, in a private heated SUV.",
    image: "/uploads/tours/winter-adventure-mini-g1.jpg",
  },
  {
    slug: "winter-sports-week",
    text: "Four nights in Gulmarg with ski lessons and gear, houseboat nights at each end, and a Pahalgam snowshoe day.",
    image: "/uploads/tours/winter-sports-week-d3.jpg",
  },
].map((item) => {
  const tour = kashmirTours.find((entry) => entry.slug === item.slug);
  if (!tour) throw new Error(`Missing Kashmir tour ${item.slug}`);
  return {
    slug: tour.slug,
    title: tour.title,
    durationLabel: tour.durationLabel,
    places: tour.destinationSlugs
      .filter((slug) => slug !== "kashmir")
      .map((slug) => slug.replace(/(^|-)(\w)/g, (_, dash: string, letter: string) => `${dash ? " " : ""}${letter.toUpperCase()}`))
      .join(" · "),
    priceFrom: tour.priceFrom,
    image: item.image,
    text: item.text,
  };
});

const winterActivities = [
  {
    title: "Shikara on Dal Lake",
    text: "Included where your itinerary lists it, if the water is calm.",
  },
  {
    title: "Sledging on the Gulmarg meadow",
    text: "Sled hire is paid on the spot.",
  },
  {
    title: "Heated houseboat night",
    text: "Part of the Honeymoon package and the Luxury Houseboat Escape.",
  },
  {
    title: "Doodhpathri snow trek",
    text: "Part of the Winter Adventure Mini.",
  },
];

const winterWhiteDays: WinterPackageChoice["days"] = [
  {
    title: "Srinagar arrival",
    body: "Airport pickup in a private cab and check-in at a heated hotel. A short Dal Lake shikara if the water is calm.",
    stay: "Hotel Milan or similar",
    meals: "Dinner",
  },
  {
    title: "Gulmarg, first snow day",
    body: "Drive to Gulmarg via Tangmarg, with chains if needed. Gondola Phase 1, and Phase 2 if it is open.",
    stay: "Mama Palace, Apple Tree, or similar",
    meals: "Breakfast and dinner",
  },
  {
    title: "Gulmarg, second snow day",
    body: "A second Gondola morning in case wind closed it. A beginner ski lesson can be arranged (fee paid to the ski school). Sledding or a meadow walk after.",
    stay: "Same Gulmarg hotel",
    meals: "Breakfast and dinner",
  },
  {
    title: "Back to Srinagar",
    body: "Down from Gulmarg after breakfast. Time for dry fruit and pherans, then a heated hotel night.",
    stay: "Hotel Milan or similar",
    meals: "Breakfast and dinner",
  },
  {
    title: "Airport drop",
    body: "Breakfast, then the drive to Srinagar airport. The cab leaves early because winter traffic is slow.",
    stay: "Departure",
    meals: "Breakfast",
  },
];

function inr(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

const included = [
  "4 nights, twin sharing: Srinagar, two nights Gulmarg, Srinagar",
  "Heated rooms",
  "Breakfast and dinner",
  "Private cab, with chains when the road needs them",
  "Srinagar airport pickup and drop",
  "Driver, tolls, and parking",
];

const excluded = [
  "Flights",
  "Gondola tickets (about ₹800 Phase 1, ₹1,000 Phase 2)",
  "Lunch, tips, and ski gear",
  "Tangmarg 4x4 when the road needs it",
  "Travel insurance",
];

const catalog = Object.fromEntries(kashmirNewYearLanding.packages.map((item) => [item.slug, item]));

function fromCatalog(
  slug: string,
  extra: Pick<WinterPackageChoice, "title" | "audience" | "features" | "image" | "imageAlt" | "popular" | "priceBasis"> &
    Partial<Pick<WinterPackageChoice, "days" | "included" | "excluded" | "hotel">>,
): WinterPackageChoice {
  const item = catalog[slug];
  return {
    slug,
    title: extra.title,
    durationLabel: item.durationLabel,
    destinations: item.destinations.join(" · "),
    priceFrom: item.priceFrom,
    priceLabel: inr(item.priceFrom),
    image: extra.image,
    imageAlt: extra.imageAlt,
    hotel: extra.hotel ?? item.hotelCategory,
    popular: extra.popular,
    audience: extra.audience,
    features: extra.features,
    priceBasis: extra.priceBasis,
    days:
      extra.days ??
      item.days.map((day) => ({
        title: day.title,
        body: day.activities,
        stay: item.hotelCategory,
      })),
    included: extra.included ?? item.inclusions,
    excluded: extra.excluded ?? item.exclusions,
  };
}

const skiDays: WinterPackageChoice["days"] = [
  {
    title: "Srinagar to Gulmarg",
    body: "Airport pickup and the drive through Tangmarg. Check in at a heated hotel by the meadow. The ski desk confirms your boot size for the lesson.",
    stay: "Apple Tree Resorts or similar, Gulmarg",
    meals: "Dinner",
  },
  {
    title: "Beginner ski lesson",
    body: "One group lesson on the gentle meadow slope, with standard skis or a snowboard for that day. The afternoon can be more practice, or Gondola Phase 1 if you buy a ticket.",
    stay: "Same Gulmarg hotel",
    meals: "Breakfast and dinner",
  },
  {
    title: "Gondola or a second practice",
    body: "A clear morning is for another practice block, or Gondola Phase 1 to Kongdoori. Phase 2 only if the upper section is open. Both cable-car tickets are extra.",
    stay: "Same Gulmarg hotel",
    meals: "Breakfast and dinner",
  },
  {
    title: "Airport drop",
    body: "Breakfast, then down to Srinagar airport. The cab leaves early because the snow road is slow.",
    stay: "Departure",
    meals: "Breakfast",
  },
];

function buildPackages(isNewYearSeason: boolean): WinterPackageChoice[] {
  return [
    fromCatalog("winter-white-gulmarg", {
      title: isNewYearSeason ? "Kashmir New Year · Gulmarg Winter" : "Kashmir · Gulmarg Winter Escape",
      audience: "Winter",
      popular: true,
      image: "/uploads/tours/package-new-year.jpg",
      imageAlt: "Travellers with sparklers in the Gulmarg snow",
      hotel: "Hotel Milan (Srinagar); Apple Tree or Mama Palace (Gulmarg), or similar",
      features: ["Gondola, two mornings", "Ski lesson, extra", "Heated Gulmarg hotel"],
      priceBasis: {
        travellers: "Minimum 2 travellers",
        room: "Twin sharing",
        skiing: "Lesson on request; fee paid to the ski school",
        extras: "Tangmarg 4x4 when the road needs it",
      },
      days: winterWhiteDays,
      included,
      excluded,
    }),
    fromCatalog("winter-honeymoon-circuit", {
      title: "Gulmarg Winter Honeymoon",
      audience: "Honeymoon",
      popular: false,
      image: "/uploads/tours/package-honeymoon.jpg",
      imageAlt: "A couple in the Gulmarg snow",
      hotel: "Heated rooms and a decorated houseboat, named on your quote",
      features: ["Candlelight dinner", "Gondola snow day", "Decorated houseboat"],
      priceBasis: {
        travellers: "2 travellers (a couple)",
        room: "Twin sharing",
        skiing: "Not included",
        extras: "Pahalgam union cabs, Sonamarg pony or sledge",
      },
    }),
    fromCatalog("family-snow-gulmarg-special", {
      title: "Family Gulmarg Winter",
      audience: "Family",
      popular: false,
      image: "/uploads/tours/package-family.jpg",
      imageAlt: "A family playing in the Gulmarg snow",
      features: ["Meadow sleds", "Gondola, optional", "Shikara in Srinagar"],
      priceBasis: {
        travellers: "Minimum 2 travellers; extra bed for children on request",
        room: "Twin sharing",
        skiing: "Not included; snow play only. A beginner lesson can be quoted as an add-on",
        extras: "sled or pony hire on the meadow",
      },
    }),
    {
      slug: "gulmarg-beginner-ski-package",
      title: "Gulmarg Ski for Solo or Two",
      audience: "Solo",
      popular: false,
      durationLabel: "3 nights / 4 days",
      destinations: "Gulmarg · Srinagar",
      priceFrom: 12999,
      priceLabel: inr(12999),
      image: "/uploads/tours/package-ski-two.jpg",
      imageAlt: "Two skiers on the Gulmarg slope",
      hotel: "Apple Tree Resorts or similar, on the meadow",
      features: ["Beginner ski lesson", "Ski kit for the lesson", "Gondola, extra"],
      priceBasis: {
        travellers: "1 or 2 travellers",
        room: "Price is for two sharing; a single room is priced on the quote",
        skiing: "One beginner group lesson and kit for that day included",
        extras: "extra lesson hours and a private coach",
      },
      days: skiDays,
      included: [
        "3 nights in Gulmarg, twin sharing",
        "Heated room by the meadow",
        "Breakfast and dinner",
        "Private cab, airport pickup and drop",
        "One beginner group ski or snowboard lesson",
        "Standard kit hire for the lesson day",
      ],
      excluded: [
        "Flights",
        "A room for one person. The price shown is for two sharing. A single room is on the quote.",
        "Gondola tickets, about ₹800 for Phase 1 and ₹1,000 for Phase 2",
        "Extra lesson hours and a private coach",
        "Lunch, tips, and travel insurance",
      ],
    },
  ];
}

const reviewTopics: [RegExp, number][] = [
  [/kashmir|gulmarg|srinagar|sonamarg|pahalgam|dal lake|houseboat|shikara/i, 4],
  [/driver|cab|taxi|pickup|transfer/i, 2],
  [/hotel|stay|room|resort/i, 2],
  [/trip|tour|holiday|vacation|itinerary|package/i, 1],
  [/support|staff|team|helpful|responsive|professional/i, 2],
];

const offTopicReview = /\btravel online\b|\bsleeper\b|\bbus\b|\btrain\b|\bvisa\b/i;

/** Kashmir trips, hotels, drivers, and support first; exclude off-topic ticket reviews or third-party agency mentions. */
function selectReviews(reviews: GoogleReview[]) {
  const score = (review: GoogleReview) =>
    reviewTopics.reduce((total, [pattern, weight]) => total + (pattern.test(review.text) ? weight : 0), 0);
  const ranked = reviews
    .map((review, index) => ({ review, index, score: score(review) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((item) => item.review);
  const filtered = ranked.filter((review) => !offTopicReview.test(review.text));
  return filtered.length > 0
    ? { quotes: filtered, filteredOnly: true }
    : { quotes: ranked, filteredOnly: false };
}

function displayNumber(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  return raw.trim();
}

const pagePath = "/kashmir-new-year-gulmarg";
const pageTitle = "Kashmir New Year Package 2027 | World Compass Holidays";
const pageDescription =
  "Kashmir New Year 2027 packages with Gulmarg snow, heated hotels and a private cab. 4-night trips from ₹15,999 per person. Get a free quote.";

const whyUs = [
  {
    title: "Price in writing first",
    text: "You get a written quote for your dates and group before you pay anything. The advance comes only after you accept it.",
  },
  {
    title: "Clear on what is included",
    text: "Every package says if the price is per person, how many share a room, and what is and is not covered, down to Gondola tickets.",
  },
  {
    title: "Same-day reply",
    text: "Send your dates and we reply on WhatsApp or phone the same day, before 9pm.",
  },
  {
    title: "Weather built into the plan",
    text: "Packages plan two days in Gulmarg, so one bad-weather day does not take the whole trip.",
  },
  {
    title: "Heated hotels, private cab",
    text: "Heated rooms in Srinagar and Gulmarg, and a private cab with chains when the road needs them.",
  },
  {
    title: "Based in Kashmir",
    text: "Our office is in Ganderbal, Jammu and Kashmir, and the address is on this page.",
  },
];

const faqs: { question: string; answer: string; link?: { href: string; label: string } }[] = [
  {
    question: "Is ₹15,999 per person or per room?",
    answer:
      "Per person, with two adults sharing a room. For two people that is ₹31,998. Flights and Gondola tickets are extra.",
  },
  {
    question: "What happens after I send my dates?",
    answer:
      "We reply on WhatsApp or phone the same day, before 9pm, with a written quote for your dates and group. The quote is free and you do not have to book.",
  },
  {
    question: "Can I travel in New Year week, 30 Dec – 2 Jan?",
    answer:
      "Rooms are limited that week, so we quote it on request. The prices on this page are for arrivals in January and February 2027. Send your dates and we will tell you the price for those days.",
  },
  {
    question: "Which package should I pick?",
    answer:
      "Couples: Honeymoon, with a candlelight dinner and a decorated houseboat. Families: Family, with meadow sleds. First ski or solo: Ski, with a beginner lesson. Not sure: Gulmarg Winter, the 5-day package. Or send your dates and we suggest one.",
  },
  {
    question: "Is snowfall guaranteed?",
    answer:
      "No. Gulmarg usually has snow in January and February, but storms, wind or a closed road can change a day. The packages plan two days in Gulmarg, so one bad-weather day does not take the whole trip.",
  },
  {
    question: "What will I pay for on the trip?",
    answer:
      "Gondola tickets (about ₹800 Phase 1, ₹1,000 Phase 2), lunch, tips, ski gear and flights. If the road needs it, a 4x4 from Tangmarg is also extra. Your quote lists every item.",
  },
  {
    question: "When do I pay, and can I cancel?",
    answer:
      "You pay nothing for the quote. The advance comes only after you accept it in writing. The cancellation rule for your trip is written in that quote before you accept.",
    link: { href: "/cancellation", label: "Cancellation policy" },
  },
];

export const metadata: Metadata = pageMetadata({
  title: pageTitle,
  absoluteTitle: true,
  description: pageDescription,
  path: pagePath,
  image: photo,
  imageAlt: photoAlt,
  keywords: [
    "Kashmir New Year package",
    "Kashmir New Year 2027",
    "Gulmarg snow holiday",
    "Gulmarg winter package",
    "Gulmarg honeymoon",
    "Gulmarg ski",
  ],
});

function todayInIndia() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

function Icon({ name }: { name: "phone" | "whatsapp" }) {
  if (name === "whatsapp") {
    return (
      <svg className="gw-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12 3.2A8.7 8.7 0 0 0 4.4 16.3L3.2 20.8l4.6-1.2A8.8 8.8 0 1 0 12 3.2zm4.8 12.3c-.2.6-1.2 1.1-1.7 1.1-.4 0-.9.2-3.1-.7-2.6-1-4.2-3.6-4.3-3.8-.2-.2-1.3-1.7-1.3-3.2s.8-2.3 1.1-2.6c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5.2.6.8 2 .8 2.1.1.2 0 .3-.1.5l-.4.5c-.1.2-.3.3-.1.6.2.3.7 1.2 1.6 1.9 1.1.9 2 1.1 2.3 1.3.2.1.4.1.5-.1l.6-.7c.2-.2.3-.2.6-.1l2 .9c.3.1.4.2.5.4.1.2 0 .8-.2 1.4z"
        />
      </svg>
    );
  }
  return (
    <svg className="gw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 4h2l1.2 3-1.6 1a12 12 0 0 0 5.4 5.4l1-1.6L19 13v2a2 2 0 0 1-2.2 2A16 16 0 0 1 6 8.2 2 2 0 0 1 8 4z" />
    </svg>
  );
}

function Stars({ count = 5 }: { count?: number }) {
  return (
    <span className="gw-stars" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} className={index < count ? "is-on" : undefined}>
          ★
        </span>
      ))}
    </span>
  );
}

export default async function GulmargWinterPage() {
  const today = todayInIndia();
  const isNewYearSeason = today <= "2026-12-31";
  const packages = buildPackages(isNewYearSeason);
  const whatsAppText = isNewYearSeason ? newYearWhatsAppText : winterWhatsAppText;
  const settings = await getSiteSettings();
  const home = await getHomePageContent();
  const reviews = home.reviews.placeId.trim() ? await getGoogleReviewsForPlace(home.reviews.placeId) : null;
  const whatsAppNumber = settings.whatsapp || theme.contact.whatsapp;
  const whatsApp = whatsAppHref(whatsAppNumber);
  const whatsAppLink = whatsApp ? `${whatsApp}?text=${encodeURIComponent(whatsAppText)}` : null;
  const rentalWhatsAppLink = whatsApp ? `${whatsApp}?text=${encodeURIComponent(rentalWhatsAppText)}` : null;
  const rating = reviews && reviews.rating > 0 && reviews.total > 0 ? reviews : null;
  const { quotes, filteredOnly } = selectReviews(reviews?.reviews ?? []);

  return (
    <PackageChoiceProvider packages={packages} initialSlug="unsure">
    <div className={`gw ${display.variable}`} translate="no" data-skip-i18n="">
      <JsonLd
        data={graphLd([
          {
            ...organizationNode(),
            ...(rating
              ? {
                  aggregateRating: {
                    "@type": "AggregateRating",
                    ratingValue: rating.rating.toFixed(1),
                    reviewCount: rating.total,
                    bestRating: "5",
                    worstRating: "1",
                  },
                }
              : {}),
          },
          {
            "@type": "WebPage",
            "@id": `${absoluteUrl(pagePath)}#webpage`,
            url: absoluteUrl(pagePath),
            name: pageTitle,
            description: pageDescription,
            inLanguage: "en-IN",
            publisher: { "@id": organizationNode()["@id"] },
          },
          breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Kashmir New Year Package", path: pagePath },
          ]),
          faqNode(faqs.map((faq) => ({ title: faq.question, content: faq.answer }))),
          {
            "@type": "ItemList",
            name: "Kashmir winter packages",
            itemListElement: [
              ...packages.map((item) => ({
                name: item.title,
                description: `${item.durationLabel}: ${item.destinations}`,
                image: item.image,
                price: item.priceFrom,
              })),
              ...moreTrips.map((trip) => ({
                name: trip.title,
                description: `${trip.durationLabel}: ${trip.places}`,
                image: trip.image,
                price: trip.priceFrom,
              })),
            ].map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              item: {
                "@type": "TouristTrip",
                name: item.name,
                description: item.description,
                image: absoluteUrl(item.image),
                provider: { "@id": organizationNode()["@id"] },
                offers: offerNode({ price: item.price, currency: "INR", path: pagePath, unitText: "per person" }),
              },
            })),
          },
        ])}
      />
      <LandingTracker />
      <RecognitionBadge className="gw-recog" />
      <header className="gw-bar" data-placement="header">
        <a className="gw-brand" href="#ask">
          <BrandMark />
          <span>
            <span className="gw-brand__name">World Compass</span>
            <span className="gw-brand__place">Holidays · by Negotrip</span>
          </span>
        </a>
        <div className="gw-bar__actions">
          <a className="gw-bar__call" href={phoneHref}>
            <Icon name="phone" />
            <span className="gw-bar__call-label">Call</span>
            <span className="gw-bar__number">{phoneDisplay}</span>
          </a>
          {whatsAppLink ? (
            <a className="gw-bar__wa" href={whatsAppLink} target="_blank" rel="noopener noreferrer">
              <Icon name="whatsapp" /> WhatsApp
            </a>
          ) : null}
        </div>
      </header>

      <main>
        <section className="gw-hero" data-placement="hero">
          <Image className="gw-hero__photo" src={photo} alt={photoAlt} fill preload sizes="100vw" />
          <div className="gw-hero__shade" />
          <div className="gw-hero__grid">
            <div className="gw-hero__copy">
              <h1>
                {isNewYearSeason
                  ? "Kashmir New Year Snow Packages"
                  : "Kashmir Snow Holiday Packages"}
              </h1>
              <p className="gw-lead">Gulmarg snow holidays from ₹15,999 per person.</p>
              <OfferCountdown variant="hero" />
            </div>

            <div className="gw-ask" id="ask" data-placement="form">
              <h2>Get your free quote</h2>
              <GulmargLeadForm minDate={today} landingPage="/kashmir-new-year-gulmarg" />
              {rating ? (
                <a className="gw-proof" href={rating.mapsUrl} target="_blank" rel="noopener noreferrer">
                  <Stars count={Math.round(rating.rating)} />
                  {rating.rating.toFixed(1)} · {rating.total} Google reviews
                </a>
              ) : null}
            </div>
          </div>
        </section>

        <SelectedOffer />

        <PackageGrid />

        <section className="gw-section" id="more-trips" data-placement="more-trips">
          <h2>More winter trips</h2>
          <p className="gw-section-lead">Other Kashmir winter packages, from a houseboat break to a full ski week.</p>
          <ul className="gw-trips">
            {moreTrips.map((trip) => {
              const tripText = `Hello, I am interested in ${trip.title} (${trip.durationLabel}). Arrival date: . Travellers: . Please send the itinerary and price.`;
              return (
                <li key={trip.slug}>
                  <Image
                    src={trip.image}
                    alt={trip.title}
                    width={1600}
                    height={900}
                    sizes="(min-width: 1080px) 255px, (min-width: 600px) calc(50vw - 24px), calc(100vw - 32px)"
                  />
                  <div>
                    <h3>{trip.title}</h3>
                    <p className="gw-trips__meta">
                      {trip.durationLabel} · {trip.places}
                    </p>
                    <p>{trip.text}</p>
                    <p className="gw-trips__price">
                      From <strong>{inr(trip.priceFrom)}</strong> per person
                    </p>
                    <div className="gw-trips__actions">
                      {whatsApp ? (
                        <a
                          className="gw-btn gw-btn--gold"
                          href={`${whatsApp}?text=${encodeURIComponent(tripText)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Icon name="whatsapp" /> Ask price
                        </a>
                      ) : null}
                      <a className="gw-btn gw-btn--line" href={`/tours/${trip.slug}`}>
                        Itinerary
                      </a>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {rating ? (
          <section className="gw-section" id="reviews">
            <h2>What travellers say</h2>
            <p className="gw-review-score">
              <strong>{rating.rating.toFixed(1)}</strong>
              <Stars count={Math.round(rating.rating)} />
              <a href={rating.mapsUrl} target="_blank" rel="noopener noreferrer">
                {rating.total} Google reviews
              </a>
            </p>
            {filteredOnly ? null : (
              <p className="gw-section-lead">Some reviews are about other trips and services we book.</p>
            )}
            {quotes.length > 0 ? (
              <ul className="gw-quotes">
                {quotes.map((review) => (
                  <li key={review.id}>
                    <div className="gw-quotes__who">
                      {review.profilePhotoUrl ? (
                        <img
                          src={review.profilePhotoUrl}
                          alt=""
                          width={40}
                          height={40}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span>{review.authorName.slice(0, 1)}</span>
                      )}
                      <div>
                        <strong>{review.authorName}</strong>
                        <Stars count={Math.round(review.rating)} />
                      </div>
                    </div>
                    {review.text ? <p>{review.text}</p> : null}
                    {review.relativeTime ? <small>{review.relativeTime}</small> : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ) : null}

        <section className="gw-section gw-section--ivory" id="why">
          <h2>Why book with us</h2>
          <div className="gw-why">
            {whyUs.map((item) => (
              <article key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="gw-section" id="destinations">
          <h2>Where to go in Kashmir in winter</h2>
          <ul className="gw-rentals__grid">
            {kashmirNewYearLanding.experiences.map((place) => (
              <li key={place.name}>
                <Image
                  src={place.image}
                  alt={place.imageAlt}
                  width={1600}
                  height={1000}
                  sizes="(min-width: 1080px) 255px, (min-width: 340px) calc(50vw - 22px), calc(100vw - 32px)"
                />
                <div>
                  <h3>{place.name}</h3>
                  <p>{place.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="gw-section" id="snow">
          <h2>Winter activities</h2>
          <div className="gw-hotels">
            <figure>
              <Image
                src="/uploads/tours/gulmarg-gondola-cabin.jpg"
                alt="A Gulmarg Gondola cabin above the snow"
                width={1280}
                height={720}
                sizes="(min-width: 900px) 530px, calc(100vw - 32px)"
              />
              <figcaption>
                Gondola
                <span>Tickets are extra. The upper section closes in high wind.</span>
              </figcaption>
            </figure>
            <figure>
              <Image
                src="/uploads/tours/gulmarg-skier.jpg"
                alt="A skier on a Gulmarg slope"
                width={1280}
                height={720}
                sizes="(min-width: 900px) 530px, calc(100vw - 32px)"
              />
              <figcaption>
                Skiing
                <span>One beginner lesson is included in the solo package. Other packages can add one.</span>
              </figcaption>
            </figure>
          </div>
          <div className="gw-why gw-activities">
            {winterActivities.map((item) => (
              <article key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="gw-section" id="hotels">
          <h2>Hotels in Srinagar</h2>
          <div className="gw-hotels gw-hotels--three">
            {srinagarHotels.map((hotel) => (
              <figure key={hotel.name}>
                <Image
                  src={hotel.image}
                  alt={`${hotel.name}, Srinagar`}
                  width={1600}
                  height={1067}
                  sizes="(min-width: 900px) 350px, calc(100vw - 32px)"
                />
                <figcaption>
                  {hotel.name}
                  <span>Srinagar</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="gw-section gw-rentals" id="rentals" data-placement="rentals" aria-labelledby="rentals-title">
          <p className="gw-eyebrow">Explore Kashmir Your Way</p>
          <h2 id="rentals-title">Car &amp; Bike Rental in Kashmir</h2>
          <p className="gw-section-lead">
            Explore Srinagar, Gulmarg, Pahalgam and Sonamarg with convenient car and bike rental options. Choose a
            vehicle that suits your travel plans and explore Kashmir comfortably.
          </p>
          <ul className="gw-rentals__grid">
            {rentalServices.map((service) => (
              <li key={service.title}>
                <Image
                  src={service.image}
                  alt={service.imageAlt}
                  width={service.width}
                  height={service.height}
                  sizes="(min-width: 1080px) 255px, (min-width: 600px) calc(50vw - 24px), (min-width: 340px) calc(50vw - 22px), calc(100vw - 32px)"
                />
                <div>
                  <h3>{service.title}</h3>
                  <p>{service.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="gw-rentals__cta">
            {rentalWhatsAppLink ? (
              <a className="gw-btn gw-btn--line gw-rentals__btn" href={rentalWhatsAppLink} target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" /> Enquire for car &amp; bike rental
              </a>
            ) : null}
            <p>A separate service, not included in holiday package prices. Rates and availability are confirmed on WhatsApp.</p>
          </div>
        </section>

        <SelectedCover />

        <section className="gw-faq">
          <div className="gw-faq__inner">
          <h2>Questions</h2>
          {faqs.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p>
                {faq.answer}
                {faq.link ? (
                  <>
                    {" "}
                    <a href={faq.link.href}>{faq.link.label}</a>
                  </>
                ) : null}
              </p>
            </details>
          ))}
          </div>
        </section>

        <section className="gw-close" data-placement="close">
          <h2>Send your dates. Get the price.</h2>
          <div className="gw-close__actions">
            <a className="gw-btn gw-btn--gold gw-btn--lg" href="#ask" data-track="quote_cta">
              Get my free Kashmir tour quote
            </a>
            {whatsAppLink ? (
              <a className="gw-btn gw-btn--line" href={whatsAppLink} target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" /> WhatsApp
              </a>
            ) : null}
          </div>
        </section>

        <section className="gw-contact" id="contact" data-placement="contact">
          <h2>World Compass Holidays</h2>
          <p className="gw-contact__company">by {company}</p>
          <dl>
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={phoneHref}>{phoneDisplay}</a>
              </dd>
            </div>
            {whatsAppLink ? (
              <div>
                <dt>WhatsApp</dt>
                <dd>
                  <a href={whatsAppLink} target="_blank" rel="noopener noreferrer">
                    {displayNumber(whatsAppNumber)}
                  </a>
                </dd>
              </div>
            ) : null}
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${theme.contact.email}`}>{theme.contact.email}</a>
              </dd>
            </div>
            <div>
              <dt>Registration</dt>
              <dd>
                {recognition.category}, {recognition.authority}. No. {recognition.registrationNumber}, valid to{" "}
                {recognition.validUpto}.
              </dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>{address}</dd>
            </div>
            {rating ? (
              <div>
                <dt>Google</dt>
                <dd>
                  <a href={rating.mapsUrl} target="_blank" rel="noopener noreferrer">
                    Business Profile · {rating.rating.toFixed(1)} from {rating.total} reviews
                  </a>
                </dd>
              </div>
            ) : null}
            <div>
              <dt>Instagram</dt>
              <dd>
                <a href={instagramHref} target="_blank" rel="noopener noreferrer">
                  @worldcompass_holidays
                </a>
              </dd>
            </div>
          </dl>
          <p className="gw-contact__links">
            <a href="/privacy">Privacy policy</a>
            <a href="/terms">Terms</a>
            <a href="/cancellation">Cancellation policy</a>
          </p>
        </section>
      </main>

      <GwDock>
        <a href="#ask" data-track="quote_cta">
          Get quote
        </a>
        {whatsAppLink ? (
          <a href={whatsAppLink} target="_blank" rel="noopener noreferrer">
            <Icon name="whatsapp" /> WhatsApp
          </a>
        ) : null}
        <a href={phoneHref}>
          <Icon name="phone" /> Call
        </a>
      </GwDock>
    </div>
    </PackageChoiceProvider>
  );
}
