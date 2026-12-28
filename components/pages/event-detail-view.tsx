import { notFound } from "next/navigation"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "@/components/ui/localized-link"
import { ArrowRight, Check, Globe, MessageCircle, Star, Users } from "lucide-react"
import { VILLA_EVENTS, CURATED_VILLAS } from "@/lib/data"
import { SITE_CONFIG } from "@/lib/constants"
import { whatsappBase } from "@/lib/funnel/whatsapp"
import { contentTranslator } from "@/lib/i18n/content"
import { idPageMetadata, localeAlternates, localizePath, type SiteLocale } from "@/lib/i18n/site"
import { serializeJsonLd } from "@/lib/security/json-ld"
import { eventReading } from "@/lib/blog/event-reading"
import { EventCard } from "@/components/events/event-card"
import { EventBooking, EventGallery } from "@/components/events/event-detail-parts"
import "@/components/villas/villa-catalog.css"
import "@/components/events/events.css"

/** Search descriptions per event page; the on-page description is too long and was cut mid-word. */
const DESCRIPTIONS: Record<string, Record<SiteLocale, string>> = {
  "garden-wedding-jagakarsa": {
    en: "Private 500 m² garden with a pool in Jagakarsa for weddings and akad nikah, up to 50 guests. Bring your own vendors with no corkage fee.",
    id: "Taman pribadi 500 m² dengan kolam renang di Jagakarsa untuk pernikahan intim dan akad nikah, hingga 50 tamu. Bebas bawa vendor tanpa biaya corkage.",
  },
  "corporate-retreat-jagakarsa": {
    en: "Offsite venue in Jagakarsa, South Jakarta: indoor meeting space, garden, pool and WiFi for up to 50 people, with overnight stays for up to 15.",
    id: "Tempat offsite kantor di Jagakarsa: ruang meeting, taman, kolam renang, dan WiFi untuk hingga 50 orang. Bisa menginap hingga 15 orang.",
  },
  "birthday-celebration-jagakarsa": {
    en: "Private house, pool and garden in Jagakarsa for birthdays, reunions and bridal showers, up to 50 guests. Bring your own vendors with no corkage fee.",
    id: "Rumah, kolam renang, dan taman pribadi di Jagakarsa untuk ulang tahun, reuni keluarga, dan bridal shower, hingga 50 tamu. Tanpa biaya corkage.",
  },
}

/** Indonesian search titles for the event package pages. */
const ID_TITLES: Record<string, string> = {
  "garden-wedding-jagakarsa": "Venue Garden Wedding Jakarta Selatan (Jagakarsa) | Kinghouse",
  "corporate-retreat-jagakarsa": "Venue Offsite & Retreat Kantor Jakarta Selatan | Kinghouse",
  "birthday-celebration-jagakarsa": "Venue Ulang Tahun & Family Gathering Jagakarsa | Kinghouse",
}

export function eventDetailMetadata(slug: string, locale: SiteLocale): Metadata {
  const event = VILLA_EVENTS.find((e) => e.slug === slug)
  if (!event) return { title: "Event Not Found | Kinghouse Management" }
  const tx = contentTranslator(locale)
  const images = [{ url: `/og/${event.slug}.jpg`, width: 1200, height: 630, alt: tx(event.title) }]
  const description = DESCRIPTIONS[event.slug][locale]
  if (locale === "id") {
    return idPageMetadata({
      path: `/events/${event.slug}`,
      title: ID_TITLES[event.slug] ?? `${tx(event.title)} | Kinghouse`,
      description,
      images,
    })
  }
  const pageTitle = event.seoTitle ?? `${event.title} | Kinghouse`
  return {
    title: { absolute: pageTitle },
    description,
    alternates: localeAlternates(`/events/${event.slug}`, "en"),
    openGraph: {
      title: pageTitle,
      description: event.tagline,
      url: `${SITE_CONFIG.baseUrl}/events/${event.slug}`,
      type: "website",
      images,
    },
  }
}

const PACKAGE_BADGE: Record<string, string> = { "half-day": "Half day package", "full-day": "Full day package", "full-board": "Full board package" }

