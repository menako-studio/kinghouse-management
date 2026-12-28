"use client"

import { useEffect, useState } from "react"
import { Check, MessageCircle, Sparkles, Star } from "lucide-react"
import { Villa } from "@/lib/types"
import { useLocalization } from "@/lib/context/localization-context"
import { BookingChannelModal } from "./booking-channel-modal"
import { BOOKING_CARD_ID } from "./mobile-booking-bar"
import {
  trackAirbnbClick,
  trackCheckAvailability,
  trackWhatsAppClick,
  trackEvent,
} from "@/lib/analytics"
import { addDays, nightsBetween, type DateRange } from "@/lib/funnel/availability"
import { stayTotalIdr } from "@/lib/pricing/stay-rates"
import { buildWhatsAppUrl, stayWhatsAppMessage } from "@/lib/funnel/whatsapp"
import { formatDateFor } from "@/lib/i18n/funnel/core"
import { submitLead } from "@/lib/funnel/client"
import { isValidWhatsAppNumber } from "@/lib/validations/phone"
import { HoneypotField } from "@/components/funnel/form-fields"
import { Select } from "@/components/ui/select"
import { todayIso } from "@/components/ui/date-picker"
import { DateRangePicker } from "@/components/ui/date-range-picker"

type AvailabilityState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "available"; verified: boolean }
  | { status: "unavailable"; alternatives: DateRange[] }
  | { status: "error" }

/** Local (WIB on visitors' devices) YYYY-MM-DD, `offsetDays` from today. */
function localIsoDate(offsetDays: number): string {
  const d = new Date()
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
  return addDays(today, offsetDays)
}

interface BookingSidebarProps {

  villa: Villa
}

