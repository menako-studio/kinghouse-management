import type { Metadata } from "next"
import Link from "@/components/ui/localized-link"
import Image from "next/image"
import { Newspaper, Download, Mail, ExternalLink, ArrowRight, Award, Sparkles } from "lucide-react"
import { SITE_CONFIG, DEFAULT_OG_IMAGES } from "@/lib/constants"

export const metadata: Metadata = {
  title: {
    absolute: "Press Room & Media Center | Kinghouse Management",
  },
  description:
    "Official news, press releases, media mentions, and downloadable brand assets from Kinghouse Villa & Short-Stay Asset Management in Greater Jakarta.",
  alternates: { canonical: `${SITE_CONFIG.baseUrl}/press` },
  openGraph: {
    images: DEFAULT_OG_IMAGES,
    title: "Press Room & Media Center | Kinghouse Management",
    description:
      "Official news, press releases, media mentions, and downloadable brand assets from Kinghouse Management.",
    url: `${SITE_CONFIG.baseUrl}/press`,
    type: "website",
  },
}

const PRESS_RELEASES = [
  {
    id: "press-1",
    date: "August 18, 2026",
    category: "Corporate Expansion",
    title: "Kinghouse Expands Managed Villa Portfolio Across Jabodetabek with 85%+ Occupancy Benchmark",
    excerpt:
      "Kinghouse Hospitality Management announces the integration of 4 new luxury short-stay estates across South Jakarta and Tangerang, surpassing regional occupancy averages through proprietary dynamic pricing algorithms.",
    readTime: "3 min read",
    publication: "Kinghouse Newsroom",
  },
  {
    id: "press-2",
    date: "June 04, 2026",
    category: "Industry Recognition",
    title: "Kinghouse Awarded Top Superhost Hospitality Partner in Greater Jakarta",
    excerpt:
      "Recognized for outstanding guest reviews, 100% response rates, and editorial interior photography standards that set a new benchmark for private vacation rentals.",
    readTime: "2 min read",
    publication: "Hospitality Insider Asia",
  },
  {
    id: "press-3",
    date: "April 12, 2026",
    category: "Technology & Operations",
    title: "Zero-Commission Direct Booking Concierge & Multi-OTA Calendar Sync Launch",
    excerpt:
      "Kinghouse unveils real-time calendar synchronization across Airbnb, Booking.com, and direct WhatsApp concierge, protecting property owners from double-booking risks and maximizing ADR.",
    readTime: "4 min read",
    publication: "Property Management Weekly",
  },
]

const MEDIA_MENTIONS = [
  {
    outlet: "Hospitality Asia",
    quote: "“Kinghouse is reshaping short-stay asset management in Indonesia with hotel-grade linen operations and bespoke owner dashboards.”",
    author: "Editorial Review",
  },
  {
    outlet: "Jakarta Property Review",
    quote: "“By turning vacant private estates into cashflow-generating boutique retreats, Kinghouse offers an enviable 2.4x yield uplift.”",
    author: "Special Report",
  },
  {
    outlet: "Urban Stay Digest",
    quote: "“From garden wedding venues in Jagakarsa to high-floor expat suites in Cikarang, Kinghouse curates spaces that tell a story.”",
    author: "Travel & Leisure",
  },
]

