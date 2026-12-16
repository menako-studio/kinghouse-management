import type { Metadata } from "next"
import { HeroSlider } from "@/components/home/hero-slider"
import { SearchFilterBar } from "@/components/home/search-filter-bar"
import { CuratedGrid } from "@/components/home/curated-grid"
import { CURATED_VILLAS } from "@/lib/data"
import { toVillaCardData } from "@/lib/types"
import { LazyTrustSocialProof } from "@/components/home/lazy-trust-social-proof"
import { FunnelEntryGate } from "@/components/home/funnel-entry-gate"
import { localeAlternates, type SiteLocale } from "@/lib/i18n/site"

// One flagship per region: Jagakarsa private-pool estate, Santorini pool villa and the Ciwidey group villa.
const HOME_FEATURED_IDS = ["villa-1", "villa-5", "villa-6"]

export const metadata: Metadata = {
  title: {
    absolute: "Private Villas & Apartments in Jakarta & Bandung | Kinghouse",
  },
  description:
    "Book a private pool villa or short-stay apartment in Jakarta (Jagakarsa, Tangerang, Palmerah, Cikarang) or Bandung (Ciwidey). Own a property? Kinghouse manages it on Airbnb.",
  alternates: localeAlternates("/", "en"),
}

export default function HomePage({ locale = "en" }: { locale?: SiteLocale }) {
  return (
    <main className="min-h-screen bg-white">
      {/* 1. Cinematic Hero Section with High-Res Visuals & Dual CTAs */}
      <HeroSlider locale={locale} />

      {/* 2. Airbnb-Style Floating Pill Search & Filter Bar (overlaps the hero) */}
      <SearchFilterBar />

      {/* 3. Funnel entry: "Saya pemilik properti" vs "Saya mencari tempat" (Menginap / Event) */}
      <FunnelEntryGate />

      {/* 4. Curated Collections: 3-Column Architectural Symmetrical Grid */}
      <CuratedGrid villas={HOME_FEATURED_IDS.map((id) => CURATED_VILLAS.find((v) => v.id === id)).filter((v) => v !== undefined).map(toVillaCardData)} />

      {/* 5. Trust & Social Proof: Partner Logos & Verified Reviews Carousel */}
      <LazyTrustSocialProof />
    </main>
  )
}
