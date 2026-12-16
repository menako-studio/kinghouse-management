"use client"

import { useEffect, useState } from "react"
import { ArrowUpRight, BellRing, CalendarCheck, CalendarX, MessageSquare, ShieldCheck, Sparkles } from "lucide-react"
import { Villa } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { HoneypotField } from "@/components/funnel/form-fields"
import { Select } from "@/components/ui/select"
import { DatePicker, todayIso } from "@/components/ui/date-picker"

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
  const dateRange = `${formatDateFor(language, checkIn)} – ${formatDateFor(language, checkOut)}`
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

  return (
    <div
      id={BOOKING_CARD_ID}
      tabIndex={-1}
      className="sticky top-28 scroll-mt-24 rounded-2xl border border-border-subtle bg-white p-6 outline-none sm:p-8 shadow-[0_10px_40px_rgba(0,0,0,0.05)]"
    >
      {/* Price Header */}
      <div className="flex items-baseline justify-between gap-3 pb-6 border-b border-[#F0ECE1]">
        <div className="shrink-0">
          {villa.priceOnRequest ? (
            <span className="font-serif text-2xl font-normal text-ink">
              {tc("Contact for price")}
            </span>
          ) : (
            <div className="flex items-baseline gap-1 whitespace-nowrap">
              <span className="font-serif text-2xl font-normal text-ink">
                {formatPrice(villa.price.idr)}
              </span>
              <span className="text-xs text-mute">{t("perNight")}</span>
            </div>
          )}
          {!villa.priceOnRequest && currency !== "IDR" && (
            <span className="text-xs text-nakula-khaki-dark block">
              ≈ {formatPrice(villa.price.idr, "IDR")} {t("perNight")}
            </span>
          )}
        </div>

        <div className="min-w-0 text-right">
          {villa.reviewsCount > 0 && (
            <div className="flex items-center space-x-1 text-xs font-semibold text-ink">
              <span>★ {villa.rating.toFixed(2)}</span>
              <span className="text-mute font-normal">({tc("{count} reviews", { count: villa.reviewsCount })})</span>
            </div>
          )}
          <span className="text-[0.6875rem] uppercase tracking-wide text-nakula-khaki-dark font-semibold block">
            {villa.airbnbUrl ? "Airbnb Superhost" : tc("Managed by Kinghouse")}
          </span>
        </div>
      </div>

      {/* Date & Guest Selector Box (Airbnb Style) */}
      <div className="my-6 overflow-hidden rounded-xl border border-border-subtle divide-y divide-border-subtle">
        <div className="grid grid-cols-2 divide-x divide-border-subtle bg-canvas">
          <div className="p-3">
            <span id="booking-checkin-label" className="block text-xs font-bold uppercase tracking-wider text-ink">
              {tc("Check-in")}
            </span>
            <DatePicker
              aria-labelledby="booking-checkin-label"
              hideIcon
              value={checkIn}
              min={todayIso()}
              placeholder={tc("Add date")}
              onChange={(e) => changeDates(e.target.value, checkOut)}
              className="-my-3 w-full bg-transparent py-3 text-xs text-ink font-medium cursor-pointer"
            />
          </div>
          <div className="p-3">
            <span id="booking-checkout-label" className="block text-xs font-bold uppercase tracking-wider text-ink">
              {tc("Check-out")}
            </span>
            <DatePicker
              aria-labelledby="booking-checkout-label"
              hideIcon
              value={checkOut}
              placeholder={tc("Add date")}
              min={checkIn ? addDays(checkIn, 1) : undefined}
              onChange={(e) => changeDates(checkIn, e.target.value)}
              className="-my-3 w-full bg-transparent py-3 text-xs text-ink font-medium cursor-pointer"
            />
          </div>
        </div>

        <div className="p-3 bg-white">
          <label className="block text-xs font-bold uppercase tracking-wider text-ink">
            {tc("Guests")}
          </label>
          <Select
            aria-label={tc("Guests")}
            value={guestCount}
            onChange={(e) => setGuestCount(e.target.value)}
            className="-my-3 w-full bg-transparent py-3 text-xs text-ink font-medium cursor-pointer"
          >
            {Array.from({ length: villa.capacity.guests }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? t("guests") : t("guests")}
              </option>
            ))}
          </Select>
        </div>
      </div>

        {/* Funnel B1: availability check before booking, no chat needed */}
        <div className="mb-4 space-y-3">
          {!hasValidDates ? (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">{t("f.stay.datesInvalid")}</p>
          ) : (
            <button
              type="button"
              onClick={checkAvailability}
              disabled={availability.status === "checking"}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#2D2118] bg-white py-3 text-sm font-semibold text-[#2D2118] transition-colors hover:bg-canvas disabled:opacity-60"
            >
              <CalendarCheck className="h-4 w-4" />
              {availability.status === "checking" ? t("f.stay.checking") : t("f.stay.check")}
            </button>
          )}

          {availability.status === "available" && (
            <div
              role="status"
              className={`space-y-1 rounded-xl border p-3 text-sm ${
                availability.verified
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-amber-200 bg-amber-50 text-amber-900"
              }`}
            >
              <p className="font-semibold">{t(availability.verified ? "f.stay.available" : "f.stay.likely")}</p>
              {!villa.priceOnRequest && (
                <p>{t("f.stay.summary", { dates: dateRange, nights: nightsLabel, total: formatPrice(estimatedTotal) })}</p>
              )}
              {/* No live OTA calendar for this check: don't promise the dates */}
              <p>{t(availability.verified ? "f.stay.continue" : "f.stay.unverified")}</p>
            </div>
          )}

          {availability.status === "error" && (
            <p role="status" className="rounded-xl border border-border-subtle bg-canvas p-3 text-sm text-brand-warm-stone">
              {t("f.stay.error")}
            </p>
          )}

          {availability.status === "unavailable" && (
            <div role="status" className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
              <p className="flex items-center gap-1.5 font-semibold">
                <CalendarX className="h-4 w-4" /> {t("f.stay.taken")}
              </p>
              {availability.alternatives.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-brand-warm-stone">{t("f.stay.nearest")}</p>
                  <div className="flex flex-wrap gap-2">
                    {availability.alternatives.map((alt) => (
                      <button
                        key={alt.checkIn}
                        type="button"
                        onClick={() => changeDates(alt.checkIn, alt.checkOut)}
                        className="cursor-pointer rounded-full border border-[#8C7F5F] bg-white px-3 py-1.5 text-sm font-semibold text-brand-warm-stone hover:bg-canvas"
                      >
                        {formatDateFor(language, alt.checkIn)} – {formatDateFor(language, alt.checkOut)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {notifyState === "sent" ? (
                <p className="rounded-lg bg-white p-2.5 text-brand-warm-stone">{t("f.stay.notifySent")}</p>
              ) : (
                <form onSubmit={submitNotify} className="relative space-y-2 rounded-lg bg-white p-3 text-ink">
                  <HoneypotField value={notify.website} onChange={(v) => setNotify((n) => ({ ...n, website: v }))} />
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-brand-warm-stone">
                    <BellRing className="h-4 w-4" /> {t("f.stay.notifyTitle")}
                  </p>
                  <Input
                    required
                    minLength={2}
                    autoComplete="name"
                    placeholder={t("f.stay.notifyName")}
                    aria-label={t("f.stay.notifyName")}
                    value={notify.name}
                    onChange={(e) => setNotify((n) => ({ ...n, name: e.target.value }))}
                    className="h-11 text-base"
                  />
                  <Input
                    required
                    type="tel"
                    autoComplete="tel"
                    placeholder={t("f.field.whatsapp")}
                    aria-label={t("f.field.whatsapp")}
                    value={notify.whatsapp}
                    onChange={(e) => setNotify((n) => ({ ...n, whatsapp: e.target.value }))}
                    className="h-11 text-base"
                  />
                  {notifyState === "error" && <p className="text-sm text-red-700">{t("f.stay.notifyError")}</p>}
                  <button
                    type="submit"
                    disabled={notifyState === "sending"}
                    className="w-full cursor-pointer rounded-lg bg-[#2D2118] py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {notifyState === "sending" ? t("f.sending") : t("f.stay.notifySubmit")}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Primary & Secondary Conversion CTAs */}
        <div className="space-y-2.5">
          {/* Direct Booking Modal Button */}
          <Button
            size="lg"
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
            className="w-full h-13 bg-[#2D2118] text-white hover:bg-[#3D2E22] font-semibold text-xs uppercase tracking-widest shadow-md transition-all active:scale-[0.99] cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-[#D8B486] mr-2" />
            <span>{tc("Book Direct with Perks")}</span>
            <ArrowUpRight className="h-4 w-4 ml-1 text-[#D8B486]" />
          </Button>

          <div className={`grid gap-2 pt-1 ${villa.airbnbUrl ? "grid-cols-2" : "grid-cols-1"}`}>
            {villa.airbnbUrl && (
            <a
              href={villa.airbnbUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackAirbnbClick({
                  propertyName: villa.name,
                  airbnbUrl: villa.airbnbUrl ?? "",
                  nightlyPrice: villa.price.idr,
                  source: "booking_sidebar",
                })
              }}
              className="flex min-h-11 items-center justify-center space-x-1.5 py-2.5 px-3 rounded-lg border border-[#E51D53]/30 bg-[#FFF5F7] text-[#B01040] hover:bg-[#FFE8EE] text-xs font-semibold transition-colors text-center"
            >
              <span>Airbnb</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
            )}

            {villa.agodaUrl ? (
              <a
                href={villa.agodaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackEvent("agoda_outbound_click", {
                    property_name: villa.name,
                    agoda_url: villa.agodaUrl,
                    source: "booking_sidebar",
                  })
                }}
                className="flex min-h-11 items-center justify-center space-x-1.5 py-2.5 px-3 rounded-lg border border-[#003580]/30 bg-[#F0F5FD] text-[#003580] hover:bg-[#E1ECFB] text-xs font-semibold transition-colors text-center"
              >
                <span>Agoda</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            ) : (
              <a
                href={whatsappUrl}
                data-wa-direct
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackWhatsAppClick({
                    source: "villa_detail",
                    funnel: "stay",
                    propertyName: villa.name,
                    value: estimatedTotal,
                  })
                }}
                className="flex min-h-11 items-center justify-center space-x-1.5 py-2.5 px-3 rounded-lg border border-[#25D366]/30 bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7] text-xs font-semibold transition-colors text-center"
              >
                <span>WhatsApp</span>
                <MessageSquare className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>


        <p className="mt-3 text-center text-xs text-mute">
          {villa.airbnbUrl
            ? tc("Best Price Guarantee • Verified Airbnb Superhost • 24/7 concierge for in-house guests")
            : tc("Best Price Guarantee • 24/7 Concierge")}
        </p>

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
          className="mt-2 flex min-h-11 items-center justify-center gap-1.5 text-sm font-semibold text-[#15803D] hover:underline"
        >
          <MessageSquare className="h-4 w-4" /> {t("f.stay.help")}
        </a>

        {/* Multi-Channel Modal */}
        <BookingChannelModal
          villa={villa}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          // Carry what the guest already entered so "Book Direct" doesn't ask again (WCAG 3.3.7).
          checkIn={hasValidDates ? checkIn : undefined}
          checkOut={hasValidDates ? checkOut : undefined}
          guests={Number(guestCount)}
        />

      {/* Pricing Breakdown */}
      {villa.priceOnRequest ? (
        <p className="mt-6 pt-6 border-t border-[#F0ECE1] text-xs text-mute">
          {tc("Rates for this villa are quoted on request. Message us on WhatsApp with your dates and group size.")}
        </p>
      ) : (
      <div className="mt-6 pt-6 border-t border-[#F0ECE1] space-y-2.5 text-xs text-mute">
        <div className="flex justify-between">
          <span className="underline decoration-dotted">
            {hasStayPricing ? nightsLabel : `${formatPrice(villa.price.idr)} × ${nightsLabel}`}
          </span>
          <span className="text-ink font-medium">{formatPrice(baseTotal)}</span>
        </div>
        {cleaningFee > 0 && (
          <div className="flex justify-between">
            <span className="underline decoration-dotted">{tc("Cleaning & Linen Preparation")}</span>
            <span className="text-ink font-medium">{formatPrice(cleaningFee)}</span>
          </div>
        )}
        {serviceFee > 0 && (
          <div className="flex justify-between">
            <span className="underline decoration-dotted">{tc("Airbnb Service Fee (est.)")}</span>
            <span className="text-ink font-medium">{formatPrice(serviceFee)}</span>
          </div>
        )}

        <div className="flex justify-between pt-3 border-t border-[#F0ECE1] text-sm font-semibold text-ink">
          <span>{tc("Estimated Total")} ({currency})</span>
          <span className="text-bronze font-bold">{formatPrice(estimatedTotal)}</span>
        </div>
      </div>
      )}

      {/* Trust Badges */}
      <div className="mt-6 pt-6 border-t border-[#F0ECE1] space-y-2 text-xs text-mute">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="h-4 w-4 text-nakula-khaki-dark" />
          <span>{villa.airbnbUrl ? tc("Best Price Guarantee & Verified Airbnb Superhost") : tc("Best Price Guarantee")}</span>
        </div>
        <div className="flex items-center space-x-2">
          <Sparkles className="h-4 w-4 text-brand-gold" />
          <span>{tc("Kinghouse dedicated on-site butler & daily housekeeping")}</span>
        </div>
      </div>
    </div>
  )
}
