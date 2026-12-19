"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { ArrowRight, Building2, House, X } from "lucide-react"
import { trackEvent, trackWhatsAppClick } from "@/lib/analytics"
import { useLocalization } from "@/lib/context/localization-context"
import { WA_OWNER_NUMBER } from "@/lib/funnel/config"
import { buildWhatsAppUrl, ownerWhatsAppMessage } from "@/lib/funnel/whatsapp"
import { ModalDialog } from "@/components/ui/modal-dialog"
import "@/components/ui/dialog.css"

type ChooserSource = Parameters<typeof trackWhatsAppClick>[0]["source"]

interface OpenOptions {
  source: ChooserSource
  context?: string
  /** Pre-filled message of the CTA that was clicked; used for the suggested line. */
  message?: string
  /** Which line the clicked CTA was originally meant for. */
  suggested?: "stay" | "owner"
}

/** In-stay concierge pages talk to the property's own desk: no purpose to choose. */
const DIRECT_PATHS = /^\/(id\/)?stay(\/|$)/
const WA_HREF = /^https:\/\/wa\.me\/(\d+)/

interface ChooserContextValue {
  open: (options: OpenOptions) => void
}

const ChooserContext = createContext<ChooserContextValue | null>(null)

/**
 * Opens the "who are you?" WhatsApp chooser. Outside the provider (e.g. an
 * isolated render) it degrades to a no-op so a CTA never throws.
 */
export function useWhatsAppChooser(): ChooserContextValue {
  return useContext(ChooserContext) ?? { open: () => {} }
}

/**
 * One modal for every ambiguous WhatsApp CTA. The visitor picks the purpose and
 * is sent to the matching line:
 *  - Guest (B2C): stay, venue, event, packages  → WHATSAPP_LINES.STAY
 *  - Owner (B2B): housekeeping / co-hosting / full management → WHATSAPP_LINES.OWNER
 * CTAs that already imply a purpose (villa booking, event and owner forms) carry
 * `data-wa-direct` and skip the modal.
 */
export function WhatsAppChooserProvider({ children }: { children: React.ReactNode }) {
  const { t, language } = useLocalization()
  const [request, setRequest] = useState<OpenOptions | null>(null)

  const open = useCallback((options: OpenOptions) => {
    setRequest(options)
    trackEvent("whatsapp_chooser_open", {
      event_category: "Conversion",
      click_source: options.source,
      context: options.context,
    })
  }, [])
  const close = useCallback(() => setRequest(null), [])
  const value = useMemo(() => ({ open }), [open])

  // Global treatment: every wa.me link on the public site opens this chooser first.
  // Capture phase + stopPropagation keeps the link's own tracking from double-counting
  // (the final pick is tracked below). Modified clicks (new tab) are left alone.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const anchor = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null
      // [data-wa-direct]: the CTA already states its purpose (owner form, villa
      // booking, event enquiry), so asking "guest or owner?" again only adds a step.
      if (!anchor || anchor.closest("[data-wa-chooser], [data-wa-direct]")) return
      const match = anchor.href.match(WA_HREF)
      if (!match || DIRECT_PATHS.test(window.location.pathname)) return
      e.preventDefault()
      e.stopPropagation()
      const message = new URL(anchor.href).searchParams.get("text") || undefined
      open({
        source: "chooser",
        context: window.location.pathname,
        message,
        suggested: match[1] === WA_OWNER_NUMBER ? "owner" : "stay",
      })
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [open])

  const choices = request
    ? [
        {
          funnel: "stay" as const,
          target: "STAY" as const,
          icon: House,
          title: t("waGuestTitle"),
          text: t("waGuestText"),
          message: request.suggested === "stay" && request.message ? request.message : t("f.wa.general"),
        },
        {
          funnel: "owner" as const,
          target: "OWNER" as const,
          icon: Building2,
          title: t("waOwnerTitle"),
          text: t("waOwnerText"),
          message:
            request.suggested === "owner" && request.message
              ? request.message
              : ownerWhatsAppMessage({ service: "undecided" }, { t, language }),
        },
      ]
    : []

  return (
    <ChooserContext.Provider value={value}>
      {children}
      {request && (
        <ModalDialog onClose={close} aria-labelledby="wa-chooser-title" aria-describedby="wa-chooser-desc" className="vd-dlg">
          <div data-wa-chooser className="vd-dlg-c wa">
            <header>
              <div>
                <h2 id="wa-chooser-title">{t("waChooserTitle")}.</h2>
                <p id="wa-chooser-desc">{t("waChooserAsk")}</p>
              </div>
              <button type="button" onClick={close} className="vd-x" aria-label={t("close")}>
                <X aria-hidden="true" />
              </button>
            </header>
            <div className="vd-dlg-b">
              {choices.map((choice) => {
                const isSuggested = request.suggested === choice.funnel
                return (
                  <a
                    key={choice.funnel}
                    href={buildWhatsAppUrl(choice.target, choice.message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      trackWhatsAppClick({
                        source: request.source,
                        funnel: choice.funnel,
                        context: `chooser_${choice.funnel}${request.context ? `:${request.context}` : ""}`,
                      })
                      close()
                    }}
                    className={isSuggested ? "vd-ch sug" : "vd-ch"}
                  >
                    <choice.icon aria-hidden="true" />
                    <span>
                      <b>
                        {choice.title}
                        {isSuggested && <em>{t("waSuggested")}</em>}
                      </b>
                      <small>{choice.text}</small>
                    </span>
                    <ArrowRight aria-hidden="true" />
                  </a>
                )
              })}
            </div>
            <footer>
              <p className="vd-rep">
                <i aria-hidden="true" />
                {t("waReplies")}
              </p>
            </footer>
          </div>
        </ModalDialog>
      )}
    </ChooserContext.Provider>
  )
}
