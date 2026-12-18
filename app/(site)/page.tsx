import type { Metadata } from "next"
import { HeroSlider } from "@/components/home/hero-slider"
import { SearchFilterBar } from "@/components/home/search-filter-bar"
import { OwnerSection } from "@/components/home/owner-section"
import { Destinations } from "@/components/home/destinations"
import { FeaturedStays } from "@/components/home/featured-stays"
import { GuestVoices } from "@/components/home/guest-voices"
import { BookDirect } from "@/components/home/book-direct"
import { EventsSplit } from "@/components/home/events-split"
import { Journal } from "@/components/home/journal"
import { OwnerLead } from "@/components/home/owner-lead"
import { localeAlternates, type SiteLocale } from "@/lib/i18n/site"

export const metadata: Metadata = {
  title: {
    absolute: "Airbnb Property Management & Private Villas in Jakarta & Bandung | Kinghouse",
  },
  description:
    "Kinghouse lists, hosts and cleans your villa or apartment on Airbnb in Jakarta and Bandung. Looking for a stay? Book private pool villas direct in Jagakarsa, Tangerang, Cikarang and Ciwidey.",
  alternates: localeAlternates("/", "en"),
}

export default function HomePage({ locale = "en" }: { locale?: SiteLocale }) {
  return (
    <main className="min-h-screen bg-brand-bone">
      <HeroSlider locale={locale} />
      <SearchFilterBar />
      <OwnerSection locale={locale} />
      <Destinations locale={locale} />
      <FeaturedStays locale={locale} />
      <GuestVoices locale={locale} />
      <BookDirect locale={locale} />
      <EventsSplit locale={locale} />
      <Journal locale={locale} />
      <OwnerLead />
    </main>
  )
}
