import { notFound } from "next/navigation"
import Link from "@/components/ui/localized-link"
import type { Metadata } from "next"
import Image from "next/image"
import { ArrowRight, Bath, BedDouble, MapPin, ShieldCheck, Star, Users } from "lucide-react"
import { CURATED_VILLAS } from "@/lib/data"
import type { Villa } from "@/lib/types"
import { GUEST_COMPENDIUMS } from "@/lib/guest-guide/data"
import { MANAGED_AREAS, SITE_CONFIG } from "@/lib/constants"
import { BentoGallery } from "@/components/bento/bento-gallery"
import { BookingSidebar } from "@/components/villas/booking-sidebar"
import { MobileBookingBar } from "@/components/villas/mobile-booking-bar"
import { AmenitiesGrid } from "@/components/villas/amenities-grid"
import { LocationProximityMap } from "@/components/villas/location-proximity-map"
import { SchemaMarkup } from "@/components/villas/schema-markup"
import { PropertyViewTracker } from "@/components/villas/property-view-tracker"
import { contentTranslator } from "@/lib/i18n/content"
import { idPageMetadata, localeAlternates, localizePath, type SiteLocale } from "@/lib/i18n/site"
import { serializeJsonLd } from "@/lib/security/json-ld"
import { villaReading } from "@/lib/blog/event-reading"
import { getVillaSeoOverride } from "@/lib/seo/villa-seo"
import "@/components/villas/villa-catalog.css"
import "@/components/villas/villa-detail.css"

/** Indonesian search titles and descriptions per villa. */
const ID_SEO: Record<string, { title: string; description: string }> = {
  "versatile-house-jagakarsa": {
    title: "Villa Private Pool Jagakarsa, Jakarta Selatan | Kinghouse",
    description:
      "Villa 6 kamar dengan kolam renang pribadi dan taman 500m² di Jagakarsa, Jakarta Selatan. Muat 12 tamu, cocok untuk keluarga besar, gathering, dan acara.",
  },
  "sky-house-tangerang": {
    title: "Apartemen Harian Tangerang Dekat IKEA | Kinghouse",
    description:
      "Kamar bernuansa hotel di Pinang, Tangerang — 5 menit ke IKEA & Mall Alam Sutera. WiFi cepat, self check-in, akses kolam renang & gym. Sewa harian.",
  },
  "skyline-luxury-orange-county-cikarang": {
    title: "Sewa Apartemen Harian Cikarang Orange County | Kinghouse",
    description:
      "Apartemen eksekutif dengan pemandangan kota di Orange County, Cikarang. Dekat Jababeka & EJIP, kolam onsen, gym. Sewa harian hingga bulanan.",
  },
  "santorini-private-pool-bandung": {
    title: "Villa Private Pool Bandung Gaya Santorini | Kinghouse",
    description:
      "Villa bergaya Santorini di Bandung: kolam mosaik, 3 kamar tidur, 2 gazebo, sarapan untuk 7 orang, dan alat BBQ gratis. All in Rp 4.000.000.",
  },
  "villa-nature-ciwidey": {
    title: "Villa Ciwidey Kapasitas 15 Orang + Karaoke | Kinghouse",
    description:
      "Villa rombongan di Ciwidey untuk 15+ tamu: 2 kamar tidur, 4 kamar mandi, karaoke, billiard, kolam renang bersama, dan dapur. Rp 6.500.000 per malam.",
  },
  "villa-putih-ciwidey": {
    title: "Villa Putih Ciwidey 12 Orang, Kolam & Billiard | Kinghouse",
    description:
      "Villa depan kolam di Ciwidey untuk 12+ tamu: 2 kamar tidur, 2 kamar mandi, billiard, dapur, dan water heater. Rp 5.500.000 per malam. Pesan via WhatsApp.",
  },
  "bright-airy-apartment-palmerah": {
    title: "Sewa Apartemen Harian Palmerah, Jakarta Barat | Kinghouse",
    description:
      "Apartemen terang di Palmerah, 10 menit jalan kaki ke Stasiun Palmerah dan dekat Senayan. WiFi fiber, meja kerja, dapur lengkap. Sewa harian.",
  },
}

