// Management tiers, case studies and trust partners. Kept apart
// from lib/data so client components that show them do not bundle every villa.
import type { ManagementTier, CaseStudy } from "./types"

// ─── MANAGEMENT TIERS ─────────────────────────────────────────────────────────

export const MANAGEMENT_TIERS: ManagementTier[] = [
  {
    id: "exclusive-marketing",
    name: "Co-Hosting",
    subtitle: "High-yield Airbnb distribution & revenue optimization for self-operating owners",
    feeKind: "on-request",
    description:
      "Designed for property owners who handle their own cleaning and operations, but want Kinghouse's Airbnb SEO expertise, dynamic pricing, and professional listing management to maximize bookings.",
    idealFor: "Owners with existing cleaning support who want maximum Airbnb revenue without full management.",
    popular: false,
    features: [
      { title: "Professional photography & editorial listing copy", included: true, highlight: true },
      { title: "Airbnb SEO optimization (title, description, keywords)", included: true, highlight: true },
      { title: "Real-time dynamic pricing & competitor analysis", included: true },
      { title: "24/7 multilingual guest communication & vetting", included: true },
      { title: "Automated payment processing & damage protection", included: true },
      { title: "Monthly revenue & occupancy reporting dashboard", included: true },
      { title: "Turnkey housekeeping & linen management", included: false },
      { title: "Preventive maintenance coordination", included: false },
      { title: "Dedicated on-site check-in host", included: false },
      { title: "Guest concierge & local recommendations service", included: false },
    ],
  },
  {
    id: "full-management",
    name: "Full Management",
    subtitle: "Completely hands-off, 360° turnkey operations for maximum ROI",
    feeKind: "by-property",
    badge: "Most Popular",
    description:
      "Our complete management model — we handle everything from Airbnb listing to guest checkout, cleaning coordination, maintenance, and monthly financial reporting. You receive passive income without lifting a finger.",
    idealFor: "Busy professionals and investors who want true passive income from their Jabodetabek property.",
    popular: true,
    features: [
      { title: "Professional photography & editorial listing copy", included: true, highlight: true },
      { title: "Airbnb SEO optimization (title, description, keywords)", included: true, highlight: true },
      { title: "Real-time dynamic pricing & competitor analysis", included: true },
      { title: "24/7 multilingual guest communication & vetting", included: true },
      { title: "Automated payment processing & damage protection", included: true },
      { title: "Monthly revenue & occupancy reporting dashboard", included: true },
      { title: "Turnkey housekeeping & fresh linen for every guest", included: true, highlight: true },
      { title: "Preventive maintenance & rapid repair coordination", included: true, highlight: true },
      { title: "Dedicated check-in coordination & key management", included: true, highlight: true },
      { title: "Guest concierge & local recommendations service", included: true, highlight: true },
    ],
  },
]

// ─── CASE STUDIES ─────────────────────────────────────────────────────────────

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: "cs-versatile-house",
    propertySlug: "versatile-house-jagakarsa",
    propertyName: "Versatile House With Beautiful Garden Beyond",
    location: "Jagakarsa, Jakarta Selatan",
    image: "/properties/versatile-house/new/VersatileHouse_01_Pool_Hero.jpg",
    summary: "5-bedroom family home with pool and garden, listed for group stays and small events.",
    rating: 4.9,
    reviewsCount: 68,
  },
  {
    id: "cs-sky-house",
    propertySlug: "sky-house-tangerang",
    propertyName: "Sky House • Hotel-Style Bed + IKEA 5min",
    location: "Pinang, Tangerang",
    image: "/properties/sky-house/SkyHouse_IKEA_KamarUtama_Wide.jpeg",
    summary: "1-bedroom apartment positioned as a hotel-style room for short business and IKEA-area stays.",
    rating: 4.91,
    reviewsCount: 22,
  },
]

// ─── TRUST PARTNERS ───────────────────────────────────────────────────────────

// `live: false` partners are not shown on the site; flip to true once the channel is active.
// Badge copy is translated via the `badgeKey` entries in localization-context.
export const TRUST_PARTNERS = [
  { name: "Airbnb", badgeKey: "partnerBadgeManagedHost", logoText: "Airbnb", live: true },
  { name: "Booking.com", badgeKey: "partnerBadgeComingSoon", logoText: "Booking.com", live: false },
  { name: "Agoda", badgeKey: "partnerBadgeComingSoon", logoText: "Agoda", live: false },
  { name: "Google", badgeKey: "partnerBadgeVerifiedBusiness", logoText: "Google", live: true },
  { name: "WhatsApp Business", badgeKey: "partnerBadgeVerifiedBusiness", logoText: "WhatsApp", live: true },
]
