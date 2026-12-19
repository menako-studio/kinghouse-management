"use client"

import Image from "next/image"
import Link from "@/components/ui/localized-link"
import { ArrowRight, Bed, Clock, Download, Leaf, Star, Users, type LucideIcon } from "lucide-react"
import { CURATED_VILLAS } from "@/lib/data"
import type { VillaEvent } from "@/lib/types"
import { trackBrochureDownload, trackWhatsAppClick } from "@/lib/analytics"
import { useLocalization } from "@/lib/context/localization-context"
import { whatsappBase } from "@/lib/funnel/whatsapp"
import "@/components/villas/villa-catalog.css"
import "./events.css"

interface CardMeta {
  specs: [LucideIcon, string][]
  tags: string[]
  blurb?: string
  /** Wide featured card (spans both columns). */
  wide?: boolean
}

/** What each card shows beyond the package data: specs, short tags and (for the featured card) a blurb. */
export const EVENT_CARD_META: Record<string, CardMeta> = {
  "garden-wedding-jagakarsa": {
    wide: true,
    blurb:
      "An intimate garden wedding in South Jakarta's greenest enclave. Exchange vows on the lawn by the pool, with a covered hall as the rain plan and a bridal suite for getting ready.",
    specs: [
      [Users, "Up to 50 guests"],
      [Leaf, "500 m² garden"],
      [Bed, "Overnight for 15"],
    ],
    tags: ["Zero corkage fee", "Full board only", "Rain backup hall", "Bridal suite"],
  },
  "corporate-retreat-jagakarsa": {
    specs: [
      [Users, "Up to 50 guests"],
      [Clock, "From 6 hours"],
      [Bed, "Overnight option"],
    ],
    tags: ["100 Mbps Wi-Fi", "Meeting hall + garden", "Tax invoice", "Parking for 8 cars"],
  },
  "birthday-celebration-jagakarsa": {
    specs: [
      [Users, "Up to 50 guests"],
      [Clock, "From 6 hours"],
      [Bed, "Sleepover option"],
    ],
    tags: ["Pool and BBQ", "Sound system area", "Zero corkage fee", "Parking"],
  },
}

const venue = CURATED_VILLAS.find((v) => v.id === "villa-1")

export function startingPrice(event: VillaEvent) {
  return Math.min(...event.packages.map((p) => p.priceIdr))
}

/** One event on the list page and in "Other events at the house". */
export function EventCard({ event, index = 0, priority = false }: { event: VillaEvent; index?: number; priority?: boolean }) {
  const { formatPrice, tc } = useLocalization()
  const meta: CardMeta = EVENT_CARD_META[event.slug] ?? {
    specs: [[Users, `Up to ${event.maxCapacity} guests`]],
    tags: event.highlights.slice(0, 4),
  }
  const href = `/events/${event.slug}`
  const price = startingPrice(event)
  const message = encodeURIComponent(
    `Hello Kinghouse Concierge! I would like to download the brochure and inquire about hosting "${event.title}" at ${event.propertyName} (Jagakarsa, South Jakarta). Please share date availability and official brochure.`
  )

  return (
    <article className={`vl-card ev-card${meta.wide ? " ev-wide" : ""}`} style={{ "--i": index } as React.CSSProperties}>
      <Link href={href} className="vl-ph" tabIndex={-1} aria-hidden="true">
        <Image
          src={event.heroImage}
          alt=""
          fill
          sizes={meta.wide ? "(max-width: 1180px) 100vw, 600px" : "(max-width: 700px) 100vw, (max-width: 1240px) 45vw, 520px"}
          priority={priority}
        />
        <span className="vl-ov">
          <small>{tc("From")}</small>
          <b>{formatPrice(price)}</b>
          <small>{tc("/ event")}</small>
        </span>
      </Link>
      <div className="vl-inf">
        <div className="vl-lr">
          <span>{tc("Versatile House, Jagakarsa")}</span>
          {venue && venue.rating > 0 && (
            <span className="vl-rt">
              <Star aria-hidden="true" />
              <b>{+venue.rating.toFixed(2)}</b>
              <i>{tc("{count} stay reviews", { count: venue.reviewsCount })}</i>
            </span>
          )}
        </div>
        <h3>
          <Link href={href}>{tc(event.title)}</Link>
        </h3>
        {meta.blurb && <p className="ev-bl">{tc(meta.blurb)}</p>}
        <p className="vl-sp">
          {meta.specs.map(([Icon, text]) => (
            <span key={text}>
              <Icon aria-hidden="true" />
              {tc(text)}
            </span>
          ))}
        </p>
        <ul className="vl-tg">
          {meta.tags.map((tag) => (
            <li key={tag}>{tc(tag)}</li>
          ))}
        </ul>
        <div className="ev-act">
          <Link href={href} className="vl-btn vl-btn-dark">
            {tc("See packages")}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <a
            className="vl-link"
            href={`${whatsappBase("EVENT")}?text=${message}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackBrochureDownload({ brochureType: "event", itemName: event.title })
              trackWhatsAppClick({
                source: "event_page",
                funnel: "event",
                propertyName: event.propertyName,
                context: event.title,
                value: price,
              })
            }}
          >
            <Download aria-hidden="true" />
            {tc("Brochure on WhatsApp")}
          </a>
        </div>
      </div>
    </article>
  )
}
