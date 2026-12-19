import type { Metadata } from "next"
import Link from "@/components/ui/localized-link"
import Image from "next/image"
import { Reveal } from "@/components/home/reveal"
import { ArrowRight } from "lucide-react"
import { SITE_CONFIG, DEFAULT_OG_IMAGES } from "@/lib/constants"
import "@/components/villas/villa-catalog.css"
import "@/components/content/content.css"
import "@/components/content/support.css"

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

const PRESS_EMAIL = "info@kinghousemanagement.com"

export default function PressPage() {
  return (
    <main className="vl ct">
      <section className="vl-hero">
        <Image
          src="/properties/versatile-house/new/VersatileHouse_02_Living_Hall.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="vl-hero-img"
        />
        <div className="vl-wrap">
          <h1>Press and media.</h1>
        </div>
      </section>

      <div className="vl-wrap">
        <p className="vl-crumb cs-crumb">
          <Link href="/">Home</Link> / Press
        </p>
        <div className="cs-press">
          <Reveal className="cs-contact">
            <h2>Press contact</h2>
            <p>For interviews, photography and the media kit. We answer journalists on weekdays, 08:00 to 18:00 WIB.</p>
            <a className="cs-mail" href={`mailto:${PRESS_EMAIL}`}>
              {PRESS_EMAIL}
            </a>
            <div className="ct-actions">
              <a className="vl-btn vl-btn-dark" href={`mailto:${PRESS_EMAIL}?subject=Media%20Kit%20Request%20-%20Kinghouse`}>
                Request the media kit
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
            <p className="cs-kit">The kit has logos in vector and PNG, approved property photography and company facts.</p>
          </Reveal>

          <section className="cs-rels" id="press-releases" aria-labelledby="press-releases-title">
            <h2 id="press-releases-title">Press releases.</h2>
            {PRESS_RELEASES.map((item) => (
              <Reveal key={item.id}>
                <article className="cs-rel">
                  <div className="ct-meta">
                    <b>{item.category}</b>
                    <span>{item.date}</span>
                    <span>{item.readTime}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.excerpt}</p>
                  <div className="cs-src">
                    <span>Source: {item.publication}</span>
                    <a className="vl-link" href={`mailto:${PRESS_EMAIL}?subject=Press%20Inquiry:%20${encodeURIComponent(item.title)}`}>
                      Request the full pack
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </a>
                  </div>
                </article>
              </Reveal>
            ))}
          </section>
        </div>
      </div>
    </main>
  )
}
