import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";
import { BrandMark } from "@/components/worldcompassholiday/BrandLogo";
import { GulmargLeadForm } from "@/components/gulmarg-snow/GulmargLeadForm";
import {
  PackageChoiceProvider,
  PackageGrid,
  SelectedCover,
  SelectedItinerary,
  SelectedOffer,
  type WinterPackageChoice,
} from "@/components/gulmarg-winter/package-choice";
import { theme } from "@/config/theme";
import { kashmirNewYearLanding } from "@/lib/kashmir-new-year";
import { getSiteSettings } from "@/lib/brand";
import { getGoogleReviewsForPlace } from "@/lib/google-reviews";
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
const instagramHref = "https://www.instagram.com/worldcompass_holidays/";
const gulmargFilms = [
  {
    title: "Gulmarg Gondola",
    href: "/tours/gulmarg-skiing-holiday",
    image: "/uploads/tours/gulmarg-skiing-holiday-g3.jpg",
    focus: "62% 28%",
  },
  {
    title: "Ski mountains",
    href: "/tours/gulmarg-beginner-ski-package",
    image: "/uploads/tours/gulmarg-beginner-ski-package-g4.jpg",
    focus: "center 42%",
  },
  {
    title: "Snow meadow",
    href: "/tours/family-snow-gulmarg-special",
    image: "/uploads/tours/gulmarg-beginner-ski-package-g3.jpg",
    focus: "88% 40%",
  },
];
const photo = "/uploads/tours/gulmarg-beginner-ski-package-g1.jpg";
const gulmargHotel = "/uploads/hotels/mama-palace-gulmarg-cover.jpg";
const srinagarHotel = "/uploads/hotels/milan-srinagar-cover.jpg";

const whatsAppText =
  "Hello, I want a Kashmir New Year package in Gulmarg for January or February. Arrival date: . Travellers: . Please send the itinerary and price.";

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
  extra: Pick<WinterPackageChoice, "title" | "audience" | "features" | "image" | "imageAlt" | "popular"> &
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

