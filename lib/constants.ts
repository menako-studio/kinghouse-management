// Kinghouse — Core Site Configuration & Metadata
// Covers: Jabodetabek region (Jakarta, Tangerang, Bekasi, Cikarang)

const rawBaseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.kinghousemanagement.com"
const sanitizedBaseUrl =
  rawBaseUrl.includes("kinghousemanagemet") || !rawBaseUrl.startsWith("http")
    ? "https://www.kinghousemanagement.com"
    : rawBaseUrl.replace(/\/$/, "")

export const SITE_CONFIG = {
  name: "Kinghouse Management",
  shortName: "Kinghouse",
  domain: "kinghousemanagement.com",
  baseUrl: sanitizedBaseUrl,
  tagline: "Professional Short-Stay Property Management & Villa Concierge in Jabodetabek",
  brandAliases: [
    "Kinghouse Management",
    "King House Management",
    "Kinghouse",
    "King House Property Management",
    "kinghousemanagement.com",
    "www.kinghousemanagement.com",
  ],
  description: {
    en: "Kinghouse Management is a premier editorial short-stay property management agency in Greater Jakarta (Jagakarsa, Tangerang, Palmerah, Cikarang). We maximize owner revenue and Airbnb occupancy through dynamic pricing, 24/7 guest concierge, and professional hospitality operations.",
    id: "Kinghouse Management adalah jasa manajemen properti sewa jangka pendek dan villa profesional di Jabodetabek (Jakarta Selatan, Tangerang, Jakarta Barat, Cikarang). Kami memaksimalkan pendapatan pemilik properti dan okupansi Airbnb dengan dynamic pricing dan layanan concierge 24/7.",
  },

  company: {
    legalName: "PT Kreasi Usman Gosse",
    brandName: "Kinghouse Management",
    cleaningBrandName: "Kinghouse Cleaning",
    googleBusinessProfile: "https://share.google/WHLcKlmJf8zZo27gO",
    careersUrl: "https://glints.com/id/en/companies/pt-kreasi-usman-gosse/351bd7d6-fff5-4a77-a91b-f69918d3b2fe",
    cleaningWebsite: "https://www.kinghousecleaning.id/",
  },
  contact: {
    email: "info@kinghousemanagement.com",
    phone: "+62 821-2393-3218",
    // B2B line: property owners (HK on Demand, Co-Hosting, Full Management)
    whatsapp: "+62 821-2393-3218",
    // B2C line: venue / event / stay / package inquiries (mirrored to the co-host admin)
    whatsappGuest: "+62 852-8867-9300",
    whatsappMessage: "Hello Kinghouse Management, I am interested in your property management and villa booking services.",
    address: "18 Office Park Building 21th Floor Unit C. Jl. TB Simatupang Kav. 18, Jakarta Selatan, 12520",
    mapsUrl: "https://maps.google.com/?q=18+Office+Park+Building+Jl.+TB+Simatupang+Kav.+18+Jakarta+Selatan+12520",
  },
  social: {
    tiktok: "https://www.tiktok.com/@kinghousemanagement",
    instagram: "https://instagram.com/kinghouse.id",
  },
  airbnbHostProfile:
    "https://www.airbnb.com/users/profile/1470743715397835749?previous_page_name=PdpHomeMarketplace",
} as const


/**
 * Full Management fee, by property type (owner decision, Oct 2026). Final rate
 * is agreed per property. Single source for every public mention of the fee.
 */
export const MANAGEMENT_FEES = {
  apartmentPercent: 23,
  villaMinPercent: 15,
  villaMaxPercent: 18,
  /** Villas and homes from this many bedrooms use the villa rate. */
  villaMinBedrooms: 6,
} as const

/**
 * Default social preview image. Next.js replaces (not merges) a parent's
 * `openGraph`, so every page that sets its own `openGraph` spreads this in.
 */
export const DEFAULT_OG_IMAGES = [
  {
    url: `${SITE_CONFIG.baseUrl}/properties/versatile-house/new/VersatileHouse_01_Pool_Hero.jpg`,
    width: 1200,
    height: 630,
    alt: "Kinghouse Management — Curated Short-Stay Hospitality in Greater Jakarta",
  },
]

