"use client";

import { useEffect } from "react";

type LandingEvent =
  | "hero_cta_click"
  | "quote_cta_click"
  | "package_enquiry_click"
  | "whatsapp_click"
  | "phone_click"
  | "generate_lead";

type Params = Record<string, string | number>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Google Ads `send_to` values (`AW-…/label`). Unset means the event is sent without a conversion. */
const conversions: Record<LandingEvent, string | undefined> = {
  generate_lead: process.env.NEXT_PUBLIC_GADS_SEND_TO_LEAD,
  whatsapp_click: process.env.NEXT_PUBLIC_GADS_SEND_TO_WHATSAPP,
  phone_click: process.env.NEXT_PUBLIC_GADS_SEND_TO_PHONE,
  package_enquiry_click: process.env.NEXT_PUBLIC_GADS_SEND_TO_PACKAGE,
  hero_cta_click: process.env.NEXT_PUBLIC_GADS_SEND_TO_HERO_CTA,
  quote_cta_click: undefined,
};

function gtag(...args: unknown[]) {
  if (typeof window.gtag === "function") {
    window.gtag(...args);
    return;
  }
  window.dataLayer = window.dataLayer || [];
  // gtag commands must be pushed as an `arguments` object, not an array.
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

/** Never pass names, phone numbers, or other personal data in `params`. */
export function trackLandingEvent(name: LandingEvent, params: Params = {}) {
  if (typeof window === "undefined") return;
  gtag("event", name, { landing: "kashmir_new_year_gulmarg", ...params });
  const sendTo = conversions[name]?.trim();
  if (sendTo) {
    gtag("event", "conversion", {
      send_to: sendTo,
      ...(params.transaction_id ? { transaction_id: params.transaction_id } : {}),
    });
  }
}

function placementOf(el: Element) {
  return el.closest("[data-placement]")?.getAttribute("data-placement") || "page";
}

/** One delegated listener for every call, WhatsApp, and quote button inside `.gw`. */
export function LandingTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const el = (event.target as Element | null)?.closest?.("a, button");
      if (!el || !el.closest(".gw")) return;
      const href = el.getAttribute("href") || "";
      const placement = placementOf(el);
      const kind = el.getAttribute("data-track");
      if (href.startsWith("tel:")) trackLandingEvent("phone_click", { placement });
      else if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) trackLandingEvent("whatsapp_click", { placement });
      else if (kind === "hero_cta") trackLandingEvent("hero_cta_click", { placement });
      else if (kind === "quote_cta") trackLandingEvent("quote_cta_click", { placement });
      else if (kind === "package_enquiry") {
        trackLandingEvent("package_enquiry_click", {
          placement,
          package_slug: el.getAttribute("data-package") || "unknown",
        });
      }
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}

/** Fires once per enquiry reference, so reloading the thank-you page does not count twice. */
export function LeadConversion({ reference, packageSlug }: { reference: string; packageSlug: string | null }) {
  useEffect(() => {
    const key = `gw-lead:${reference}`;
    try {
      if (window.localStorage.getItem(key)) return;
      window.localStorage.setItem(key, "1");
    } catch {
      // Private mode: still report; transaction_id lets Google Ads drop duplicates.
    }
    trackLandingEvent("generate_lead", {
      transaction_id: reference,
      package_slug: packageSlug || "unsure",
    });
  }, [reference, packageSlug]);
  return null;
}
