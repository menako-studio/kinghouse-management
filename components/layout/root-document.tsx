import type { Metadata } from "next"
import { Cormorant_Garamond, Inter } from "next/font/google"
import "@/app/globals.css"
import { SiteShell } from "@/components/layout/site-shell"
import { LocalizationProvider } from "@/lib/context/localization-context"
import { GoogleAnalytics } from "@/components/analytics/google-analytics"
import { AnalyticsGate } from "@/components/analytics/analytics-gate"
import { PageViewTracker } from "@/components/analytics/page-view-tracker"
import { SITE_CONFIG } from "@/lib/constants"
import { nightlyPriceRange, siteNightlyPriceRange } from "@/lib/seo/prices"
import { serializeJsonLd } from "@/lib/security/json-ld"

// Guest-facing lodging entries list the B2C line (stays); the corporate entries keep the B2B line (SITE_CONFIG.contact.phone).
const GUEST_PHONE = SITE_CONFIG.contact.whatsappGuest.replace(/[^+\d]/g, "")

const cormorant = Cormorant_Garamond({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
})

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
})

/** Site-wide metadata shared by both root layouts (English and /id). */
export const rootMetadata: Metadata = {
  title: {
    default: "Kinghouse Management | Private Villas & Apartments in Jakarta & Bandung",
    template: "%s | Kinghouse Management",
  },
  description:
    "Book private villas and apartments in Jakarta and Bandung, or let Kinghouse run your property on Airbnb: housekeeping, co-hosting or full management.",
  keywords: [
    "Kinghouse Management",
    "King House Management",
    "Kinghouse",
    "King House Property Management",
    "kinghousemanagement.com",
    "www.kinghousemanagement.com",

    // High-Intent English Search Queries
    "airbnb property management jakarta",
    "villa management south jakarta",
    "short stay asset management jabodetabek",
    "airbnb co-host jakarta",
    "luxury villa rental jakarta",
    "airbnb management indonesia",
    "vacation rental management jakarta",
    "short term rental asset management",
    "maximize airbnb occupancy",

    // High-Intent Local & Domestic Search Queries (Jabodetabek)
    "jasa kelola airbnb jakarta",
    "manajemen villa jakarta selatan",
    "jasa kelola villa jabodetabek",
    "sewa villa jagakarsa",
    "villa private pool jakarta selatan",
    "sewa villa intimate wedding jakarta",
    "villa family gathering jakarta",
    "manajemen apartemen harian",
    "sewa apartemen harian ikea tangerang",
    "sewa apartemen pinang tangerang",
    "sewa apartemen harian palmerah jakarta barat",
    "sewa apartemen orange county cikarang",
    "serviced apartment cikarang",
    "co-hosting airbnb cikarang",
    "airbnb jagakarsa",
    "airbnb cikarang",
    "airbnb tangerang",
    "airbnb palmerah",
  ],
  authors: [{ name: "Kinghouse Management" }],
  creator: "Kinghouse Management",
  publisher: "Kinghouse Management",
  metadataBase: new URL(SITE_CONFIG.baseUrl),
  other: {
    "geo.region": "ID-JK",
    "geo.placename": "Jakarta Selatan, Tangerang, Jakarta Barat, Cikarang",
    "geo.position": "-6.2843;106.7447",
    "ICBM": "-6.2843, 106.7447",
  },
  icons: {
    icon: [
      { url: "/brand/icon-favicon-simplified.svg", type: "image/svg+xml" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/brand/icon-favicon-simplified.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/brand/icon-favicon-simplified.png",
  },
  // No site-wide canonical: every indexable page declares its own (localeAlternates),
  // so 404 / thank-you pages never claim to be the homepage.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  },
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
    title: "Kinghouse Management — Private Villas & Apartments in Jakarta & Bandung",
    description:
      "Book villas and apartments in South Jakarta, Tangerang, Palmerah and Cikarang. Own a property? Kinghouse manages it on Airbnb, with a concierge for in-house guests.",
    type: "website",
    locale: "en_US",
    alternateLocale: ["id_ID"],
    siteName: "Kinghouse Management",
    url: SITE_CONFIG.baseUrl,
    images: [
      {
        url: `${SITE_CONFIG.baseUrl}/properties/versatile-house/new/VersatileHouse_01_Pool_Hero.jpg`,
        width: 1200,
        height: 630,
        alt: "Kinghouse Management — Curated Short-Stay Hospitality in Greater Jakarta",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kinghouse Management — Private Villas & Apartments in Greater Jakarta",
    description:
      "Book private villas and apartments in Greater Jakarta, or let Kinghouse run your property on Airbnb: housekeeping, co-hosting or full management.",
    images: [
      `${SITE_CONFIG.baseUrl}/properties/versatile-house/new/VersatileHouse_01_Pool_Hero.jpg`,
    ],
  },
}

const comprehensiveSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_CONFIG.baseUrl}/#website`,
      name: "Kinghouse Management",
      alternateName: [
        "King House Management",
        "Kinghouse",
        "King House Property Management",
        "kinghousemanagement.com",
        "www.kinghousemanagement.com",
      ],
      url: SITE_CONFIG.baseUrl,
      description:
        "Kinghouse Management rents villas and apartments in Greater Jakarta (South Jakarta, Tangerang, West Jakarta, Cikarang) and Bandung (Ciwidey), and manages short-stay properties for their owners. Operated by PT Kreasi Usman Gosse.",
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_CONFIG.baseUrl}/villas?search={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_CONFIG.baseUrl}/#organization`,
      name: "Kinghouse Management",
      legalName: "PT Kreasi Usman Gosse",
      alternateName: [
        "King House Management",
        "Kinghouse",
        "King House Property Management",
        "PT Kreasi Usman Gosse",
      ],
      url: SITE_CONFIG.baseUrl,
      logo: `${SITE_CONFIG.baseUrl}/brand/logo-primary-full-color.png`,
      description:
        "Kinghouse Management, run by PT Kreasi Usman Gosse, manages villas and apartments in Greater Jakarta for their owners: listing photography, pricing, cleaning and guest messaging.",
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        telephone: "+6282123933218",
        availableLanguage: ["English", "Indonesian"],
        areaServed: "ID",
      },
      areaServed: [
        { "@type": "City", name: "Jakarta Selatan" },
        { "@type": "City", name: "Tangerang Selatan" },
        { "@type": "City", name: "Tangerang" },
        { "@type": "City", name: "Jakarta Barat" },
        { "@type": "City", name: "Cikarang" },
        { "@type": "City", name: "Bandung" },
      ],
      sameAs: [
        "https://www.tiktok.com/@kinghousemanagement",
        "https://instagram.com/kinghouse.id",
        "https://www.airbnb.com/users/profile/1470743715397835749",
        "https://share.google/WHLcKlmJf8zZo27gO",
        "https://glints.com/id/en/companies/pt-kreasi-usman-gosse/351bd7d6-fff5-4a77-a91b-f69918d3b2fe",
      ],
    },
    {
      "@type": "LocalBusiness",
      "@id": `${SITE_CONFIG.baseUrl}/#localbusiness`,
      name: "Kinghouse Management — PT Kreasi Usman Gosse",
      legalName: "PT Kreasi Usman Gosse",
      image: `${SITE_CONFIG.baseUrl}/properties/versatile-house/new/VersatileHouse_01_Pool_Hero.jpg`,
      telephone: "+6282123933218",
      email: "info@kinghousemanagement.com",
      hasMap: "https://maps.google.com/?q=18+Office+Park+Building+Jl.+TB+Simatupang+Kav.+18+Jakarta+Selatan+12520",
      knowsAbout: [
        "Sewa Villa Jakarta Selatan",
        "Villa Jagakarsa Private Pool",
        "Villa Intimate Wedding Jakarta",
        "Sewa Apartemen Harian Tangerang",
        "Sewa Apartemen Orange County Cikarang",
        "Sewa Apartemen Palmerah Jakarta Barat",
        "Airbnb Property Management Jakarta",
        "Jasa Kelola Villa Jabodetabek",
        "Co-Hosting Airbnb Indonesia",
        "Dynamic Pricing Hospitality",
      ],
      currenciesAccepted: "IDR, USD, EUR, AUD, SGD, JPY, CNY, GBP",
      paymentAccepted: "Bank Transfer, Credit Card, QRIS, Cash, Airbnb, Agoda, Booking.com",
      address: {
        "@type": "PostalAddress",
        streetAddress: "18 Office Park Building 21th Floor Unit C. Jl. TB Simatupang Kav. 18",
        addressLocality: "Jakarta Selatan",
        addressRegion: "DKI Jakarta",
        postalCode: "12520",
        addressCountry: "ID",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: -6.3013,
        longitude: 106.8344,
      },
      url: SITE_CONFIG.baseUrl,
      priceRange: siteNightlyPriceRange(),
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          opens: "00:00",
          closes: "23:59",
        },
      ],
      department: [
        {
          "@type": "LodgingBusiness",
          name: "Versatile House With Beautiful Garden Beyond",
          description: "Spacious 5BR luxury villa with private swimming pool and expansive tropical garden in Jagakarsa, South Jakarta.",
          url: `${SITE_CONFIG.baseUrl}/locations/jagakarsa/villas/versatile-house-jagakarsa`,
          telephone: GUEST_PHONE,
          address: {
            "@type": "PostalAddress",
            streetAddress: "Jl. RM Kahfi 1, Cipedak, Kec. Jagakarsa",
            addressLocality: "Jakarta Selatan",
            addressRegion: "DKI Jakarta",
            postalCode: "12630",
            addressCountry: "ID",
          },
          geo: {
            "@type": "GeoCoordinates",
            latitude: -6.3494,
            longitude: 106.8431,
          },
          priceRange: nightlyPriceRange("versatile-house-jagakarsa"),
        },
        {
          "@type": "LodgingBusiness",
          name: "Sky House Tangerang • Hotel-Style Bed",
          description: "Modern hotel-grade short stay apartment in Pinang, Tangerang, 5 minutes from IKEA & Mall Alam Sutera.",
          url: `${SITE_CONFIG.baseUrl}/locations/tangerang/villas/sky-house-tangerang`,
          telephone: GUEST_PHONE,
          address: {
            "@type": "PostalAddress",
            streetAddress: "Jl. MH Thamrin No.KM.2, Kebon Nanas, Kec. Pinang",
            addressLocality: "Kota Tangerang",
            addressRegion: "Banten",
            postalCode: "15143",
            addressCountry: "ID",
          },
          geo: {
            "@type": "GeoCoordinates",
            latitude: -6.1783,
            longitude: 106.6319,
          },
          priceRange: nightlyPriceRange("sky-house-tangerang"),
        },
        {
          "@type": "LodgingBusiness",
          name: "Bright & Airy Apartment Palmerah",
          description: "Contemporary urban apartment in Palmerah, West Jakarta, 10 min walk to Palmerah KRL Station and close to Senayan.",
          url: `${SITE_CONFIG.baseUrl}/locations/palmerah/villas/bright-airy-apartment-palmerah`,
          telephone: GUEST_PHONE,
          address: {
            "@type": "PostalAddress",
            streetAddress: "Jl. Palmerah Barat, Gelora, Kec. Tanah Abang",
            addressLocality: "Jakarta Barat",
            addressRegion: "DKI Jakarta",
            postalCode: "10270",
            addressCountry: "ID",
          },
          geo: {
            "@type": "GeoCoordinates",
            latitude: -6.2002,
            longitude: 106.7977,
          },
          priceRange: nightlyPriceRange("bright-airy-apartment-palmerah"),
        },
        {
          "@type": "LodgingBusiness",
          name: "Skyline Luxury at Orange County Cikarang",
          description: "Executive high-rise serviced apartment in Orange County Newport Tower, Lippo Cikarang with skyline panorama and pool.",
          url: `${SITE_CONFIG.baseUrl}/locations/cikarang/villas/skyline-luxury-orange-county-cikarang`,
          telephone: GUEST_PHONE,
          address: {
            "@type": "PostalAddress",
            streetAddress: "Newport Tower, Orange County, Cibatu, Cikarang Selatan",
            addressLocality: "Bekasi",
            addressRegion: "Jawa Barat",
            postalCode: "17530",
            addressCountry: "ID",
          },
          geo: {
            "@type": "GeoCoordinates",
            latitude: -6.3577,
            longitude: 107.1483,
          },
          priceRange: nightlyPriceRange("skyline-luxury-orange-county-cikarang"),
        },
      ],
    },
  ],
}

/**
 * The <html> document shared by both root layouts: app/(site)/layout.tsx renders
 * it with lang="en" and app/id/layout.tsx with lang="id", so the server HTML of
 * every page declares the right language for search engines and screen readers.
 */
export function RootDocument({ lang, children }: { lang: "en" | "id"; children: React.ReactNode }) {
  return (
    <html lang={lang} data-scroll-behavior="smooth" className={`${cormorant.variable} ${inter.variable} scroll-smooth`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://www.googletagmanager.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
      </head>
      <body suppressHydrationWarning className="min-h-screen bg-[var(--bg-main)] font-sans text-[var(--text-primary)] antialiased selection:bg-brand-sandstone selection:text-brand-charcoal">
        {/* Google Analytics 4 & Google Tag Manager */}
        <AnalyticsGate>
          <GoogleAnalytics />
          {/* One GA4 page_view per route (never on CMS routes) */}
          <PageViewTracker />
        </AnalyticsGate>

        {/* Unified Schema.org Structured Data */}
        <script
          id="structured-data-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(comprehensiveSchema) }}
        />

        <LocalizationProvider>
          <SiteShell>{children}</SiteShell>
        </LocalizationProvider>
      </body>
    </html>
  )
}