// Managed areas in Jabodetabek
export const MANAGED_AREAS = [
  {
    name: "Jagakarsa",
    slug: "jagakarsa",
    region: "Jakarta Selatan",
    description:
      "Quiet, tree-lined enclave in South Jakarta. Ideal for families and longer stays with easy Toll access.",
    highlight: "Large family homes with private gardens",
  },
  {
    name: "Tangerang",
    slug: "tangerang",
    region: "Banten",
    description:
      "Rapidly growing satellite city with strong demand from business travelers and IKEA/Alam Sutera expats.",
    highlight: "Hotel-style comfort near business hubs",
  },
  {
    name: "Palmerah",
    slug: "palmerah",
    region: "Jakarta Barat",
    description:
      "Central Jakarta Barat with excellent connectivity — minutes from Palmerah Station and Sudirman.",
    highlight: "Urban convenience in Central Jakarta",
  },
  {
    name: "Cikarang",
    slug: "cikarang",
    region: "Bekasi",
    description:
      "Indonesia's premier industrial zone. High demand from expat professionals and business travelers at Orange County.",
    highlight: "Premium apartments for expat executives",
  },
  {
    name: "Bandung",
    slug: "bandung",
    region: "Jawa Barat",
    description:
      "Cool highland weekend escape from Jakarta, from Ciwidey's tea country to Bandung's hills. Group villas with shared pools for family gatherings and getaways.",
    highlight: "Group villas with pools in the highlands",
  },
] as const

export type AreaSlug = (typeof MANAGED_AREAS)[number]["slug"]

// Canonical list of all managed property types
export const PROPERTY_TYPES = [
  "Entire Home",
  "Private Room",
  "Entire Apartment",
  "Villa",
] as const

// Standard amenities offered across managed properties
export const STANDARD_AMENITIES = [
  "High-Speed WiFi",
  "Air Conditioning",
  "Hot Water",
  "Smart TV / Netflix",
  "Fully Equipped Kitchen",
  "Washing Machine",
  "24/7 Guest Support",
  "Self Check-in",
] as const

// Management service tiers for owner-facing pages
export const MANAGEMENT_SERVICES = {
  owners: [
    {
      title: "Listing Optimization & SEO",
      description:
        "Editorial-grade photography, keyword-optimized Airbnb titles & descriptions, and structured data markup to rank higher in search.",
      icon: "Search",
    },
    {
      title: "Dynamic Revenue Management",
      description:
        "AI-powered nightly pricing calibrated against Jabodetabek market demand, competitor rates, and seasonal calendars.",
      icon: "TrendingUp",
    },
    {
      title: "End-to-End Operations",
      description:
        "Housekeeping coordination, linen management, maintenance requests, and restocking — handled without bothering you.",
      icon: "Settings",
    },
    {
      title: "24/7 Guest Communication",
      description:
        "Instant multilingual response to all guest inquiries, check-in coordination, and in-stay support on your behalf.",
      icon: "MessageSquare",
    },
  ],
  guests: [
    {
      title: "Verified Properties",
      description:
        "Every listing is personally inspected, photographed, and approved by the Kinghouse team before going live.",
      icon: "ShieldCheck",
    },
    {
      title: "Seamless Airbnb Booking",
      description:
        "Book securely through Airbnb with instant confirmation, transparent pricing, and buyer protection.",
      icon: "CalendarCheck",
    },
    {
      title: "Hotel-Grade Cleanliness",
      description:
        "Professional turnover cleaning with fresh hotel-grade linens and toiletries before every check-in.",
      icon: "Sparkles",
    },
    {
      title: "24/7 Concierge Support",
      description:
        "Reach our team anytime via WhatsApp for local recommendations, transport, or any in-stay requests.",
      icon: "Headphones",
    },
  ],
} as const

// Blog categories for SEO content strategy
export const BLOG_CATEGORIES = [
  { slug: "owner-tips", label: "Owner Tips" },
  { slug: "airbnb-seo", label: "Airbnb SEO" },
  { slug: "jabodetabek-guide", label: "Jabodetabek Guide" },
  { slug: "revenue-management", label: "Revenue Management" },
  { slug: "guest-experience", label: "Guest Experience" },
] as const

/**
 * The ONE guest rating shown anywhere on the site (hero, owner page, About,
 * press, structured data). It mirrors the Airbnb host profile that the contact
 * page links to. Update it here, nowhere else, and keep it equal to what the
 * linked profile shows: an unverifiable or inflated rating costs owner trust.
 */
export const SITE_RATING = {
  value: 4.5,
  reviewCount: 10,
  source: "Airbnb",
} as const