const packages: WinterPackageChoice[] = [
  fromCatalog("winter-white-gulmarg", {
    title: "Kashmir New Year · Gulmarg Winter",
    audience: "Winter",
    popular: true,
    image: "/uploads/tours/package-new-year.jpg",
    imageAlt: "Travellers with sparklers in the Gulmarg snow",
    features: ["Gondola, two mornings", "Ski lesson, extra", "Heated Gulmarg hotel"],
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
    features: ["Candlelight dinner", "Gondola snow day", "Decorated houseboat"],
  }),
  fromCatalog("family-snow-gulmarg-special", {
    title: "Family Gulmarg Winter",
    audience: "Family",
    popular: false,
    image: "/uploads/tours/package-family.jpg",
    imageAlt: "A family playing in the Gulmarg snow",
    features: ["Meadow sleds", "Gondola, optional", "Shikara in Srinagar"],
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

const reasons = [
  { title: "A desk in Ganderbal", text: "World Compass Holidays answers from Beehama, Ganderbal, the same day before 9pm." },
  { title: "The hotel is named", text: "Mama Palace, Apple Tree, or Hotel Milan. If one is sold out, the quote names the replacement before you pay." },
  { title: "One private cab", text: "Airport pickup, the Tangmarg road, and the return. Chains go on when the road needs them." },
  { title: "A written price first", text: "Nothing is charged on this page. GST, the Gondola, and the advance are on the quote." },
];

export const metadata: Metadata = pageMetadata({
  title: "Kashmir New Year in Gulmarg",
  description:
    "Kashmir New Year packages in Gulmarg: winter snow, honeymoon, family, and a beginner ski. January and February from ₹12,999 per person before GST. Gondola tickets are extra.",
  path: "/kashmir-new-year-gulmarg",
  image: photo,
  imageAlt: "Snow and the Gulmarg Gondola",
  keywords: [
    "Kashmir New Year",
    "Gulmarg winter",
    "Gulmarg honeymoon",
    "Kashmir winter package",
    "Gulmarg ski",
    "Gulmarg Gondola",
  ],
});

function todayInIndia() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

function Icon({ name }: { name: "phone" | "whatsapp" | "check" | "minus" }) {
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
  const paths = {
    phone: "M8 4h2l1.2 3-1.6 1a12 12 0 0 0 5.4 5.4l1-1.6L19 13v2a2 2 0 0 1-2.2 2A16 16 0 0 1 6 8.2 2 2 0 0 1 8 4z",
    check: "M5 12.5 9.2 17 19 7",
    minus: "M6 12h12",
  };
  return (
    <svg className="gw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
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
  const settings = await getSiteSettings();
  const home = await getHomePageContent();
  const reviews = home.reviews.placeId.trim() ? await getGoogleReviewsForPlace(home.reviews.placeId) : null;
  const whatsApp = whatsAppHref(settings.whatsapp || theme.contact.whatsapp);
  const whatsAppLink = whatsApp ? `${whatsApp}?text=${encodeURIComponent(whatsAppText)}` : null;
  const rating = reviews && reviews.rating > 0 && reviews.total > 0 ? reviews : null;
  const quotes = reviews?.reviews ?? [];

  return (
    <PackageChoiceProvider packages={packages} initialSlug="unsure">
    <div className={`gw ${display.variable}`} translate="no" data-skip-i18n="">
      <header className="gw-bar">
        <a className="gw-brand" href="#ask">
          <BrandMark />
          <span>
            <span className="gw-brand__name">World Compass</span>
            <span className="gw-brand__place">Holidays · Ganderbal</span>
          </span>
        </a>
        <div className="gw-bar__actions">
          <a className="gw-bar__call" href={phoneHref}>
            <Icon name="phone" />
            <span className="gw-bar__call-label">Call</span>
            <span className="gw-bar__number">{phoneDisplay}</span>
          </a>
          <a className="gw-bar__ig" href={instagramHref} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
          {whatsAppLink ? (
            <a className="gw-bar__wa" href={whatsAppLink} target="_blank" rel="noopener noreferrer">
              <Icon name="whatsapp" /> WhatsApp
            </a>
          ) : null}
        </div>
      </header>

      <main>
        <section className="gw-hero">
          <img className="gw-hero__photo" src={photo} alt="Snow and the Gulmarg Gondola" />
          <div className="gw-hero__shade" />
          <div className="gw-hero__grid">
            <div className="gw-hero__copy">
              <p className="gw-kicker">Kashmir New Year · January and February</p>
              <SelectedOffer />
              <ul className="gw-chips">
                <li>Gondola</li>
                <li>Skiing</li>
                <li>Honeymoon</li>
                <li>Family</li>
                <li>Solo</li>
              </ul>
            </div>

            <div className="gw-ask" id="ask">
              {rating ? (
                <a className="gw-proof" href={rating.mapsUrl} target="_blank" rel="noopener noreferrer">
                  <Stars count={Math.round(rating.rating)} />
                  {rating.rating.toFixed(1)} · {rating.total} Google reviews
                </a>
              ) : null}
              <p>Nothing is charged here. We reply the same day, before 9pm.</p>
              <GulmargLeadForm minDate={todayInIndia()} landingPage="/kashmir-new-year-gulmarg" />
            </div>
          </div>
        </section>

        <section className="gw-section" id="snow">
          <h2>Gondola and skiing</h2>
          <div className="gw-hotels">
            <figure>
              <img src="/uploads/tours/gulmarg-gondola-cabin.jpg" alt="The Gulmarg Gondola cabin" />
              <figcaption>
                Gondola
                <span>Phase 1 is about ₹800. Phase 2 is about ₹1,000. The quote uses the live cable-car price. The upper section closes in high wind.</span>
              </figcaption>
            </figure>
            <figure>
              <img src="/uploads/tours/gulmarg-skier.jpg" alt="A skier on the Gulmarg slope" />
              <figcaption>
                Skiing
                <span>The solo package includes one beginner lesson and kit for that day. On the other packages the lesson is arranged, and the fee is paid to the ski school.</span>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="gw-section" id="films">
          <h2>Gulmarg on film</h2>
          <p className="gw-section-lead">
            Short films from our Gulmarg trips. Watch them on{" "}
            <a href={instagramHref} target="_blank" rel="noopener noreferrer">
              Instagram @worldcompass_holidays
            </a>
            .
          </p>
          <div className="gw-reels">
            {gulmargFilms.map((film) => (
              <a className="gw-reel" key={film.href} href={instagramHref} target="_blank" rel="noopener noreferrer">
                <img src={film.image} alt="" style={{ objectPosition: film.focus }} />
                <span className="gw-reel__play" aria-hidden="true" />
                <span className="gw-reel__caption">
                  <span>Reel</span>
                  <strong>{film.title}</strong>
                </span>
              </a>
            ))}
          </div>
        </section>

        <PackageGrid />

        <section className="gw-section" id="hotels">
          <h2>The hotels</h2>
          <div className="gw-hotels">
            <figure>
              <img src={gulmargHotel} alt="Hotel Mama Palace in Gulmarg" />
              <figcaption>
                Gulmarg
                <span>Mama Palace, Apple Tree Resorts, or a similar heated hotel. Two nights.</span>
              </figcaption>
            </figure>
            <figure>
              <img src={srinagarHotel} alt="Hotel Milan in Srinagar" />
              <figcaption>
                Srinagar
                <span>Hotel Milan or a similar heated hotel, for the first and last night.</span>
              </figcaption>
            </figure>
          </div>
        </section>

        <SelectedItinerary />
        <SelectedCover />

        <section className="gw-section gw-section--ivory">
          <h2>Why the Ganderbal desk</h2>
          <div className="gw-why">
            {reasons.map((item) => (
              <article key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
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
            {quotes.length > 0 ? (
              <ul className="gw-quotes">
                {quotes.map((review) => (
                  <li key={review.id}>
                    <div className="gw-quotes__who">
                      {review.profilePhotoUrl ? (
                        <img src={review.profilePhotoUrl} alt="" referrerPolicy="no-referrer" />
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

        <section className="gw-faq">
          <div className="gw-faq__inner">
          <h2>Questions</h2>
          <details>
            <summary>Is ₹15,999 per person or for the room?</summary>
            <p>Per person, the New Year offer rate, for two adults sharing one room, in January and February. The usual rate is ₹19,999. Two people pay ₹31,998 before GST, flights, and Gondola tickets. GST is extra.</p>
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
          </div>
        </section>

        <section className="gw-close">
          <h2>Send the dates. We reply with the price.</h2>
          <p>January and February. Nothing is paid on this page.</p>
          <div className="gw-close__actions">
            <a className="gw-btn gw-btn--gold" href="#ask">
              Get the itinerary
            </a>
            {whatsAppLink ? (
              <a className="gw-btn gw-btn--line" href={whatsAppLink} target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" /> WhatsApp
              </a>
            ) : null}
          </div>
          <p className="gw-address">World Compass Holidays, Beehama, Ganderbal, Jammu and Kashmir 191201.</p>
        </section>
      </main>

      <div className="gw-dock">
        <a href={phoneHref}>
          <Icon name="phone" /> Call
        </a>
        {whatsAppLink ? (
          <a href={whatsAppLink} target="_blank" rel="noopener noreferrer">
            <Icon name="whatsapp" /> WhatsApp
          </a>
        ) : null}
      </div>
    </div>
    </PackageChoiceProvider>
  );
}
