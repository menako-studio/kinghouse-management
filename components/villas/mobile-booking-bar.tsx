"use client"

import { useEffect, useState } from "react"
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
    <div aria-hidden={hidden} inert={hidden} className="vd-mbar">
      {priceIdr > 0 ? (
        <p>
          <b>{formatPrice(priceIdr)}</b> {t("perNight")}
        </p>
      ) : (
        <p>
          <b>{t("contactForPrice")}</b>
        </p>
      )}
      <button type="button" onClick={goToBooking} className="vl-btn vl-btn-dark">
        {t("f.stay.check")}
      </button>
    </div>
  )
}
