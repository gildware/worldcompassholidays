"use client";

import Image from "next/image";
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
  priceBasis: {
    travellers: string;
    room: string;
    skiing: string;
    /** Extras beyond GST, flights, and Gondola tickets, which apply to every package. */
    extras: string;
  };
  days: { title: string; body: string; stay: string; meals?: string }[];
  included: string[];
  excluded: string[];
};

export const NEW_YEAR_OFFER_END_MS = new Date("2026-12-31T23:59:59+05:30").getTime();
const offerEndLabel = "31 Dec 2026, 11:59 pm IST";

function inr(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

function winterOffer(price: number) {
  const was = Math.ceil(price / 0.8 / 100) * 100 - 1;
  const percent = Math.round(((was - price) / was) * 100);
  return { was, percent, wasLabel: inr(was) };
}

/** True until the New Year offer ends; flips off in the open tab when the deadline passes. */
function useOfferActive() {
  const [active, setActive] = useState(() => Date.now() < NEW_YEAR_OFFER_END_MS);
  useEffect(() => {
    const left = NEW_YEAR_OFFER_END_MS - Date.now();
    // setTimeout overflows past ~24.8 days; a tab left open that long re-checks on reload.
    if (left <= 0 || left > 2_147_000_000) return;
    const id = window.setTimeout(() => setActive(false), left);
    return () => window.clearTimeout(id);
  }, []);
  return active;
}

function timeLeft(ms: number) {
  const minutes = Math.floor(ms / 60000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;
  return days > 0 ? `${days}d ${hours}h ${mins}m left` : `${hours}h ${mins}m left`;
}

function OfferTimer() {
  const active = useOfferActive();
  const [left, setLeft] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => {
      const ms = NEW_YEAR_OFFER_END_MS - Date.now();
      setLeft(ms > 0 ? timeLeft(ms) : null);
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  if (!active) return null;

  return (
    <p className="gw-timer">
      <span>New Year offer ends {offerEndLabel}</span>
      <strong aria-hidden={left ? undefined : true}>{left ?? "\u00a0"}</strong>
    </p>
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
  const active = useOfferActive();
  const offer = winterOffer(price);
  const was = active ? (
    <span className="gw-was">
      <s>{offer.wasLabel}</s>
      <em>{offer.percent}% off</em>
    </span>
  ) : null;
  if (variant === "hero") {
    return (
      <p className="gw-price">
        {was}
        <strong>
          {priceLabel} <small>per person</small>
        </strong>
        <span>{note}</span>
      </p>
    );
  }
  return (
    <p className="gw-packages__price">
      {was}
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

function shownPackage(choice: NonNullable<ReturnType<typeof usePackageChoice>>) {
  return choice.selected ?? choice.packages.find((item) => item.slug === "winter-white-gulmarg") ?? choice.packages[0];
}

function goToForm() {
  const ask = document.getElementById("ask");
  if (!ask) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  ask.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  // On touch screens, focusing would pop the keyboard over the scroll.
  if (window.matchMedia("(pointer: fine)").matches) {
    ask.querySelector<HTMLInputElement>('input[name="name"]')?.focus({ preventScroll: true });
  }
}

export function SelectedOffer() {
  const choice = usePackageChoice();
  const active = useOfferActive();
  if (!choice) return null;
  const item = shownPackage(choice);

  return (
    <div className="gw-offer">
      <p className="gw-offer__name">{item.title}</p>
      <OfferPrice price={item.priceFrom} priceLabel={item.priceLabel} note={`${inr(item.priceFrom * 2)} for two · before GST`} variant="hero" />
      <ul className="gw-facts">
        <li>{item.durationLabel}</li>
        <li>{item.priceBasis.room}</li>
        <li>{item.priceBasis.travellers}</li>
        <li>GST extra</li>
        <li>Flights and Gondola tickets extra</li>
      </ul>
      <OfferTimer />
      {active ? (
        <p className="gw-peak-note">
          <strong>30 Dec – 2 Jan peak dates:</strong> limited rooms, custom quote on request. Shown rates apply to Jan &amp; Feb 2027 arrivals.
        </p>
      ) : null}
    </div>
  );
}

function PackageLead() {
  const active = useOfferActive();
  return (
    <p className="gw-section-lead">
      Prices are per person, before GST. Every card lists who it is for, the room basis, the hotels, and what costs extra.
      {active ? " The crossed-out figure is the usual rate. The New Year offer ends 31 Dec 2026." : ""}
    </p>
  );
}

export function PackageGrid() {
  const choice = usePackageChoice();
  if (!choice) return null;

  return (
    <section className="gw-section" id="packages" data-placement="packages">
      <h2>Kashmir winter packages</h2>
      <PackageLead />
      <div className="gw-packages">
        {choice.packages.map((item) => {
          const on = item.slug === choice.slug;
          return (
            <article className={on ? "is-on" : undefined} data-tone={item.audience.toLowerCase()} key={item.slug}>
              <Image
                src={item.image}
                alt={item.imageAlt}
                width={1280}
                height={720}
                sizes="(min-width: 900px) 520px, calc(100vw - 32px)"
              />
              <div>
                <p className="gw-packages__badge">
                  {item.popular ? "Best · " : ""}
                  {item.audience}
                </p>
                <h3>{item.title}</h3>
                <p className="gw-packages__meta">
                  {item.durationLabel}
                  <span>{item.destinations}</span>
                </p>
                <OfferPrice price={item.priceFrom} priceLabel={item.priceLabel} note="" variant="card" />
                <dl className="gw-basis">
                  <div>
                    <dt>Travellers</dt>
                    <dd>{item.priceBasis.travellers}</dd>
                  </div>
                  <div>
                    <dt>Room</dt>
                    <dd>{item.priceBasis.room}</dd>
                  </div>
                  <div>
                    <dt>Hotels</dt>
                    <dd>{item.hotel}</dd>
                  </div>
                  <div>
                    <dt>Skiing</dt>
                    <dd>{item.priceBasis.skiing}</dd>
                  </div>
                  <div>
                    <dt>Extra</dt>
                    <dd>
                      GST, flights, Gondola tickets
                      {item.priceBasis.extras ? `, ${item.priceBasis.extras}` : ""}
                    </dd>
                  </div>
                </dl>
                <ul className="gw-packages__features">
                  {item.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <details className="gw-packages__days">
                  <summary>Day by day · {item.days.length} days</summary>
                  <ol>
                    {item.days.map((day, index) => (
                      <li key={`${item.slug}-${day.title}`}>
                        <span>Day {index + 1}</span>
                        {day.title}
                      </li>
                    ))}
                  </ol>
                </details>
                <button
                  type="button"
                  data-track="package_enquiry"
                  data-package={item.slug}
                  onClick={() => {
                    choice.choose(item.slug);
                    goToForm();
                  }}
                >
                  {on ? "Selected · get my quote" : "Get a quote for this package"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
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
              <h3>{day.title}</h3>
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
      <p className="gw-section-lead">{selected.title}</p>
      <div className="gw-split">
        <article>
          <h3>Included</h3>
          <ul className="gw-yes">
            {selected.included.map((item) => (
              <li key={item}>
                <span className="gw-mark" aria-hidden="true">✓</span>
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
                <span className="gw-mark" aria-hidden="true">–</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
