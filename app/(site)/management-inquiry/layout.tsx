import type { Metadata } from "next"
import { localeAlternates } from "@/lib/i18n/site"
import { SITE_CONFIG, DEFAULT_OG_IMAGES, MANAGEMENT_FEES } from "@/lib/constants"
import { serializeJsonLd } from "@/lib/security/json-ld"

export const metadata: Metadata = {
  title: {
    absolute: "Free Villa Revenue Audit & Onboarding | Kinghouse",
  },
  description:
    "Request a free property revenue audit for your villa or apartment in Greater Jakarta. Discover how Kinghouse achieves 18–28% net yields for owners.",
  keywords: [
    "jasa kelola airbnb jakarta",
    "manajemen villa jakarta selatan",
    "co-hosting airbnb indonesia",
    "kerjasama manajemen properti jabodetabek",
    "titip kelola villa apartemen",
    "audit potensi pendapatan airbnb",
    "kinghouse management inquiry",
  ],
  alternates: localeAlternates("/management-inquiry", "en"),
  openGraph: {
    images: DEFAULT_OG_IMAGES,
    title: "Property Management Inquiry & Fast-Track Yield Audit | Kinghouse Management",
    description:
      "Submit your property for an institutional yield audit. We maximize Airbnb occupancy, handle 5-star operations, and deliver superior owner returns.",
    url: `${SITE_CONFIG.baseUrl}/management-inquiry`,
    type: "website",
  },
}

const inquirySchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      "@id": `${SITE_CONFIG.baseUrl}/management-inquiry#contactpage`,
      name: "Kinghouse Management Property Owner Inquiry",
      description: "Dedicated onboarding and revenue audit portal for property owners in Greater Jakarta.",
      url: `${SITE_CONFIG.baseUrl}/management-inquiry`,
    },
    {
      "@type": "Service",
      name: "Institutional Short-Stay Property Asset Management",
      provider: {
        "@type": "Organization",
        name: "Kinghouse Management",
        url: SITE_CONFIG.baseUrl,
      },
      serviceType: "Airbnb Co-Hosting & Vacation Rental Management",
      areaServed: [
        { "@type": "City", name: "Jakarta Selatan" },
        { "@type": "City", name: "Tangerang" },
        { "@type": "City", name: "Jakarta Barat" },
        { "@type": "City", name: "Cikarang" },
        { "@type": "City", name: "Bandung" },
      ],
      offers: {
        "@type": "Offer",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          priceType: "Commission",
          unitText: "Percent of Gross Revenue",
          minPrice: String(MANAGEMENT_FEES.villaMinPercent),
          maxPrice: String(MANAGEMENT_FEES.apartmentPercent),
          priceCurrency: "IDR",
        },
      },
    },
  ],
}

export default function ManagementInquiryLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <script
        id="management-inquiry-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(inquirySchema) }}
      />
      {children}
    </>
  )
}
