"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { Download, Grid2x2, MessageCircle } from "lucide-react"
import { trackBrochureDownload, trackWhatsAppClick } from "@/lib/analytics"
import { useLocalization } from "@/lib/context/localization-context"
import { whatsappBase } from "@/lib/funnel/whatsapp"
import { DaySwitch, type Day } from "./day-switch"
import { EventLightbox, type LightboxPhoto } from "./event-lightbox"
import "@/components/villas/villa-catalog.css"
import "./events.css"

/** Photo grid (first five) that opens the full set in the lightbox. */
export function EventGallery({ photos }: { photos: LightboxPhoto[] }) {
  const { tc } = useLocalization()
  const [open, setOpen] = useState<number | null>(null)
  return (
    <>
      <div className="ev-dgal">
        {photos.slice(0, 5).map((p, i) => (
          <button key={p.src} type="button" className="ev-g" onClick={() => setOpen(i)} aria-label={`${tc("Open photo")} ${i + 1}`}>
            <Image src={p.src} alt="" fill sizes={i === 0 ? "(max-width: 1000px) 100vw, 50vw" : "(max-width: 1000px) 50vw, 25vw"} priority={i === 0} />
          </button>
        ))}
        {photos.length > 1 && (
          <button type="button" className="ev-all" onClick={() => setOpen(0)}>
            <Grid2x2 aria-hidden="true" />
            {tc("View all {n} photos", { n: photos.length })}
          </button>
        )}
      </div>
      {open !== null && <EventLightbox photos={photos} start={open} onClose={() => setOpen(null)} />}
    </>
  )
}

export interface BookingPackage {
  name: string
  badge: string
  priceIdr: number
  weekendPriceIdr?: number
  note: string
}

/** Sticky package card (desktop) plus a bottom bar that takes over on small screens. */
export function EventBooking({ title, propertyName, packages }: { title: string; propertyName: string; packages: BookingPackage[] }) {
  const { formatPrice, tc } = useLocalization()
  const [i, setI] = useState(0)
  const [day, setDay] = useState<Day>("weekday")
  const [barHidden, setBarHidden] = useState(true)
  const card = useRef<HTMLDivElement>(null)
  const pkg = packages[i]
  const price = day === "weekend" && pkg.weekendPriceIdr ? pkg.weekendPriceIdr : pkg.priceIdr

  // The bar is only useful while the card itself is off screen.
  useEffect(() => {
    const el = card.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setBarHidden(e.isIntersecting), { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const wa = (text: string) => `${whatsappBase("EVENT")}?text=${encodeURIComponent(text)}`
  const checkHref = wa(`Hello Kinghouse! I am interested in the "${title}" package (${pkg.name}) at ${propertyName}. Could you please provide date availability and package details?`)
  const brochureHref = wa(`Hello Kinghouse Concierge! I would like to download the brochure and inquire about hosting "${title}" at ${propertyName} (Jagakarsa, South Jakarta). Please share date availability and official brochure.`)
  const track = () => trackWhatsAppClick({ source: "event_page", funnel: "event", propertyName, context: title, value: price })

  return (
    <>
      <div className="ev-book" id="event-booking" ref={card} tabIndex={-1}>
        <span className="ev-badge">{pkg.badge}</span>
        {packages.length > 1 ? (
          <div className="ev-pk" role="radiogroup" aria-label={tc("Package")}>
            {packages.map((p, n) => (
              <button key={p.name} type="button" role="radio" aria-checked={n === i} className="ev-tab" onClick={() => setI(n)}>
                {p.name}
              </button>
            ))}
          </div>
        ) : (
          <h3>{pkg.name}</h3>
        )}
        <p className="ev-price">
          <b key={`${i}${day}`} className="ev-pv">{formatPrice(price)}</b> {tc("/ event")}
        </p>
        {pkg.weekendPriceIdr && <DaySwitch value={day} onChange={setDay} />}
        <p className="ev-pn">{pkg.note}</p>
        <a className="vl-btn vl-btn-dark" href={checkHref} target="_blank" rel="noopener noreferrer" onClick={track}>
          <MessageCircle aria-hidden="true" className="h-4 w-4" />
          {tc("Check my date on WhatsApp")}
        </a>
        <a
          className="vl-btn vl-btn-line"
          href={brochureHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            trackBrochureDownload({ brochureType: "event", itemName: title })
            track()
          }}
        >
          <Download aria-hidden="true" className="h-4 w-4" />
          {tc("Brochure on WhatsApp")}
        </a>
        <p className="ev-note">{tc("Rates exclude catering, decoration and photography.")}</p>
      </div>

      <div className="ev-mbar" data-hidden={barHidden} aria-hidden={barHidden} inert={barHidden}>
        <p className="ev-mp">
          {tc("From")}
          <b>{formatPrice(Math.min(...packages.map((p) => p.priceIdr)))}</b>
        </p>
        <a className="vl-btn vl-btn-dark" href={checkHref} target="_blank" rel="noopener noreferrer" onClick={track}>
          {tc("Check my date")}
        </a>
      </div>
    </>
  )
}
