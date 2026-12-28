"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { usePathname } from "next/navigation"
import { MessageCircle } from "lucide-react"
import { useLocalization } from "@/lib/context/localization-context"
import { buildWhatsAppUrl, resolvePageWhatsApp } from "@/lib/funnel/whatsapp"
import { currentProperty } from "@/lib/funnel/page-context"
import { trackWhatsAppClick } from "@/lib/analytics"
import { isWithinOfficeHours } from "@/lib/funnel/config"
import { useMounted } from "@/lib/hooks/use-mounted"

/** True over a form, a field or a button-sized control. Text links and photo cards are fine: a corner of them stays tappable. */
export function blocksFloatingButton(el: Element): boolean {
  if (el.closest("form, input, select, textarea")) return true
  const height = el.closest("a, button, summary")?.getBoundingClientRect().height ?? 0
  return height >= 40 && height <= 80
}

export function FloatingWhatsApp() {
  const { t, language } = useLocalization()
  const pathname = usePathname()
  const buttonRef = useRef<HTMLAnchorElement>(null)
  const [isBlocking, setIsBlocking] = useState(false)
  // "Online" only while someone is at the desk; read the clock after mount so server and client HTML agree.
  const online = useMounted() && isWithinOfficeHours(new Date())

  // Step aside while the button would sit on top of a form or another button.
  useEffect(() => {
    let frame = 0
    const check = () => {
      frame = 0
      const button = buttonRef.current
      const box = button?.getBoundingClientRect()
      if (!button || !box?.width) return
      const corners = [box.left + 2, box.right - 2].flatMap((x) => [box.top + 2, box.bottom - 2].map((y) => [x, y]))
      setIsBlocking(
        corners.some(([x, y]) => {
          const under = document.elementsFromPoint(x, y).find((el) => !button.parentElement!.contains(el))
          return under ? blocksFloatingButton(under) : false
        })
      )
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(check)
    }
    schedule()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [pathname])

  const propertyName = useSyncExternalStore(currentProperty.subscribe, currentProperty.get, currentProperty.getServer)
  const { target, message, funnel, direct } = resolvePageWhatsApp(pathname || "/", { t, language }, propertyName)
  const whatsappUrl = buildWhatsAppUrl(target, message)

  return (
    <aside
      aria-label={t("waChooserTitle")}
      // On a villa page (propertyName is set) the booking bar owns the bottom edge on phones; WhatsApp stays in the
      // booking card, and the floating button returns from the lg breakpoint up.
      className={`pointer-events-none fixed bottom-4 right-4 z-50 flex sm:bottom-6 sm:right-6 items-center flex-col sm:flex-row-reverse gap-3 select-none print:hidden${propertyName ? " max-lg:hidden" : ""}`}
    >
      {/* Floating Action Button; keyboard focus always brings it back */}
      <a
        ref={buttonRef}
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("waChooserTitle")}
        // Pages that already say what the visitor wants (villa, events, owner) go straight to the matching line;
        // on home, about, contact and blog the global chooser still asks who is writing.
        data-wa-direct={direct ? "" : undefined}
        onClick={direct ? () => trackWhatsAppClick({ source: "floating", funnel, propertyName, context: pathname || "/" }) : undefined}
        className={`group peer relative flex h-12 w-12 items-center sm:h-14 sm:w-14 justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_30px_rgba(37,211,102,0.35)] transition-all duration-300 hover:scale-108 hover:shadow-[0_12px_36px_rgba(37,211,102,0.5)] focus-visible:pointer-events-auto focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:scale-95 ${isBlocking ? "opacity-0" : "pointer-events-auto"}`}
      >
        {/* WhatsApp Vector Icon */}
        <MessageCircle className="h-7 w-7 fill-white text-white transition-transform group-hover:scale-110" />

        {online && (
          <span className="absolute top-0 right-0 flex h-3.5 w-3.5 items-center justify-center">
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
          </span>
        )}
      </a>

      {/* Reply-time hint: only on hover or focus, so it never sits on top of page content */}
      {online && (
        <div className="hidden translate-x-1 items-center rounded-2xl border border-border-subtle bg-white/95 px-4 py-2.5 opacity-0 shadow-[0_10px_25px_rgba(0,0,0,0.1)] backdrop-blur-md transition-all duration-300 peer-hover:translate-x-0 peer-hover:opacity-100 peer-focus-visible:translate-x-0 peer-focus-visible:opacity-100 sm:flex">
          <div className="flex flex-col text-left">
            <div className="flex items-center space-x-1.5">
              <span className="text-xs font-semibold tracking-wider text-ink uppercase">{t("conciergeOnline")}</span>
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </div>
            <p className="text-xs text-[#555555] font-light">{t("conciergeResponseTime")}</p>
          </div>
        </div>
      )}
    </aside>
  )
}