export function BookingSidebar({ villa }: BookingSidebarProps) {
  const { formatPrice, currency, t, language, tc } = useLocalization()
  // Empty on the server: dates computed at build time went stale daily and broke hydration.
  const [checkIn, setCheckIn] = useState("")
  const [checkOut, setCheckOut] = useState("")
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time default relative to the visitor's today
    setCheckIn((d) => d || localIsoDate(14))
    setCheckOut((d) => d || localIsoDate(16))
  }, [])
  const [guestCount, setGuestCount] = useState("2")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [availability, setAvailability] = useState<AvailabilityState>({ status: "idle" })
  const [notify, setNotify] = useState({ name: "", whatsapp: "", website: "" })
  const [notifyState, setNotifyState] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const [notifyTried, setNotifyTried] = useState(false)
  const notifyNameBad = notify.name.trim().length < 2
  const notifyWaBad = !isValidWhatsAppNumber(notify.whatsapp)

  // Calculate nights & fees (IDR primary) from the selected dates
  const nights = checkIn && checkOut ? Math.max(0, nightsBetween(checkIn, checkOut)) : 0
  const hasValidDates = nights >= 1
  // Villas with a room-configuration price list use the seasonal, guest-based total;
  // others keep the flat nightly rate.
  const hasStayPricing = Boolean(villa.stayConfigurations?.length)
  const baseTotal = !hasValidDates
    ? 0
    : hasStayPricing
    ? stayTotalIdr(
        checkIn,
        checkOut,
        Number(guestCount),
        villa.stayConfigurations!,
        villa.peakSeasonRanges ?? []
      ).baseTotalIdr
    : villa.price.idr * nights
  const cleaningFee = villa.price.cleaningFeeIdr
  const serviceFee = Math.round(baseTotal * (villa.price.serviceFeePercent / 100))
  const estimatedTotal = baseTotal + cleaningFee + serviceFee

  const whatsappUrl = buildWhatsAppUrl(
    "STAY",
    stayWhatsAppMessage(
      {
        propertyName: villa.name,
        checkIn: hasValidDates ? checkIn : undefined,
        checkOut: hasValidDates ? checkOut : undefined,
        guests: Number(guestCount),
      },
      { t, language }
    )
  )
  const nightsLabel = nights === 1 ? t("f.night") : t("f.nights", { n: nights })

  const changeDates = (nextIn: string, nextOut: string) => {
    setCheckIn(nextIn)
    setCheckOut(nextOut)
    setAvailability({ status: "idle" })
    setNotifyState("idle")
  }

  const checkAvailability = async () => {
    if (!hasValidDates) return
    setAvailability({ status: "checking" })
    let next: AvailabilityState
    try {
      const params = new URLSearchParams({ villa: villa.slug, checkIn, checkOut })
      const res = await fetch(`/api/availability?${params.toString()}`)
      if (!res.ok) throw new Error(String(res.status))
      const data = (await res.json()) as { available: boolean; verified: boolean; alternatives: DateRange[] }
      next = data.available
        ? { status: "available", verified: data.verified }
        : { status: "unavailable", alternatives: data.alternatives }
    } catch {
      next = { status: "error" }
    }
    setAvailability(next)
    trackCheckAvailability({
      propertyName: villa.name,
      checkIn,
      checkOut,
      guests: Number(guestCount),
      available: next.status === "available" ? true : next.status === "unavailable" ? false : null,
      verified: next.status === "available" ? next.verified : undefined,
    })
  }

  const submitNotify = async (e: React.FormEvent) => {
    e.preventDefault()
    setNotifyTried(true)
    if (notifyNameBad || notifyWaBad) {
      document.getElementById(notifyNameBad ? "notify-name" : "notify-wa")?.focus()
      return
    }
    setNotifyState("sending")
    const result = await submitLead(
      {
        target: "STAY",
        need: "notify",
        name: notify.name,
        whatsapp: notify.whatsapp,
        property: villa.name,
        checkIn,
        checkOut,
        guests: Number(guestCount),
        website: notify.website,
      },
      { language, propertySlug: villa.slug }
    )
    setNotifyState(result.ok ? "sent" : "error")
  }

  const verified = availability.status === "available" && availability.verified
  const otaLinks = [
    villa.airbnbUrl && (
      <a
        key="airbnb"
        href={villa.airbnbUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          trackAirbnbClick({
            propertyName: villa.name,
            airbnbUrl: villa.airbnbUrl ?? "",
            nightlyPrice: villa.price.idr,
            source: "booking_sidebar",
          })
        }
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
        onClick={() =>
          trackEvent("agoda_outbound_click", { property_name: villa.name, agoda_url: villa.agodaUrl, source: "booking_sidebar" })
        }
      >
        Agoda
      </a>
    ),
  ].filter(Boolean)

  return (
    <aside id={BOOKING_CARD_ID} tabIndex={-1} aria-label={tc("Book this stay")} className={`vd-book${verified ? " ready" : ""}`}>
      <div className="vd-pr">
        {villa.priceOnRequest ? (
          <p>
            <b>{tc("Contact for price")}</b>
          </p>
        ) : (
          <p>
            <b>{formatPrice(villa.price.idr)}</b> {t("perNight")}
            {currency !== "IDR" && (
              <span className="alt">
                ≈ {formatPrice(villa.price.idr, "IDR")} {t("perNight")}
              </span>
            )}
          </p>
        )}
        {villa.reviewsCount > 0 && (
          <span className="vd-rt">
            <Star aria-hidden="true" />
            <b>{villa.rating.toFixed(2)}</b> · {tc("{count} reviews", { count: villa.reviewsCount })}
          </span>
        )}
      </div>

      <div className="vd-sel">
        <DateRangePicker
          variant="split"
          start={checkIn}
          end={checkOut}
          onChange={changeDates}
          min={todayIso()}
          startLabel={tc("Check-in")}
          endLabel={tc("Check-out")}
          placeholder={tc("Add date")}
        />
        <div className="vd-fld">
          <span className="drp-k" id="vd-guests">
            {tc("Guests")}
          </span>
          <Select aria-labelledby="vd-guests" value={guestCount} onChange={(e) => setGuestCount(e.target.value)} className="vd-guest">
            {Array.from({ length: villa.capacity.guests }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {tc(n === 1 ? "{n} guest" : "{n} guests", { n })}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Funnel B1: availability check before booking, no chat needed */}
      {!hasValidDates ? (
        <p className="vd-bad">{t("f.stay.datesInvalid")}</p>
      ) : (
        <button
          type="button"
          onClick={checkAvailability}
          disabled={availability.status === "checking"}
          className="vl-btn vl-btn-dark"
        >
          {availability.status === "checking" && <span className="vd-spin" aria-hidden="true" />}
          {availability.status === "checking" ? t("f.stay.checking") : t("f.stay.check")}
        </button>
      )}

      <div role="status" aria-live="polite">
        {availability.status === "available" && (
          <div className={`vd-res ${availability.verified ? "ok" : "warn"}`}>
            <b>
              {availability.verified && <Check aria-hidden="true" />}
              {t(availability.verified ? "f.stay.available" : "f.stay.likely")}
            </b>
            {/* No live OTA calendar for this check: don't promise the dates */}
            <p>{t(availability.verified ? "f.stay.continue" : "f.stay.unverified")}</p>
          </div>
        )}

        {availability.status === "error" && (
          <div className="vd-res warn">
            <p>{t("f.stay.error")}</p>
          </div>
        )}

        {availability.status === "unavailable" && (
          <div className="vd-res no">
            <b>{t("f.stay.taken")}</b>
            {availability.alternatives.length > 0 && (
              <>
                <p>{t("f.stay.nearest")}</p>
                <div className="vd-alt">
                  {availability.alternatives.map((alt) => (
                    <button key={alt.checkIn} type="button" onClick={() => changeDates(alt.checkIn, alt.checkOut)}>
                      {formatDateFor(language, alt.checkIn)} – {formatDateFor(language, alt.checkOut)}
                    </button>
                  ))}
                </div>
              </>
            )}

            {notifyState === "sent" ? (
              <p className="vd-notify">{t("f.stay.notifySent")}</p>
            ) : (
              <form onSubmit={submitNotify} noValidate className="vd-notify">
                <HoneypotField value={notify.website} onChange={(v) => setNotify((n) => ({ ...n, website: v }))} />
                <p className="t">{t("f.stay.notifyTitle")}</p>
                <input
                  id="notify-name"
                  required
                  minLength={2}
                  aria-invalid={notifyTried && notifyNameBad ? true : undefined}
                  aria-describedby={notifyTried && notifyNameBad ? "notify-name-error" : undefined}
                  autoComplete="name"
                  placeholder={t("f.stay.notifyName")}
                  aria-label={t("f.stay.notifyName")}
                  value={notify.name}
                  onChange={(e) => setNotify((n) => ({ ...n, name: e.target.value }))}
                />
                {notifyTried && notifyNameBad && <p id="notify-name-error" className="vd-err">{tc("Enter your name.")}</p>}
                <input
                  id="notify-wa"
                  required
                  type="tel"
                  aria-invalid={notifyTried && notifyWaBad ? true : undefined}
                  aria-describedby={notifyTried && notifyWaBad ? "notify-wa-error" : undefined}
                  autoComplete="tel"
                  placeholder={t("f.field.whatsapp")}
                  aria-label={t("f.field.whatsapp")}
                  value={notify.whatsapp}
                  onChange={(e) => setNotify((n) => ({ ...n, whatsapp: e.target.value }))}
                />
                {notifyTried && notifyWaBad && <p id="notify-wa-error" className="vd-err">{t("whatsappInvalid")}</p>}
                {notifyState === "error" && <p className="vd-err">{t("f.stay.notifyError")}</p>}
                <button type="submit" disabled={notifyState === "sending"} className="vl-btn vl-btn-line">
                  {notifyState === "sending" ? t("f.sending") : t("f.stay.notifySubmit")}
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {villa.priceOnRequest ? (
        <p className="vd-quote">
          {tc("Rates for this villa are quoted on request. Message us on WhatsApp with your dates and group size.")}
        </p>
      ) : (
        <dl className="vd-sum">
          <div>
            <dt>{hasStayPricing ? nightsLabel : `${nightsLabel} × ${formatPrice(villa.price.idr)}`}</dt>
            <dd>{formatPrice(baseTotal)}</dd>
          </div>
          {cleaningFee > 0 && (
            <div>
              <dt>{tc("Cleaning and linen")}</dt>
              <dd>{formatPrice(cleaningFee)}</dd>
            </div>
          )}
          {serviceFee > 0 && (
            <div>
              <dt>{tc("Airbnb service fee (est.)")}</dt>
              <dd>{formatPrice(serviceFee)}</dd>
            </div>
          )}
          <div>
            <dt>{tc("Estimated total")}</dt>
            <dd>{formatPrice(estimatedTotal)}</dd>
          </div>
        </dl>
      )}

      <button
        type="button"
        onClick={() => {
          trackEvent("open_booking_modal", {
            property_name: villa.name,
            check_in: checkIn,
            check_out: checkOut,
            guests: Number(guestCount),
          })
          setIsModalOpen(true)
        }}
        className="vl-btn vl-btn-line vd-direct"
      >
        <Sparkles aria-hidden="true" />
        {tc("Book direct, with perks")}
      </button>
      {otaLinks.length > 0 && (
        <p className="vd-or">
          {tc("Or book on")} {otaLinks[0]}
          {otaLinks[1] && <> {tc("or")} {otaLinks[1]}</>}
        </p>
      )}

      {/* Help channel — WhatsApp is a fallback, not the booking path */}
      <a
        href={whatsappUrl}
        data-wa-direct
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          trackWhatsAppClick({
            source: "villa_detail",
            funnel: "stay",
            propertyName: villa.name,
            context: "help_link",
            value: hasValidDates ? estimatedTotal : undefined,
          })
        }
        className="vd-wa"
      >
        <MessageCircle aria-hidden="true" /> {t("f.stay.help")}
      </a>

      <BookingChannelModal
        villa={villa}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        // Carry what the guest already entered so "Book Direct" doesn't ask again (WCAG 3.3.7).
        checkIn={hasValidDates ? checkIn : undefined}
        checkOut={hasValidDates ? checkOut : undefined}
        guests={Number(guestCount)}
        stayTotalIdr={villa.priceOnRequest || !hasValidDates ? undefined : estimatedTotal}
      />
    </aside>
  )
}
