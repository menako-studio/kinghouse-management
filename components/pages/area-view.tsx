import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { MANAGED_AREAS, SITE_CONFIG, DEFAULT_OG_IMAGES } from "@/lib/constants"
import { CURATED_VILLAS } from "@/lib/data"
import { VillaCatalog } from "@/components/villas/villa-catalog"
import { contentTranslator } from "@/lib/i18n/content"
import { idPageMetadata, localeAlternates, localizePath, type SiteLocale } from "@/lib/i18n/site"
import { serializeJsonLd } from "@/lib/security/json-ld"

export function areaMetadata(area: string, locale: SiteLocale): Metadata {
  const areaData = MANAGED_AREAS.find((a) => a.slug === area)
  if (!areaData) return { title: "Area Not Found | Kinghouse Management" }
  const path = `/locations/${areaData.slug}`
  const keywords = [
    `sewa villa ${areaData.slug}`,
    `sewa apartemen harian ${areaData.slug}`,
    `airbnb ${areaData.slug}`,
    `akomodasi ${areaData.name}`,
    `short stay ${areaData.name} ${areaData.region}`,
  ]
  if (locale === "id") {
    return idPageMetadata({
      path,
      title: `Sewa Villa & Apartemen ${areaData.name} | Kinghouse`,
      description: `Pilihan sewa villa & apartemen harian terbaik di ${areaData.name}, ${areaData.region}. Fasilitas lengkap, bersih standar hotel, dan tarif terbaik langsung dari pengelola.`,
      keywords,
    })
  }
  const title = `Villa & Apartment Rentals in ${areaData.name} | Kinghouse`
  const description = `Hand-picked villas and short-stay apartments in ${areaData.name}, ${areaData.region}. Hotel-standard cleaning, full facilities and the best rate direct from the host.`
  return {
    title: { absolute: title },
    description,
    keywords: [`villa rental ${areaData.name}`, `short stay apartment ${areaData.name}`, ...keywords],
    alternates: localeAlternates(path, "en"),
    openGraph: {
      images: DEFAULT_OG_IMAGES,
      title,
      description,
      url: `${SITE_CONFIG.baseUrl}${path}`,
      type: "website",
    },
  }
}

