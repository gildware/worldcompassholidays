"use client";

import Image from "next/image";
import { GwIcon } from "@/components/gulmarg-winter/icons";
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
    /** Extras beyond flights, and Gondola tickets, which apply to every package. */
    extras: string;
  };
  days: { title: string; body: string; stay: string; meals?: string }[];
  included: string[];
  excluded: string[];
};

export const NEW_YEAR_OFFER_END_MS = new Date("2026-12-31T23:59:59+05:30").getTime();
const offerEndLabel = "31 Dec, 11:59 pm IST";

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

const countUnits = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hrs" },
  { key: "mins", label: "Min" },
  { key: "secs", label: "Sec" },
] as const;

function splitTime(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    mins: Math.floor((total % 3600) / 60),
    secs: total % 60,
  };
}

/** Days, hours, minutes and seconds in boxes; "hero" sits in the laptop hero, "strip" under it on phones. */
export function OfferCountdown({ variant }: { variant: "hero" | "strip" }) {
  const active = useOfferActive();
  const [left, setLeft] = useState<ReturnType<typeof splitTime> | null>(null);

  useEffect(() => {
    const tick = () => setLeft(splitTime(NEW_YEAR_OFFER_END_MS - Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!active) return null;

  return (
    <div className={`gw-count gw-count--${variant}`} data-placement="offer">
      <p className="gw-count__label">New Year offer ends in</p>
      <ol className="gw-count__boxes" role="timer" aria-label={`Offer ends ${offerEndLabel}`}>
        {countUnits.map((unit) => (
          <li key={unit.key}>
            <strong>{left ? String(left[unit.key]).padStart(2, "0") : "--"}</strong>
            <span>{unit.label}</span>
          </li>
        ))}
      </ol>
      <p className="gw-count__note">Ends {offerEndLabel} · 30 Dec–2 Jan on request</p>
    </div>
  );
}

function OfferPrice({ price, priceLabel }: { price: number; priceLabel: string }) {
  const active = useOfferActive();
  const offer = winterOffer(price);
  const was = active ? (
    <span className="gw-was">
      <s>{offer.wasLabel}</s>
      <em>{offer.percent}% off</em>
    </span>
  ) : null;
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
  return <OfferCountdown variant="strip" />;
}

function PackageLead() {
  const active = useOfferActive();
  return (
    <p className="gw-section-lead">
      Price per person.{active ? " Crossed-out price is the usual rate." : ""}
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
      <p className="gw-gift">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="8" width="18" height="4" rx="1" />
          <path d="M12 8v13M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8" />
          <path d="M12 8c-1.5-4-5.5-4-5.5-1.5C6.5 8 9 8 12 8Zm0 0c1.5-4 5.5-4 5.5-1.5C17.5 8 15 8 12 8Z" />
        </svg>
        <span>
          <strong>Book with us, get a free gift.</strong> Complimentary welcome and farewell gifts with your booking.
        </span>
      </p>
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
                <OfferPrice price={item.priceFrom} priceLabel={item.priceLabel} />
                <dl className="gw-basis">
                  <div>
                    <dt>For</dt>
                    <dd>
                      {item.priceBasis.travellers} · {item.priceBasis.room}
                    </dd>
                  </div>
                  <div>
                    <dt>Hotel</dt>
                    <dd>{item.hotel}</dd>
                  </div>
                  <div>
                    <dt>Extra</dt>
                    <dd>
                      Flights, Gondola tickets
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
                  <GwIcon name="quote" />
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
      <p className="gw-section-lead">{selected.title}</p>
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