export async function villaMetadata(slug: string, locale: SiteLocale): Promise<Metadata> {
  const base = CURATED_VILLAS.find((v) => v.slug === slug)
  if (!base) return { title: "Property Not Found | Kinghouse Management" }
  // Titles saved from the dashboard (Status Google) win over lib/data.
  const saved = await getVillaSeoOverride(slug)
  const villa = saved
    ? { ...base, seoMeta: { ...base.seoMeta, ...saved } }
    : base
  const path = `/locations/${villa.areaSlug}/villas/${villa.slug}`
  const image = villa.seoMeta?.ogImage ?? villa.heroImage
  const images = [{ url: image, width: 1200, height: 630, alt: villa.name }]
  if (locale === "id" && ID_SEO[villa.slug]) {
    return idPageMetadata({ path, ...ID_SEO[villa.slug], images })
  }
  const rawTitle = villa.seoMeta?.metaTitle ?? `${villa.name} | Kinghouse`
  const rawDescription =
    villa.seoMeta?.metaDescription ?? `${villa.editorialDescription.lead} Managed by Kinghouse on Airbnb.`
  const description = rawDescription.slice(0, 155)
  return {
    title: { absolute: rawTitle },
    description,
    keywords: villa.seoMeta
      ? [villa.seoMeta.focusKeyword, villa.area, "airbnb", "Kinghouse Management", "King House", "short stay villa"]
      : undefined,
    alternates: localeAlternates(path, "en"),
    openGraph: {
      title: rawTitle,
      description,
      url: `${SITE_CONFIG.baseUrl}${path}`,
      type: "website",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: rawTitle,
      description,
      images: [image],
    },
  }
}

