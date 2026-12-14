"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type WinterPackageChoice = {
  slug: string;
  title: string;
  durationLabel: string;
  destinations: string;
  priceFrom: number;
  priceLabel: string;
  image: string;
  imageAlt: string;
  hotel: string;
  popular: boolean;
  audience: string;
  features: string[];
  days: { title: string; body: string; stay: string; meals?: string }[];
  included: string[];
  excluded: string[];
};

const newYearOfferEnd = new Date("2026-12-31T23:59:59+05:30").getTime();

function inr(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

export function winterOffer(price: number) {
  const was = Math.ceil(price / 0.8 / 100) * 100 - 1;
  const percent = Math.round(((was - price) / was) * 100);
  return { was, percent, wasLabel: inr(was) };
}

function offerDeadline(now: number) {
  if (now < newYearOfferEnd) return newYearOfferEnd;
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(now));
  return new Date(`${day}T23:59:59+05:30`).getTime();
}

function splitLeft(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export function OfferTimer({ tone = "hero" }: { tone?: "hero" | "page" }) {
  const [left, setLeft] = useState<ReturnType<typeof splitLeft> | null>(null);

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      setLeft(splitLeft(offerDeadline(now) - now));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const units = [
    ["days", left?.days],
    ["hours", left?.hours],
    ["mins", left?.minutes],
    ["secs", left?.seconds],
  ] as const;

  if (tone === "hero") {
    const clock = left
      ? `${left.days}d ${String(left.hours).padStart(2, "0")}h ${String(left.minutes).padStart(2, "0")}m ${String(left.seconds).padStart(2, "0")}s`
      : "–";
    return (
      <p className="gw-timer gw-timer--hero">
        <span>New Year offer · 20% off · ends in</span>
        <strong>{clock}</strong>
      </p>
    );
  }

  return (
    <div className={`gw-timer gw-timer--${tone}`}>
      <p className="gw-timer__label">New Year offer · 20% off · ends in</p>
      <div className="gw-timer__digits" aria-live="polite">
        {units.map(([label, value]) => (
          <span key={label}>
            <strong>{value == null ? "–" : String(value).padStart(2, "0")}</strong>
            <small>{label}</small>
          </span>
        ))}
      </div>
    </div>
  );
}

function OfferPrice({
  price,
  priceLabel,
  note,
  variant,
}: {
  price: number;
  priceLabel: string;
  note: string;
  variant: "hero" | "card";
}) {
  const offer = winterOffer(price);
  if (variant === "hero") {
    return (
      <p className="gw-price">
        <span className="gw-was">
          <s>{offer.wasLabel}</s>
          <em>{offer.percent}% off</em>
        </span>
        <strong>
          {priceLabel} <small>per person</small>
        </strong>
        <span>{note}</span>
      </p>
    );
  }
  return (
    <p className="gw-packages__price">
      <span className="gw-was">
        <s>{offer.wasLabel}</s>
        <em>{offer.percent}% off</em>
      </span>
      <strong>
        {priceLabel} <small>per person</small>
      </strong>
    </p>
  );
}

const PackageChoiceContext = createContext<{
  packages: WinterPackageChoice[];
  slug: string;
  selected: WinterPackageChoice | null;
  choose: (slug: string) => void;
} | null>(null);

export function usePackageChoice() {
  return useContext(PackageChoiceContext);
}

export function PackageChoiceProvider({
  packages,
  initialSlug,
  children,
}: {
  packages: WinterPackageChoice[];
  initialSlug: string;
  children: ReactNode;
}) {
  const [slug, setSlug] = useState(initialSlug);
  const selected = packages.find((item) => item.slug === slug) ?? null;
  return (
    <PackageChoiceContext.Provider value={{ packages, slug, selected, choose: setSlug }}>
      {children}
    </PackageChoiceContext.Provider>
  );
}

export function SelectedOffer() {
  const choice = usePackageChoice();
  if (!choice) return null;
  const { selected } = choice;
  if (!selected) {
    return (
      <>
        <h1>Kashmir New Year in Gulmarg.</h1>
        <p className="gw-lead">Winter snow, a honeymoon, a family meadow trip, or a beginner ski. Heated hotels and a private cab. The price below is the New Year offer for January and February. Flights and the Gondola are extra.</p>
        <OfferPrice price={15999} priceLabel="₹15,999" note="₹31,998 for two · 4 nights · before GST" variant="hero" />
        <OfferTimer />
      </>
    );
  }
  const forTwo = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(selected.priceFrom * 2);

  return (
    <>
      <h1>{selected.title}</h1>
      <p className="gw-lead">
        {selected.durationLabel}. {selected.destinations}. Heated stays and a private cab. Flights are extra.
      </p>
      <OfferPrice price={selected.priceFrom} priceLabel={selected.priceLabel} note={`${forTwo} for two · before GST`} variant="hero" />
      <OfferTimer />
    </>
  );
}

export function PackageGrid() {
  const choice = usePackageChoice();
  if (!choice) return null;

  return (
    <section className="gw-section" id="packages">
      <h2>The packages</h2>
      <p className="gw-section-lead">Every price on this page is the New Year offer. The crossed-out figure is the usual rate.</p>
      <OfferTimer tone="page" />
      <div className="gw-packages">
        {choice.packages.map((item) => {
          const on = item.slug === choice.slug;
          const tone = item.audience.toLowerCase();
          const bento = item.popular ? "best" : item.audience === "Solo" ? "wide" : item.audience === "Honeymoon" ? "a" : "b";
          return (
            <article className={`${item.popular ? "is-best" : ""} ${on ? "is-on" : ""}`} data-bento={bento} data-tone={tone} key={item.slug}>
              <img src={item.image} alt={item.imageAlt} />
              <div>
                <p className="gw-packages__badge">{item.popular ? "Best · " : ""}{item.audience}</p>
                <h3>{item.title}</h3>
                <p>
                  {item.durationLabel}
                  <span>{item.destinations}</span>
                </p>
                <OfferPrice price={item.priceFrom} priceLabel={item.priceLabel} note="" variant="card" />
                <ul className="gw-packages__features">
                  {item.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <ol>
                  {item.days.map((day, index) => (
                    <li key={`${item.slug}-${day.title}`}>
                      <span>Day {index + 1}</span>
                      {day.title}
                    </li>
                  ))}
                </ol>
                <button type="button" onClick={() => choice.choose(item.slug)}>
                  {on ? "Chosen" : "Choose this"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function shownPackage(choice: NonNullable<ReturnType<typeof usePackageChoice>>) {
  return choice.selected ?? choice.packages.find((item) => item.slug === "winter-white-gulmarg") ?? choice.packages[0];
}

export function SelectedItinerary() {
  const choice = usePackageChoice();
  if (!choice) return null;
  const selected = shownPackage(choice);

  return (
    <section className="gw-section" id="itinerary">
      <h2>Day by day</h2>
      <div className="gw-tabs" role="tablist" aria-label="Package">
        {choice.packages.map((item) => (
          <button
            key={item.slug}
            type="button"
            role="tab"
            aria-selected={item.slug === selected.slug}
            className={item.slug === selected.slug ? "is-on" : ""}
            onClick={() => choice.choose(item.slug)}
          >
            {item.audience}
          </button>
        ))}
      </div>
      <p className="gw-section-lead">{selected.title}. {selected.hotel}</p>
      <ol className={`gw-days gw-days--${selected.audience.toLowerCase()}`}>
        {selected.days.map((day) => (
          <li key={`${selected.slug}-${day.title}`}>
            <div>
              <strong>{day.title}</strong>
              <p>{day.body}</p>
              <p className="gw-day-meta">
                <span>Stay · {day.stay}</span>
                {day.meals ? <span>{day.meals}</span> : null}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function SelectedCover() {
  const choice = usePackageChoice();
  if (!choice) return null;
  const selected = shownPackage(choice);

  return (
    <section className="gw-section" id="included">
      <h2>What the price covers</h2>
      <div className="gw-split">
        <article>
          <h3>Included</h3>
          <ul className="gw-yes">
            {selected.included.map((item) => (
              <li key={item}>
                <span className="gw-mark">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>
        <article>
          <h3>Not included</h3>
          <ul className="gw-no">
            {selected.excluded.map((item) => (
              <li key={item}>
                <span className="gw-mark">–</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
