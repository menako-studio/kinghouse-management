"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import { usePathname } from "next/navigation"
import { MessageCircle, X } from "lucide-react"
import { useLocalization } from "@/lib/context/localization-context"
import { buildWhatsAppUrl, resolvePageWhatsApp } from "@/lib/funnel/whatsapp"
import { currentProperty } from "@/lib/funnel/page-context"
import { trackWhatsAppClick } from "@/lib/analytics"
import { isWithinOfficeHours } from "@/lib/funnel/config"
import { useMounted } from "@/lib/hooks/use-mounted"

export function FloatingWhatsApp() {
  const { t, language } = useLocalization()
  const pathname = usePathname()
  const [isTooltipDismissed, setIsTooltipDismissed] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  // "Online" only while someone is at the desk; read the clock after mount so server and client HTML agree.
  const online = useMounted() && isWithinOfficeHours(new Date())

  // The "online" hint is an intro, not a fixture: hide it after a few seconds so
  // it never sits on top of page content or the footer.
  useEffect(() => {
    const timer = window.setTimeout(() => setIsTooltipDismissed(true), 8000)
    return () => window.clearTimeout(timer)
  }, [])

  const propertyName = useSyncExternalStore(currentProperty.subscribe, currentProperty.get, currentProperty.getServer)
  const { target, message, funnel, direct } = resolvePageWhatsApp(pathname || "/", { t, language }, propertyName)
  const whatsappUrl = buildWhatsAppUrl(target, message)

  return (
    <aside
      aria-label={t("waChooserTitle")}
      // On a villa page (propertyName is set) the booking bar owns the bottom edge on phones; WhatsApp stays in the
      // booking card, and the floating button returns from the lg breakpoint up.
      className={`fixed bottom-4 right-4 z-50 flex sm:bottom-6 sm:right-6 items-center flex-col sm:flex-row-reverse gap-3 select-none print:hidden${propertyName ? " max-lg:hidden" : ""}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Floating Action Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("waChooserTitle")}
        // Pages that already say what the visitor wants (villa, events, owner) go straight to the matching line;
        // on home, about, contact and blog the global chooser still asks who is writing.
        data-wa-direct={direct ? "" : undefined}
        onClick={direct ? () => trackWhatsAppClick({ source: "floating", funnel, propertyName, context: pathname || "/" }) : undefined}
        className="group relative flex h-12 w-12 items-center sm:h-14 sm:w-14 justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_30px_rgba(37,211,102,0.35)] transition-all duration-300 hover:scale-108 hover:shadow-[0_12px_36px_rgba(37,211,102,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#222222] active:scale-95"
      >
        {/* WhatsApp Vector Icon */}
        <MessageCircle className="h-7 w-7 fill-white text-white transition-transform group-hover:scale-110" />

        {online && (
          <span className="absolute top-0 right-0 flex h-3.5 w-3.5 items-center justify-center">
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
          </span>
        )}
      </a>

      {/* Floating Concierge Badge / Tooltip */}
      {online && !isTooltipDismissed && (
        <div
          className={`hidden sm:flex items-center space-x-3 rounded-2xl bg-white/95 px-4 py-2.5 shadow-[0_10px_25px_rgba(0,0,0,0.1)] border border-[#E8E4DC] backdrop-blur-md transition-all duration-300 ${
            isHovered ? "opacity-100 translate-x-0" : "opacity-90 -translate-x-1"
          }`}
        >
          <div className="flex flex-col text-left">
            <div className="flex items-center space-x-1.5">
              <span className="text-xs font-semibold tracking-wider text-[#222222] uppercase">
                {t("conciergeOnline")}
              </span>
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </div>
            <p className="text-xs text-[#666666] font-light">
              {t("conciergeResponseTime")}
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setIsTooltipDismissed(true)
            }}
            className="text-[#717171] hover:text-[#333333] transition-colors p-0.5 rounded-full hover:bg-black/5"
            aria-label={t("close")}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </aside>
  )
}