export default function PressPage() {
  return (
    <main className="min-h-screen bg-[#FAF7F1]">
      {/* 1. Hero Header */}
      <section className="relative overflow-hidden bg-brand-charcoal text-white pt-28 pb-20 lg:pt-32 lg:pb-24 supergraphic-blueprint-charcoal">
        <div className="absolute inset-0 z-0">
          <Image
            src="/properties/versatile-house/new/VersatileHouse_06_Dining_Chandelier.jpg"
            alt="Kinghouse Luxury Architectural Asset"
            fill
            sizes="100vw"
            className="object-cover opacity-25"
            loading="eager"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-charcoal via-brand-charcoal/80 to-black/60" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-12">
          <div className="flex items-center space-x-2.5 text-brand-gold-light text-xs uppercase tracking-[0.2em] font-semibold mb-4">
            <Newspaper className="h-4 w-4" />
            <span>Kinghouse Newsroom & Media</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl uppercase tracking-[0.12em] font-normal leading-tight max-w-3xl">
            Press & Media Center
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#E0DACB] font-light max-w-2xl leading-relaxed">
            Latest announcements, editorial coverage, and brand assets for journalists, industry analysts, and property partners.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="#press-releases"
              className="inline-flex items-center space-x-2 rounded-full bg-nakula-khaki-dark px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#665B41] transition-all"
            >
              <span>View Releases</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
            <a
              href="#media-kit"
              className="inline-flex items-center space-x-2 rounded-full border border-white/30 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/10 transition-all"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Media Kit</span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. Media Quotes / Social Proof */}
      <section className="border-b border-border-subtle bg-white py-14">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {MEDIA_MENTIONS.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-border-subtle bg-canvas p-6 flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-center space-x-2 text-bronze mb-3">
                    <Sparkles className="h-4 w-4" />
                    <span className="font-semibold text-xs tracking-wider uppercase">{item.outlet}</span>
                  </div>
                  <p className="font-serif text-sm italic text-[#333333] leading-relaxed">
                    {item.quote}
                  </p>
                </div>
                <p className="text-xs text-[#666666] uppercase tracking-wider font-medium mt-4">
                  {item.author}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Official Press Releases */}
      <section id="press-releases" className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-4 border-b border-border-subtle">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-bronze">
                Official Announcements
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl text-ink uppercase tracking-[0.08em] mt-1 font-normal">
                Press Releases
              </h2>
            </div>
            <p className="text-xs text-[#666666] mt-2 md:mt-0">
              Showing official communications from Kinghouse Management
            </p>
          </div>

          <div className="space-y-6">
            {PRESS_RELEASES.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-border-subtle bg-white p-7 sm:p-8 transition-all hover:border-[#8C7F5F]/60 hover:shadow-lg"
              >
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#666666] mb-3">
                  <span className="rounded-full bg-[#FAF8F3] px-3 py-1 font-medium text-bronze border border-[#8C7F5F]/20">
                    {item.category}
                  </span>
                  <span>&bull;</span>
                  <span>{item.date}</span>
                  <span>&bull;</span>
                  <span>{item.readTime}</span>
                </div>

                <h3 className="font-serif text-xl sm:text-2xl text-ink hover:text-nakula-khaki-dark transition-colors leading-snug">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm text-[#666666] font-light leading-relaxed">
                  {item.excerpt}
                </p>

                <div className="mt-5 pt-4 border-t border-[#F5F3EE] flex items-center justify-between">
                  <span className="text-xs font-medium text-mute">Source: {item.publication}</span>
                  <a
                    href="mailto:info@kinghousemanagement.com?subject=Press%20Inquiry:%20"
                    className="inline-flex items-center space-x-1.5 text-xs font-semibold text-bronze hover:text-nakula-khaki-dark"
                  >
                    <span>Request Full Media Pack</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Brand Assets & Media Kit */}
      <section id="media-kit" className="border-t border-border-subtle bg-white py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="rounded-3xl bg-nakula-khaki-dark text-white p-8 sm:p-12 lg:p-16">
            <div className="max-w-3xl">
              <div className="inline-flex items-center space-x-2 rounded-full bg-black/20 px-4 py-1.5 text-xs font-medium uppercase tracking-wider mb-4">
                <Award className="h-3.5 w-3.5" />
                <span>Kinghouse Official Brand Kit</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-4xl uppercase tracking-[0.1em] font-normal leading-tight">
                Download Press & Media Assets
              </h2>
              <p className="mt-3 text-sm sm:text-base text-white font-light leading-relaxed">
                Access official Kinghouse logos in high-resolution vector and PNG formats, executive portraits, and approved property photography for publications.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="mailto:info@kinghousemanagement.com?subject=Media%20Kit%20Request%20-%20Kinghouse"
                  className="inline-flex items-center space-x-2 rounded-full bg-white text-bronze px-6 py-3 text-xs font-semibold uppercase tracking-wider hover:bg-canvas transition-all shadow-md"
                >
                  <Mail className="h-4 w-4" />
                  <span>Request Media Kit Access</span>
                </a>
                <Link
                  href="/about"
                  className="inline-flex items-center space-x-2 rounded-full border border-white/40 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/10 transition-all"
                >
                  <span>Company Profile</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