/** /events/[slug] and /id/events/[slug] share this view. */
export async function EventDetailView({ slug, locale }: { slug: string; locale: SiteLocale }) {
  const tx = contentTranslator(locale)
  const event = VILLA_EVENTS.find((e) => e.slug === slug)

  if (!event) {
    notFound()
  }

  const property = CURATED_VILLAS.find((v) => v.id === event.propertyId)
  const others = VILLA_EVENTS.filter((e) => e.id !== event.id).slice(0, 2)
  const reading = await eventReading(event.slug)

  // Venue packages have no fixed date, so they are a Service (schema.org Event requires startDate)
  const eventSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Event venue rental",
    name: tx(event.title),
    description: tx(event.description),
    image: event.heroImage.startsWith("http") ? event.heroImage : `${SITE_CONFIG.baseUrl}${event.heroImage}`,
    url: `${SITE_CONFIG.baseUrl}${localizePath(`/events/${event.slug}`, locale)}`,
    provider: {
      "@type": "Organization",
      name: "Kinghouse Management",
      url: SITE_CONFIG.baseUrl,
    },
    areaServed: {
      "@type": "Place",
      name: event.propertyName,
      address: {
        "@type": "PostalAddress",
        addressLocality: property?.area ?? "Jagakarsa",
        addressRegion: "Jakarta Selatan",
        addressCountry: "ID",
      },
    },
    offers: event.packages.map((pkg) => ({
      "@type": "Offer",
      name: tx(pkg.name),
      description: tx(pkg.description),
      price: pkg.priceIdr,
      priceCurrency: "IDR",
      availability: "https://schema.org/InStock",
      url: `${SITE_CONFIG.baseUrl}${localizePath(`/events/${event.slug}`, locale)}`,
    })),
  }

  // Gallery order: hero first, then the rest of the set without repeating it.
  const images = [event.heroImage, ...event.gallery.filter((g) => g !== event.heroImage)]
  const photos = images.map((src, i) => ({ src, caption: `${tx(event.title)} ${i + 1}` }))
  const includes = [...new Set(event.packages.flatMap((p) => p.includes))]

  return (
    <main className="vl ev">
      <script id="event-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(eventSchema) }} />

      <div className="vl-wrap">
        <div className="ev-dh">
          <p className="vl-crumb">
            <Link href="/events">{tx("Events")}</Link> / {tx(event.title)}
          </p>
          <h1>{tx(event.title)}</h1>
          <p className="ev-tag">{tx(event.tagline)}</p>
          <div className="ev-rate">
            <span>
              <Users aria-hidden="true" />
              {tx("Up to")} {event.maxCapacity} {tx("guests")}
            </span>
            <span>{tx("Versatile House, Jagakarsa")}</span>
            {property && property.rating > 0 && (
              <span>
                <Star aria-hidden="true" className="ev-star" />
                <b>{+property.rating.toFixed(2)}</b> ({property.reviewsCount} {tx("stay reviews")})
              </span>
            )}
            <span className="ev-sh">{tx("Airbnb Superhost")}</span>
          </div>
          <EventGallery photos={photos} />
        </div>

        <div className="ev-db">
          <div>
            <section className="ev-sec">
              <h2>{tx("About this event.")}</h2>
              <p className="ev-lede">{tx(event.description)}</p>
            </section>

            <section className="ev-sec">
              <h2>{tx("Venue highlights.")}</h2>
              <ul className="ev-hl">
                {event.highlights.map((h) => (
                  <li key={h}>
                    <Check aria-hidden="true" />
                    {tx(h)}
                  </li>
                ))}
              </ul>
            </section>

            <section className="ev-sec">
              <h2>{tx("What the package includes.")}</h2>
              {event.packages.length > 1 ? (
                event.packages.map((pkg) => (
                  <div key={pkg.name}>
                    <h3 className="ev-pkg-h">{tx(pkg.name)}</h3>
                    <ul className="ev-hl">
                      {pkg.includes.map((item) => (
                        <li key={item}>
                          <Check aria-hidden="true" />
                          {tx(item)}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              ) : (
                <ul className="ev-hl">
                  {includes.map((item) => (
                    <li key={item}>
                      <Check aria-hidden="true" />
                      {tx(item)}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {property && (
              <section className="ev-sec">
                <div className="ev-venue">
                  <div className="ev-venue-ph">
                    <Image src={property.heroImage} alt="" fill sizes="(max-width: 700px) 100vw, 320px" />
                  </div>
                  <div className="ev-venue-bd">
                    <span className="ev-k">{tx("The venue")}</span>
                    <h3>{tx("Versatile House, Jagakarsa.")}</h3>
                    <p>
                      {property.capacity.guests} {tx("guests")} · {property.capacity.bedrooms} {tx("bedrooms")} · {property.capacity.bathrooms} {tx("baths")}. {tx(property.location)}
                    </p>
                    <Link href={`/locations/${property.areaSlug}/villas/${property.slug}`} className="vl-link">
                      {tx("See the house and stay rates")}
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </section>
            )}

            {reading.length > 0 && (
              <section className="ev-sec">
                <h2>{tx("Read before you book.")}</h2>
                <ul className="ev-read">
                  {reading.map((post) => (
                    <li key={post.slug}>
                      <Link href={`/blog/${post.slug}`} lang={post.language ?? "id"}>
                        {post.title}
                        <ArrowRight aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {event.category === "wedding" && (
              <section className="ev-sec">
                <div className="ev-intl">
                  <Globe aria-hidden="true" />
                  <div>
                    <h3>{tx("Planning from abroad?")}</h3>
                    <p>
                      {tx("We host international and multicultural couples: bring your own vendors with zero corkage, 35 minutes from the airport, an overnight stay for 15 family members, and quotes in USD, EUR, AUD, SGD or IDR.")}
                    </p>
                    <a
                      className="vl-link"
                      href={`${whatsappBase("EVENT")}?text=${encodeURIComponent(`Hello Kinghouse Concierge! We are an international couple interested in hosting our wedding ceremony at ${event.propertyName}. Could you please share the international lookbook and availability?`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle aria-hidden="true" />
                      {tx("Ask the international concierge")}
                    </a>
                  </div>
                </div>
              </section>
            )}
          </div>

          <EventBooking
            title={event.title}
            propertyName={event.propertyName}
            packages={event.packages.map((pkg) => ({
              name: tx(pkg.name),
              badge: tx(pkg.packageType ? PACKAGE_BADGE[pkg.packageType] : "Package"),
              priceIdr: pkg.priceIdr,
              weekendPriceIdr: pkg.weekendPriceIdr,
              note: tx(pkg.priceNote),
            }))}
          />
        </div>
      </div>

      <section className="ev-rel">
        <div className="vl-wrap">
          <h2>{tx("Other events at the house.")}</h2>
          <div className="ev-two">
            {others.map((e, i) => (
              <EventCard key={e.id} event={e} index={i} />
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
