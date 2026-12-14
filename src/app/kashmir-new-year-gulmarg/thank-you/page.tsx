import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";
import { BrandMark } from "@/components/worldcompassholiday/BrandLogo";
import { theme } from "@/config/theme";
import { getSiteSettings } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";
import { whatsAppHref } from "@/lib/visa";
import "../gulmarg-winter.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
  variable: "--font-gw",
});

const phoneDisplay = "+91 70064 22204";
const phoneHref = "tel:+917006422204";

export const metadata: Metadata = pageMetadata({
  title: "Enquiry received",
  description: "The Ganderbal desk has the dates and will reply the same day, before 9pm.",
  path: "/kashmir-new-year-gulmarg/thank-you",
  index: false,
});

function enquiryReference(value: string | string[] | undefined) {
  const ref = Array.isArray(value) ? value[0] : value;
  return ref && /^BK-[A-Z0-9]+$/.test(ref) ? ref : null;
}

export default async function KashmirEnquiryThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  const reference = enquiryReference((await searchParams).ref);
  const settings = await getSiteSettings();
  const whatsApp = whatsAppHref(settings.whatsapp || theme.contact.whatsapp);
  const whatsAppText = reference
    ? `Hello, my Gulmarg enquiry reference is ${reference}. Please send the itinerary and price.`
    : "Hello, I sent a Gulmarg enquiry. Please send the itinerary and price.";
  const whatsAppLink = whatsApp ? `${whatsApp}?text=${encodeURIComponent(whatsAppText)}` : null;

  return (
    <div
      className={`gw ${display.variable}`}
      translate="no"
      data-skip-i18n=""
      data-enquiry-conversion={reference ? "true" : "false"}
    >
      <header className="gw-bar">
        <a className="gw-brand" href="/kashmir-new-year-gulmarg">
          <BrandMark />
          <span>
            <span className="gw-brand__name">World Compass</span>
            <span className="gw-brand__place">Holidays · Ganderbal</span>
          </span>
        </a>
        <div className="gw-bar__actions">
          <a className="gw-bar__call" href={phoneHref}>
            <span className="gw-bar__call-label">Call</span>
            <span className="gw-bar__number">{phoneDisplay}</span>
          </a>
          {whatsAppLink ? (
            <a className="gw-bar__wa" href={whatsAppLink} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          ) : null}
        </div>
      </header>

      <main>
        <section className="gw-thanks">
          <p className="gw-kicker">Kashmir New Year in Gulmarg</p>
          <h1>The desk has your dates.</h1>
          <p>We reply the same day, before 9pm, with the itinerary and price. Nothing is charged on this page.</p>
          {reference ? (
            <p className="gw-thanks__ref">
              Reference <strong>{reference}</strong>
            </p>
          ) : (
            <p className="gw-thanks__ref">If you did not just send the form, go back and submit your dates.</p>
          )}
          <div className="gw-close__actions">
            <a className="gw-btn gw-btn--gold" href="/kashmir-new-year-gulmarg">
              Back to the packages
            </a>
            {whatsAppLink ? (
              <a className="gw-btn gw-btn--line" href={whatsAppLink} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            ) : null}
          </div>
          <p className="gw-address">World Compass Holidays, Beehama, Ganderbal, Jammu and Kashmir 191201.</p>
        </section>
      </main>
    </div>
  );
}
