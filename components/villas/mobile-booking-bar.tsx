"use client"

import { useEffect, useState } from "react"
import { CalendarCheck } from "lucide-react"
import { useLocalization } from "@/lib/context/localization-context"

export const BOOKING_CARD_ID = "booking-card"

interface MobileBookingBarProps {
  /** Nightly price in IDR; 0 or less shows "Contact for price". */
  priceIdr: number
}

/**
 * Bottom bar for villa pages below the `lg` breakpoint, where the booking card sits after the gallery and the long
 * description. Shows the nightly price and one action that brings the visitor to the booking card.
 * It steps aside while the card or the footer is on screen, so it never duplicates the card or covers the footer.
 */
export function MobileBookingBar({ priceIdr }: MobileBookingBarProps) {
  const { formatPrice, t } = useLocalization()
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const targets: Element[] = []
    const card = document.getElementById(BOOKING_CARD_ID)
    const footer = document.querySelector("footer")
    if (card) targets.push(card)
    if (footer) targets.push(footer)
    if (!targets.length) return
    const visible = new Set<Element>()
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target)
        else visible.delete(entry.target)
      }
      setHidden(visible.size > 0)
    })
    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const goToBooking = () => {
    const card = document.getElementById(BOOKING_CARD_ID)
    if (!card) return
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" })
    // Move focus so keyboard and screen-reader users land in the card, not on the bar they just used.
    card.focus({ preventScroll: true })
  }

  return (
    <div
      aria-hidden={hidden}
      inert={hidden}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-white/95 px-4 pt-3 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] backdrop-blur-md transition-transform duration-300 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden print:hidden ${
        hidden ? "translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
        <div className="min-w-0">
          {priceIdr > 0 ? (
            <p className="whitespace-nowrap text-ink">
              <span className="font-serif text-lg font-semibold">{formatPrice(priceIdr)}</span>{" "}
              <span className="text-xs text-brand-warm-stone">{t("perNight")}</span>
            </p>
          ) : (
            <p className="text-sm font-semibold text-ink">{t("contactForPrice")}</p>
          )}
        </div>
        <button
          type="button"
          onClick={goToBooking}
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-charcoal px-4 text-sm font-semibold text-white transition-colors hover:bg-[#3A332B] active:scale-95"
        >
          <CalendarCheck className="h-4 w-4" aria-hidden="true" />
          {t("f.stay.check")}
        </button>
      </div>
    </div>
  )
}