const AREA_FAQS: Record<string, Array<{ question: string; answer: string }>> = {
  jagakarsa: [
    {
      question: "How many guests does the Jagakarsa villa sleep, and what does it cost?",
      answer: "Our flagship Versatile House Jagakarsa sleeps up to 12 guests in 6 spacious bedrooms with 9 beds and a private pool. Rates start from Rp 1,900,000 per night with 5-star hotel facilities.",
    },
    {
      question: "Can the Jagakarsa villa host an intimate wedding or family gathering?",
      answer: "Yes. Versatile House has a large tropical lawn, open terraces and semi-outdoor areas that are ideal for intimate weddings, akad nikah, family gatherings and corporate team retreats.",
    },
    {
      question: "How easy is it to reach the Jagakarsa villa from central Jakarta?",
      answer: "Jagakarsa is well connected via the Desari toll road (Depok–Antasari, Andara/Brigif exit) and the JORR TB Simatupang toll road, making trips from Cilandak, Kemang and the airport easy.",
    },
  ],
  tangerang: [
    {
      question: "How far is Sky House Tangerang from IKEA and Mall Alam Sutera?",
      answer: "Sky House Tangerang is just a 5-minute drive (about 2 km) from IKEA Alam Sutera, Mall @ Alam Sutera and Decathlon.",
    },
    {
      question: "What facilities does the Tangerang short-stay apartment have?",
      answer: "The unit has a hotel-standard queen bed, air conditioning, high-speed WiFi, smart TV, water heater, kitchenette, flexible self check-in, plus pool and gym access.",
    },
    {
      question: "Is Sky House Tangerang suitable for business travelers?",
      answer: "It is ideal for business travelers, expat professionals and ICE BSD conference visitors thanks to quick access to the Jakarta–Merak toll road and the Alam Sutera business district.",
    },
  ],
  palmerah: [
    {
      question: "How far is the Bright & Airy Apartment from Palmerah Station and Senayan?",
      answer: "The apartment is about 800 meters (a 10-minute walk) from Palmerah commuter station and just a 10-minute drive to Senayan City, Plaza Senayan and GBK.",
    },
    {
      question: "Is the Palmerah apartment good for a staycation or working from home?",
      answer: "Very much so. The unit has large windows full of natural light, a comfortable work desk, fast fiber WiFi, air conditioning and a full kitchen for remote work.",
    },
  ],
  cikarang: [
    {
      question: "What makes Skyline Luxury Orange County Cikarang special?",
      answer: "The unit sits in the prestigious Newport tower at Orange County with spectacular city skyline views, a Japanese-style onsen pool, a full gym and direct access to retail.",
    },
    {
      question: "Do you offer daily rentals in Cikarang for expats and executives?",
      answer: "Yes. We offer daily to monthly stays for industrial executives at Jababeka, EJIP and MM2100, with premium cleaning standards and a 24-hour WhatsApp concierge.",
    },
  ],
  bandung: [
    {
      question: "What does the Santorini Private Pool villa include?",
      answer: "The rate is all in at Rp 3,700,000: 3 bedrooms, 3 bathrooms with water heater and shower, breakfast and amenities for 7 guests, mineral water, a pool, 2 gazebos, a kitchen, WiFi, free parking and free BBQ equipment.",
    },
    {
      question: "How many guests can Villa Nature Ciwidey host?",
      answer: "The villa is set for 15 guests, and more on request, with 2 bedrooms, 4 bathrooms, an open upper-floor sleeping hall, karaoke, a billiard table and a shared pool. Check-in is at 14:00 and check-out at 12:00.",
    },
    {
      question: "What does Villa Putih Ciwidey offer?",
      answer: "Villa Putih sits beside a long pool and sleeps 12 guests, and more on request, at Rp 5,500,000 per night. It has 2 bedrooms, 2 bathrooms (1 private), a water heater, TV, kitchen, a billiard table and parking for one car. Check-in is at 14:00 and check-out at 12:00.",
    },
    {
      question: "Is there a discount for longer stays at the Ciwidey villas?",
      answer: "Yes. Stays of more than 2 nights get a discount on the nightly rate. Message the Kinghouse WhatsApp concierge with your dates and we confirm the total.",
    },
    {
      question: "How do I book and get rates for the Bandung villas?",
      answer: "Message the Kinghouse WhatsApp concierge with your dates and group size. We confirm availability and rates directly.",
    },
  ],
}

/** /locations/[area] and /id/locations/[area] share this view. */
export function AreaView({ area, locale }: { area: string; locale: SiteLocale }) {
  const tx = contentTranslator(locale)
  const href = (path: string) => `${SITE_CONFIG.baseUrl}${localizePath(path, locale)}`
  const areaData = MANAGED_AREAS.find((a) => a.slug === area)

  if (!areaData) {
    notFound()
  }

  const villasInArea = CURATED_VILLAS.filter((v) => v.areaSlug === area)
  const areaFaqs = AREA_FAQS[area] || []

  // Local TouristDestination Schema
  const areaSchema = {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: `${areaData.name}, ${areaData.region}`,
    description: tx(areaData.description),
    url: href(`/locations/${areaData.slug}`),
    containedInPlace: {
      "@type": "AdministrativeArea",
      name: areaData.region,
    },
    includesAttraction: villasInArea.map((villa) => ({
      "@type": "VacationRental",
      name: villa.name,
      url: href(`/locations/${villa.areaSlug}/villas/${villa.slug}`),
    })),
  }

  // BreadcrumbList JSON-LD
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: tx("Home"), item: href("/") },
      { "@type": "ListItem", position: 2, name: tx("Properties"), item: href("/villas") },
      { "@type": "ListItem", position: 3, name: areaData.name, item: href(`/locations/${areaData.slug}`) },
    ],
  }

  // FAQPage JSON-LD
  const faqSchema = areaFaqs.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: areaFaqs.map((faq) => ({
      "@type": "Question",
      name: tx(faq.question),
      acceptedAnswer: {
        "@type": "Answer",
        text: tx(faq.answer),
      },
    })),
  } : null

  return (
    <>
      <script
        id="area-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(areaSchema) }}
      />
      <script
        id="area-breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          id="area-faq-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
        />
      )}

      <VillaCatalog area={areaData} faqs={areaFaqs} />
    </>
  )
}

