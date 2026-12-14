"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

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
        <p className="gw-lead">Winter snow, a honeymoon, a family meadow trip, or a beginner ski. Heated hotels and a private cab. The ₹15,999 rate is January and February. New Year week is quoted on its own. Flights and the Gondola are extra.</p>
        <p className="gw-price">
          <strong>
            ₹15,999 <small>per person</small>
          </strong>
          <span>₹31,998 for two · 4 nights · before GST</span>
        </p>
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
      <p className="gw-price">
        <strong>
          {selected.priceLabel} <small>per person</small>
        </strong>
        <span>{forTwo} for two · before GST</span>
      </p>
    </>
  );
}

export function PackageGrid() {
  const choice = usePackageChoice();
  if (!choice) return null;

  return (
    <section className="gw-section" id="packages">
      <h2>The packages</h2>
      <div className="gw-packages">
        {choice.packages.map((item) => {
          const on = item.slug === choice.slug;
          const bento = item.popular ? "best" : item.audience === "Solo" ? "wide" : item.audience === "Honeymoon" ? "a" : "b";
          return (
            <article className={`${item.popular ? "is-best" : ""} ${on ? "is-on" : ""}`} data-bento={bento} key={item.slug}>
              <img src={item.image} alt={item.imageAlt} />
              <div>
                <p className="gw-packages__badge">{item.popular ? "Best · " : ""}{item.audience}</p>
                <h3>{item.title}</h3>
                <p>
                  {item.durationLabel}
                  <span>{item.destinations}</span>
                </p>
                <p className="gw-packages__price">
                  {item.priceLabel} <small>per person</small>
                </p>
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
                  {on ? "Chosen" : "Choose"}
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
      <ol className="gw-days">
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
