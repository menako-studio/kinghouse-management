"use client"

import { useId, useState } from "react"
import Image from "next/image"
import { ArrowRight, Check, X } from "lucide-react"
import type { VillaCardData } from "@/lib/types"
import { useLocalization } from "@/lib/context/localization-context"
import { trackBookingInquiry, trackWhatsAppClick, trackAirbnbClick, trackEvent } from "@/lib/analytics"
import { buildWhatsAppUrl, stayWhatsAppMessage } from "@/lib/funnel/whatsapp"
import { formatDateFor } from "@/lib/i18n/funnel/core"
import { ModalDialog } from "@/components/ui/modal-dialog"
import "@/components/ui/dialog.css"
import "./villa-catalog.css"
import "./villa-detail.css"

interface BookingChannelModalProps {
  villa: VillaCardData
  isOpen: boolean
  onClose: () => void
  /** Stay the guest already picked (ISO `YYYY-MM-DD`), carried into the WhatsApp message. */
  checkIn?: string
  checkOut?: string
  guests?: number
  /** Estimated stay total in IDR when dates are picked; the chosen transfer is added to it. */
  stayTotalIdr?: number
}

type AirportTransferOption = "none" | "pickup" | "dropoff" | "roundtrip"

const TRANSFERS: { id: AirportTransferOption; label: string; sub: string; price: number; badge?: string; note?: string }[] = [
  { id: "none", label: "No transfer", sub: "Stay only", price: 0 },
  { id: "pickup", label: "Airport pick-up", sub: "Soekarno-Hatta or Halim to the villa", price: 350000, note: "Airport Pick-up Service" },
  { id: "dropoff", label: "Airport drop-off", sub: "Villa to the airport", price: 350000, note: "Airport Drop-off Service" },
  { id: "roundtrip", label: "Round trip", sub: "Pick-up and drop-off", price: 600000, badge: "Save 15%", note: "Roundtrip VIP Airport Transfer" },
]

