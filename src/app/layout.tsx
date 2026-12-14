import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { Noto_Naskh_Arabic, Noto_Sans_Devanagari, Noto_Sans_Hebrew } from "next/font/google";
import { theme } from "@/config/theme";
import { DocumentLocale } from "@/components/i18n/DocumentLocale";
import { I18nProvider } from "@/components/i18n/I18nProvider";
import { PhraseApplier } from "@/components/i18n/PhraseApplier";
import { getDocumentLocale, getMessages, getPathname, getUiDictionary, getUserLocale } from "@/i18n/get-locale";
import { localeDir, type Locale } from "@/i18n/locales";
import { RotatingFavicon } from "@/components/worldcompassholiday/RotatingFavicon";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";
import { ViewportReset } from "@/components/pwa/ViewportReset";
import { KeyboardAvoid } from "@/components/pwa/KeyboardAvoid";
import { MobileAppHeader } from "@/components/pwa/MobileAppHeader";
import { MobileTabBar } from "@/components/pwa/MobileTabBar";
import { SerwistProvider } from "@/components/pwa/SerwistProvider";
import { FavoriteToast } from "@/components/favorites/FavoriteToast";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";
import { getSiteSettings } from "@/lib/brand";
import { defaultShareImage, siteKeywords, siteName, siteOrigin } from "@/lib/seo";
import "./globals.css";
import "@/styles/mobile-app-shell.css";
import "@/styles/whatsapp-float.css";
/* Listing CSS ships with the shell so a phone navigation already has the
   mobile rules. Loading them only with the page let iOS paint the desktop
   grid first and keep that zoomed-out layout until a refresh. */
import "@/components/tour-list/catalog/tour-catalog.css";
import "@/styles/hotel-list-stay.css";
import "@/styles/listing-app.css";
import "@/styles/locale.css";

// Pages read the live database. A production image must not freeze that data at build time.
export const dynamic = "force-dynamic";

const arabic = Noto_Naskh_Arabic({
  weight: ["400", "500", "600", "700"],
  subsets: ["arabic"],
  variable: "--font-arabic",
  display: "swap",
});

const hebrew = Noto_Sans_Hebrew({
  weight: ["400", "500", "600", "700"],
  subsets: ["hebrew"],
  variable: "--font-hebrew",
  display: "swap",
});

const hindi = Noto_Sans_Devanagari({
  weight: ["400", "500", "600", "700"],
  subsets: ["devanagari"],
  variable: "--font-devanagari",
  display: "swap",
});

const ogLocale: Record<Locale, string> = {
  en: "en_IN",
  fr: "fr_FR",
  hi: "hi_IN",
  he: "he_IL",
  ar: "ar_SA",
  ur: "ur_PK",
};

const jost = localFont({
  src: [
    {
      path: "./fonts/jost-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/jost-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/jost-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/jost-latin-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-jost",
  display: "swap",
});

const defaultTitle = `${siteName} | Tours, Hotels & Rentals`;
const shareImage = {
  url: defaultShareImage.url,
  alt: defaultShareImage.alt,
  width: defaultShareImage.width,
  height: defaultShareImage.height,
};

const metadataBase: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: {
    default: defaultTitle,
    template: `%s · ${siteName}`,
  },
  description: theme.description,
  keywords: [...siteKeywords],
  applicationName: siteName,
  authors: [{ name: siteName, url: siteOrigin() }],
  creator: siteName,
  publisher: siteName,
  category: "travel",
  referrer: "origin-when-cross-origin",
  formatDetection: { email: false, address: false, telephone: false },
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName,
    url: "/",
    title: defaultTitle,
    description: theme.description,
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: theme.description,
    images: [shareImage.url],
  },
  icons: {
    icon: [
      { url: "/favicon.gif", type: "image/gif" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: siteName,
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getDocumentLocale();
  return {
    ...metadataBase,
    openGraph: {
      ...metadataBase.openGraph,
      locale: ogLocale[locale],
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: theme.colors.navy },
    { media: "(prefers-color-scheme: dark)", color: theme.colors.navy },
  ],
  width: "device-width",
  initialScale: 1,
  /* Stops iOS from zooming the layout out to fit a wide first paint. Pinch-in still works. */
  minimumScale: 1,
  viewportFit: "cover",
  /* Shrink the layout when the soft keyboard opens so form fields stay reachable. */
  interactiveWidget: "resizes-content",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const appearance = await getSiteSettings();
  const userLocale = await getUserLocale();
  const documentLocale = await getDocumentLocale();
  const pathname = await getPathname();
  const copy = await getMessages();
  const dictionary = pathname.startsWith("/admin") ? {} : await getUiDictionary();
  const style = {
    "--navy": theme.colors.navy,
    "--blue": appearance.primaryColor,
    "--blue-soft": appearance.primarySoft,
    "--muted": theme.colors.muted,
    "--line": theme.colors.line,
    "--surface": theme.colors.surface,
    "--background": theme.colors.white,
    "--foreground": theme.colors.navy,
  } as React.CSSProperties;

  return (
    <html
      lang={documentLocale.locale}
      dir={documentLocale.dir}
      className={`${jost.variable} ${arabic.variable} ${hebrew.variable} ${hindi.variable} min-h-dvh`}
      style={style}
      suppressHydrationWarning
    >
      <head>
        <Script id="google-tag-src" src="https://www.googletagmanager.com/gtm.js?id=GTM-K96GMHJ8" strategy="beforeInteractive" />
        <Script id="google-tag-init" strategy="beforeInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
        </Script>
      </head>
      <body className="flex min-h-dvh flex-col antialiased">
        <I18nProvider locale={userLocale} messages={copy} dictionary={dictionary}>
          <PhraseApplier />
          <DocumentLocale locale={userLocale} dir={localeDir(userLocale)} />
          <SerwistProvider
            swUrl="/sw.js"
            disable={process.env.NODE_ENV === "development"}
            register
            cacheOnNavigation={false}
            reloadOnOnline
          >
            <RotatingFavicon />
            <ViewportReset />
            <KeyboardAvoid />
            <FavoriteToast />
            {/* Phone/tablet chrome on every public page; CSS hides on desktop */}
            <MobileAppHeader />
            {children}
            <MobileTabBar />
            <WhatsAppFloat phone={appearance.whatsapp} />
            <InstallPrompt />
          </SerwistProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