/** Villa detail page in both languages. */
export async function VillaDetailView({ slug, locale }: { slug: string; locale: SiteLocale }) {
  const tx = contentTranslator(locale)
  const href = (path: string) => `${SITE_CONFIG.baseUrl}${localizePath(path, locale)}`
  const villa = CURATED_VILLAS.find((v) => v.slug === slug)

  if (!villa) {
    notFound()
  }

  const reading = await villaReading(villa.slug)

  // BreadcrumbList JSON-LD
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: tx("Home"), item: href("/") },
      { "@type": "ListItem", position: 2, name: tx("Properties"), item: href("/villas") },
      { "@type": "ListItem", position: 3, name: villa.area, item: href(`/locations/${villa.areaSlug}`) },
      { "@type": "ListItem", position: 4, name: villa.name, item: href(`/locations/${villa.areaSlug}/villas/${villa.slug}`) },
    ],
  }

  const TYPE_LINE: Record<Villa["propertyType"], string> = {
    "entire-home": "Entire villa, managed by Kinghouse.",
    villa: "Private villa, managed by Kinghouse.",
    "private-room": "Private suite, managed by Kinghouse.",
    "entire-apartment": "Entire apartment, managed by Kinghouse.",
  }
  const { guests, bedrooms, beds, bathrooms } = villa.capacity
  const area = MANAGED_AREAS.find((a) => a.slug === villa.areaSlug)

  // "Label: text" rules show as a term and its value; anything else is a plain value.
  const rules = (villa.houseRules ?? []).map((rule) => {
    const text = tx(rule)
    const at = text.indexOf(": ")
    return at > 0 && at <= 48 ? { term: text.slice(0, at), value: text.slice(at + 2) } : { term: "", value: text }
  })

  return (
    <main className="vl vd">
      <PropertyViewTracker propertyId={villa.id} propertyName={villa.name} area={villa.area} price={villa.price.idr} />
      <SchemaMarkup villa={villa} />
      <script
        id="breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />

      <section className="vd-head">
        <div className="vl-wrap">
          <p className="vl-crumb">
            <Link href="/">{tx("Home")}</Link> / <Link href="/villas">{tx("Stay")}</Link> /{" "}
            {area ? <Link href={`/locations/${area.slug}`}>{villa.area}</Link> : villa.area} / {villa.name}
          </p>
          <h1>{villa.name}</h1>
          <ul className="vd-meta">
            {villa.rating > 0 ? (
              <li>
                <Star aria-hidden="true" />
                <b>{villa.rating.toFixed(2)}</b> ({tx("{count} reviews", { count: villa.reviewsCount })})
              </li>
            ) : (
              <li>{tx("New Listing")}</li>
            )}
            {villa.superhost && <li className="vd-sh">Airbnb Superhost</li>}
            <li>
              <MapPin aria-hidden="true" />
              {tx(villa.location)}
            </li>
            <li>{tx(villa.architecturalStyle)}</li>
          </ul>
          <BentoGallery images={villa.gallery} propertyName={villa.name} />
        </div>
      </section>

      <div className="vl-wrap">
        <div className="vd-body">
          <div>
            <section className="vd-sec">
              <h2>{tx(TYPE_LINE[villa.propertyType])}</h2>
              <ul className="vd-stats">
                <li>
                  <Users className="vd-i" aria-hidden="true" />
                  {tx(guests === 1 ? "{n} guest" : "{n} guests", { n: guests })}
                </li>
                <li>
                  <BedDouble className="vd-i" aria-hidden="true" />
                  {tx(bedrooms === 1 ? "{n} bedroom" : "{n} bedrooms", { n: bedrooms })} ·{" "}
                  {tx(beds === 1 ? "{n} bed" : "{n} beds", { n: beds })}
                </li>
                <li>
                  <Bath className="vd-i" aria-hidden="true" />
                  {tx(bathrooms === 1 ? "{n} bathroom" : "{n} bathrooms", { n: bathrooms })}
                </li>
              </ul>
              <p className="vd-lede">{tx(villa.editorialDescription.lead)}</p>
              <div className="vd-two">
                <div>
                  <h3>{tx("Architecture")}</h3>
                  <p>{tx(villa.editorialDescription.architecturalHighlights)}</p>
                </div>
                <div>
                  <h3>{tx("The space")}</h3>
                  <p>{tx(villa.editorialDescription.theSpace)}</p>
                </div>
              </div>
              <p className="vd-inc">
                <ShieldCheck className="vd-i" aria-hidden="true" />
                <span>
                  <b>{tx("Included in every stay:")}</b>{" "}
                  {tx("daily housekeeping, linen changes, a butler on request and 24/7 WhatsApp concierge.")}
                </span>
              </p>
            </section>

            <AmenitiesGrid amenities={villa.amenities} locale={locale} />

            {villa.slug === "versatile-house-jagakarsa" && (
              <section className="vd-sec">
                <div className="vd-evt">
                  <div className="vd-evt-ph">
                    <Image
                      src="/properties/versatile-house/events/portfolio/ceremony-lawn-altar.jpg"
                      alt={tx("Intimate Wedding Ceremony Altar at Versatile House Jagakarsa")}
                      fill
                      sizes="(max-width: 1180px) 100vw, 380px"
                    />
                  </div>
                  <div className="vd-evt-bd">
                    <span className="vd-k">{tx("Also a venue")}</span>
                    <h3>{tx("Host a wedding or private event here.")}</h3>
                    <p>
                      {tx(
                        "The 500 m² tropical garden seats up to 50 guests for an akad, a garden wedding or a dinner. Bring your own vendors with no corkage fee, keep 15 family members overnight, and use the covered hall if it rains."
                      )}
                    </p>
                    <p className="vd-from">{tx("From Rp 2.800.000 per event session")}</p>
                    <Link href="/events/garden-wedding-jagakarsa" className="vd-link">
                      {tx("See wedding packages")} <ArrowRight aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </section>
            )}

            {rules.length > 0 && (
              <section className="vd-sec">
                <div className="vd-shd">
                  <h2>{tx("House rules.")}</h2>
                  {villa.slug in GUEST_COMPENDIUMS && (
                    <Link href={`/stay/${villa.slug}`} className="vd-link">
                      {tx("Open the digital stay guide")} <ArrowRight aria-hidden="true" />
                    </Link>
                  )}
                </div>
                <dl className="vd-rules">
                  {rules.map((r, i) => (
                    <div key={i}>
                      {r.term && <dt>{r.term}</dt>}
                      <dd>{r.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            <LocationProximityMap
              location={villa.location}
              area={villa.area}
              nearbySpots={villa.nearbySpots}
              locale={locale}
            />

            {reading.length > 0 && (
              <section className="vd-sec">
                <h2>{tx("Read before you book.")}</h2>
                <ul className="vd-read">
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
          </div>

          <BookingSidebar villa={villa} />
        </div>
      </div>

      <MobileBookingBar priceIdr={villa.price.idr} />
    </main>
  )
}