export function BookingChannelModal({ villa, isOpen, onClose, checkIn, checkOut, guests, stayTotalIdr }: BookingChannelModalProps) {
  const { formatPrice, t, tc, language } = useLocalization()
  const titleId = useId()
  // Airport transfers run from the Jakarta airports (CGK/HLP); the Bandung villas do not offer them.
  const offersAirportTransfer = villa.areaSlug !== "bandung"
  const [selectedTransfer, setSelectedTransfer] = useState<AirportTransferOption>("none")

  if (!isOpen) return null

  const transfer = TRANSFERS.find((o) => o.id === selectedTransfer)!
  const message = stayWhatsAppMessage({ propertyName: villa.name, checkIn, checkOut, guests }, { t, language })
  const whatsappUrl = buildWhatsAppUrl(
    "STAY",
    transfer.note ? `${message}\nAdd-on: + ${transfer.note} (${formatPrice(transfer.price)})` : message
  )
  const trip =
    checkIn && checkOut
      ? `${formatDateFor(language, checkIn)} → ${formatDateFor(language, checkOut)}${guests ? ` · ${tc(guests === 1 ? "{n} guest" : "{n} guests", { n: guests })}` : ""}`
      : villa.priceOnRequest
        ? tc("Contact for price")
        : `${formatPrice(villa.price.idr)} ${t("perNight")}`

  const perks = [
    ["Best rate, guaranteed", "We match or beat any price you find elsewhere, with no platform markup."],
    ["Welcome amenities", "Refreshments on arrival, and a concierge who coordinates your check-in directly."],
    ...(offersAirportTransfer
      ? [["Airport pick-up", "Free for stays of 4 nights or more. Shorter stays can add it below."]]
      : []),
    ["Flexible times", "Priority early check-in and late check-out when the calendar allows, and a 24/7 butler line."],
  ]

  const otaLinks = [
    villa.airbnbUrl && (
      <a
        key="airbnb"
        href={villa.airbnbUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          trackBookingInquiry({ propertyName: villa.name, channel: "airbnb", estimatedTotal: villa.price.idr })
          trackAirbnbClick({
            propertyName: villa.name,
            airbnbUrl: villa.airbnbUrl ?? "",
            nightlyPrice: villa.price.idr,
            source: "booking_channel_modal",
          })
        }}
      >
        Airbnb
      </a>
    ),
    villa.agodaUrl && (
      <a
        key="agoda"
        href={villa.agodaUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          trackBookingInquiry({ propertyName: villa.name, channel: "agoda", estimatedTotal: villa.price.idr })
          trackEvent("agoda_outbound_click", { property_name: villa.name, agoda_url: villa.agodaUrl })
        }}
      >
        Agoda
      </a>
    ),
  ].filter(Boolean)

  return (
    <ModalDialog onClose={onClose} aria-labelledby={titleId} className="vd-dlg">
      <div className="vd-dlg-c">
        <header>
          <div>
            <h2 id={titleId}>{tc("Book direct with Kinghouse.")}</h2>
            <p>{tc("These perks come only with a direct booking.")}</p>
          </div>
          <button type="button" className="vd-x" onClick={onClose} aria-label={tc("Close booking options")}>
            <X aria-hidden="true" />
          </button>
        </header>

        <div className="vd-dlg-b">
          <div className="vd-trip">
            <Image src={villa.heroImage} alt="" width={64} height={64} />
            <div>
              <b>{villa.name}</b>
              <span>{trip}</span>
            </div>
          </div>

          <ul className="vd-perks">
            {perks.map(([title, text]) => (
              <li key={title}>
                <Check aria-hidden="true" />
                <div>
                  <b>{tc(title)}</b>
                  <span>{tc(text)}</span>
                </div>
              </li>
            ))}
          </ul>

          {offersAirportTransfer && (
            <fieldset className="vd-tr">
              <legend>
                {tc("Airport transfer")} <span>{tc("Optional")}</span>
              </legend>
              <p>{tc("A private air-conditioned MPV with a Kinghouse driver, from Soekarno-Hatta (CGK) or Halim (HLP).")}</p>
              {TRANSFERS.map((opt) => (
                <label key={opt.id} className="vd-opt">
                  <input
                    type="radio"
                    name={`${titleId}-transfer`}
                    value={opt.id}
                    checked={selectedTransfer === opt.id}
                    onChange={() => setSelectedTransfer(opt.id)}
                  />
                  <span className="vd-dot" aria-hidden="true" />
                  <span className="vd-ot">
                    <b>
                      {tc(opt.label)}
                      {opt.badge && <em>{tc(opt.badge)}</em>}
                    </b>
                    <small>{tc(opt.sub)}</small>
                  </span>
                  <span className="vd-op">{opt.price ? formatPrice(opt.price) : tc("Included")}</span>
                </label>
              ))}
            </fieldset>
          )}
        </div>

        <footer>
          {stayTotalIdr !== undefined && (
            <div className="vd-tot" aria-live="polite">
              <span>{tc("Estimated total")}</span>
              <b>{formatPrice(stayTotalIdr + transfer.price)}</b>
            </div>
          )}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="vl-btn vl-btn-dark"
            onClick={() => {
              trackBookingInquiry({ propertyName: villa.name, channel: "direct_whatsapp", estimatedTotal: villa.price.idr })
              trackWhatsAppClick({ source: "booking_modal", propertyName: villa.name, value: villa.price.idr })
            }}
          >
            {tc("Continue on WhatsApp")} <ArrowRight aria-hidden="true" />
          </a>
          {otaLinks.length > 0 && (
            <p className="vd-or">
              {tc("Prefer a booking platform?")} {otaLinks[0]}
              {otaLinks[1] && <> {tc("or")} {otaLinks[1]}</>}
            </p>
          )}
        </footer>
      </div>
    </ModalDialog>
  )
}
