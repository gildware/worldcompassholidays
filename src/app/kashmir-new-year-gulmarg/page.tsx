import type { Metadata } from "next";
import Image from "next/image";
import { Cormorant_Garamond } from "next/font/google";
import { BrandMark } from "@/components/worldcompassholiday/BrandLogo";
import { GulmargLeadForm } from "@/components/gulmarg-snow/GulmargLeadForm";
import { GwDock } from "@/components/gulmarg-winter/dock";
import {
  PackageChoiceProvider,
  PackageGrid,
  SelectedCover,
  SelectedItinerary,
  SelectedOffer,
  type WinterPackageChoice,
} from "@/components/gulmarg-winter/package-choice";
import { LandingTracker } from "@/components/gulmarg-winter/tracking";
import { theme } from "@/config/theme";
import { kashmirNewYearLanding } from "@/lib/kashmir-new-year";
import { getSiteSettings } from "@/lib/brand";
import { getGoogleReviewsForPlace, type GoogleReview } from "@/lib/google-reviews";
import { getHomePageContent } from "@/lib/home-page";
import { pageMetadata } from "@/lib/seo";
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
const gulmargHotel = "/uploads/hotels/mama-palace-gulmarg-cover.jpg";
const srinagarHotel = "/uploads/hotels/milan-srinagar-cover.jpg";

const newYearWhatsAppText =
  "Hello, I want a Kashmir New Year / winter package in Gulmarg. Arrival date: . Travellers: . Please send the itinerary and price.";

const winterWhatsAppText =
  "Hello, I want a Kashmir winter package in Gulmarg for January or February. Arrival date: . Travellers: . Please send the itinerary and price.";

const rentalWhatsAppText =
  "Hi, I am planning a Kashmir trip and would like to know about car and bike rental options. Please share available vehicles, rental prices and booking details.";

const rentalServices = [
  {
    title: "Private Car Rental",
    text: "Comfortable cars for sightseeing, family trips and local travel.",
    image: "/img/cars/car-rental-banner.jpg",
    imageAlt: "A car on a mountain road below snow-capped peaks and pine forest",
    width: 1280,
    height: 720,
  },
  {
    title: "Bike Rental",
    text: "Explore Kashmir on two wheels with suitable motorcycle rental options.",
    image: "/img/bikes/bike-rental-banner.jpg",
    imageAlt: "A touring motorcycle parked beside a winding Himalayan road",
    width: 1280,
    height: 720,
  },
  {
    title: "SUV & Tempo Traveller",
    text: "Spacious travel options for families and groups.",
    image: "/uploads/tours/kashmir-snow-tour-d4.jpg",
    imageAlt: "The Sonamarg road through the pine-covered Sindh valley",
    width: 1600,
    height: 1067,
  },
  {
    title: "Airport Transfers",
    text: "Convenient airport pickup and drop-off arrangements.",
    image: "/uploads/tours/winter-white-gulmarg-d1.jpg",
    imageAlt: "Char Chinar on Dal Lake in Srinagar on a winter evening",
    width: 1600,
    height: 1067,
  },
];

const winterWhiteDays: WinterPackageChoice["days"] = [
  {
    title: "Srinagar arrival",
    body: "Pickup from Srinagar airport in a winter-ready private cab. Check in at Hotel Milan or a similar heated hotel. A short shikara on Dal Lake only if the water is calm. Otherwise an early dinner and rest.",
    stay: "Hotel Milan or similar",
    meals: "Dinner",
  },
  {
    title: "Gulmarg, first snow day",
    body: "Drive through Tangmarg. Chains go on the cab if the road needs them. Check in for two nights at Apple Tree Resorts, Mama Palace, or a similar heated hotel. Gondola Phase 1, and Phase 2 if the upper section is open.",
    stay: "Mama Palace, Apple Tree, or similar",
    meals: "Breakfast and dinner",
  },
  {
    title: "Gulmarg, second snow day",
    body: "A second morning for the Gondola, in case wind closed it yesterday. A beginner ski lesson can be arranged, and the fee is paid to the ski school. The afternoon is for sledding or a walk on the meadow.",
    stay: "Same Gulmarg hotel",
    meals: "Breakfast and dinner",
  },
  {
    title: "Back to Srinagar",
    body: "After breakfast, down from Gulmarg. Time for dry fruit and pherans. Heated hotel night in Srinagar. Pack warm layers for the flight.",
    stay: "Hotel Milan or similar",
    meals: "Breakfast and dinner",
  },
  {
    title: "Airport drop",
    body: "Breakfast, then the drive to Srinagar airport. The cab leaves with extra time because winter traffic is slow.",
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
  "Gondola tickets, about ₹800 for Phase 1 and ₹1,000 for Phase 2. The quote uses the live cable-car price.",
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
      hotel: "Heated Hotel Milan or similar in Srinagar; Apple Tree Resorts or Mama Palace or similar in Gulmarg",
      features: ["Gondola, two mornings", "Ski lesson, extra", "Heated Gulmarg hotel"],
      priceBasis: {
        travellers: "Minimum 2 travellers",
        room: "Twin sharing",
        skiing: "Beginner lesson arranged on request; fee and gear paid to the ski school",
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

const reasons = [
  { title: "A desk in Ganderbal", text: "World Compass Holidays answers from Beehama, Ganderbal, the same day before 9pm." },
  { title: "The hotel is named", text: "Mama Palace, Apple Tree, or Hotel Milan. If one is sold out, the quote names the replacement before you pay." },
  { title: "One private cab", text: "Airport pickup, the Tangmarg road, and the return. Chains go on when the road needs them." },
  { title: "A written price first", text: "Nothing is charged on this page. GST, the Gondola, and the advance are on the quote." },
];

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

export const metadata: Metadata = pageMetadata({
  title: "Kashmir New Year Package 2027 | Gulmarg Snow Holiday – World Compass Holidays",
  description:
    "Book your Kashmir New Year 2027 holiday with Gulmarg snow, heated hotels and private transfers. 4-night Gulmarg packages from ₹15,999 per person for January and February travel.",
  path: "/kashmir-new-year-gulmarg",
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
      <LandingTracker />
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
              <p className="gw-kicker">
                {isNewYearSeason
                  ? "Kashmir New Year 2027 · Jan & Feb Snow Packages"
                  : "Kashmir Winter 2027 · January & February Snow Packages"}
              </p>
              <h1>
                {isNewYearSeason
                  ? "Kashmir New Year Snow Holiday Packages"
                  : "Kashmir & Gulmarg Snow Holiday Packages"}
              </h1>
              <p className="gw-lead">
                Experience Gulmarg snow, Gondola rides, comfortable heated hotels and private cab transfers. Our
                4-night Gulmarg package starts at ₹15,999 per person.
              </p>
              <SelectedOffer />
              <a className="gw-btn gw-btn--gold gw-btn--lg gw-hero__cta" href="#ask" data-track="hero_cta">
                Get my free Kashmir tour quote
              </a>
              <ul className="gw-chips" aria-label="Trip types">
                <li>Gondola</li>
                <li>Skiing</li>
                <li>Honeymoon</li>
                <li>Family</li>
                <li>Solo</li>
              </ul>
            </div>

            <div className="gw-ask" id="ask" data-placement="form">
              <h2>Get your free quote</h2>
              {rating ? (
                <a className="gw-proof" href={rating.mapsUrl} target="_blank" rel="noopener noreferrer">
                  <Stars count={Math.round(rating.rating)} />
                  {rating.rating.toFixed(1)} · {rating.total} Google reviews
                </a>
              ) : null}
              <p>Nothing is charged here. We reply the same day, before 9pm.</p>
              <GulmargLeadForm minDate={today} landingPage="/kashmir-new-year-gulmarg" />
            </div>
          </div>
        </section>

        <PackageGrid />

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
            <p className="gw-section-lead">
              {filteredOnly
                ? "Verified traveller reviews from our Google Business Profile."
                : "Recent reviews from our Google Business Profile. Some are about other trips and services we book."}
            </p>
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

        <section className="gw-section gw-section--ivory">
          <h2>Why book with the Ganderbal desk</h2>
          <div className="gw-why">
            {reasons.map((item) => (
              <article key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="gw-section" id="snow">
          <h2>Gondola and skiing in Gulmarg</h2>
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
                <span>Phase 1 is about ₹800. Phase 2 is about ₹1,000. The quote uses the live cable-car price. The upper section closes in high wind.</span>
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
                <span>The solo package includes one beginner lesson and kit for that day. On the other packages the lesson is arranged, and the fee is paid to the ski school.</span>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="gw-section" id="hotels">
          <h2>Your hotels in Gulmarg and Srinagar</h2>
          <div className="gw-hotels">
            <figure>
              <Image
                src={gulmargHotel}
                alt="Hotel Mama Palace in Gulmarg in winter"
                width={1600}
                height={1067}
                sizes="(min-width: 900px) 530px, calc(100vw - 32px)"
              />
              <figcaption>
                Gulmarg
                <span>Mama Palace, Apple Tree Resorts, or a similar heated hotel. Two nights.</span>
              </figcaption>
            </figure>
            <figure>
              <Image
                src={srinagarHotel}
                alt="Hotel Milan in Srinagar"
                width={1600}
                height={1067}
                sizes="(min-width: 900px) 530px, calc(100vw - 32px)"
              />
              <figcaption>
                Srinagar
                <span>Hotel Milan or a similar heated hotel, for the first and last night.</span>
              </figcaption>
            </figure>
          </div>
        </section>

        <SelectedItinerary />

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
            <p>
              Rentals are a separate service and are not included in the holiday package prices. Vehicles, rates and
              booking terms are shared on WhatsApp.
            </p>
          </div>
        </section>

        <SelectedCover />

        <section className="gw-faq">
          <div className="gw-faq__inner">
          <h2>Questions</h2>
          <details>
            <summary>Which travel dates do these prices cover?</summary>
            <p>Arrivals in January and February 2027. For other dates, including New Year week, send your dates and the quote gives the price for those days.</p>
          </details>
          <details>
            <summary>Is ₹15,999 per person or for the room?</summary>
            <p>Per person, for two adults sharing one room. Two people pay ₹31,998 before GST, flights, and Gondola tickets. GST is extra.</p>
          </details>
          <details>
            <summary>Is snowfall guaranteed?</summary>
            <p>No. Gulmarg usually holds snow in January and February, but a storm, a closed road, or wind can change the day. Gondola Phase 2 closes in high wind.</p>
          </details>
          <details>
            <summary>Is the cab private?</summary>
            <p>Yes. The cab is for your group, from Srinagar airport and between Srinagar and Gulmarg.</p>
          </details>
          <details>
            <summary>Is the Gondola included?</summary>
            <p>No. Recent domestic cable-car fares are about ₹800 for Phase 1 and ₹1,000 for Phase 2. The quote uses the live price for your date.</p>
          </details>
          <details>
            <summary>What if it snows too hard to reach Gulmarg?</summary>
            <p>The day is swapped for a place that is open. The upper Gondola closes in high wind even when the road is clear.</p>
          </details>
          <details>
            <summary>Do I pay anything to get a quote?</summary>
            <p>No. Sending the form or a WhatsApp message is free. After you accept a written quote, we tell you the advance and how to pay.</p>
          </details>
          </div>
        </section>

        <section className="gw-close" data-placement="close">
          <h2>Send the dates. We reply with the price.</h2>
          <p>Arrivals in January and February 2027. Nothing is paid on this page.</p>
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
              <dt>Company</dt>
              <dd>World Compass Holidays is a brand of {company}</dd>
            </div>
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
