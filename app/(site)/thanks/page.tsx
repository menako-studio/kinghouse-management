"use client"

import Link from "@/components/ui/localized-link"
import { ArrowRight, CheckCircle2, Clock, MessageCircle } from "lucide-react"
import { useMounted } from "@/lib/hooks/use-mounted"
import { readThanksPayload, type ThanksPayload } from "@/lib/funnel/client"
import { RESPONSE_TARGETS, type LeadTarget } from "@/lib/funnel/config"
import { buildLeadWhatsAppUrl, summarizeLead } from "@/lib/funnel/lead"
import { trackWhatsAppClick, type FunnelName } from "@/lib/analytics"
import { useLocalization } from "@/lib/context/localization-context"
import { CURATED_VILLAS } from "@/lib/data"
import "@/components/villas/villa-catalog.css"
import "@/components/content/content.css"
import "@/components/content/support.css"

const FUNNEL_OF: Record<LeadTarget, FunnelName> = { OWNER: "owner", EVENT: "event", STAY: "stay" }

const linkClass = "vl-link"

/** Next step per funnel: price list for events, the property for stays, the income simulator for owners. */
function NextStep({ payload }: { payload: ThanksPayload }) {
  const { t } = useLocalization()
  const target = payload.lead.target

  if (target === "EVENT") {
    return (
      <Link href="/events#pricelist" className={linkClass}>
        {t("f.thanks.next.EVENT")} <ArrowRight className="h-4 w-4" />
      </Link>
    )
  }
  if (target === "STAY") {
    const villa = CURATED_VILLAS.find((v) => v.slug === payload.propertySlug)
    return (
      <Link href={villa ? `/locations/${villa.areaSlug}/villas/${villa.slug}` : "/villas"} className={linkClass}>
        {villa ? t("f.thanks.next.STAY", { property: villa.name }) : t("f.thanks.next.STAYgeneric")}
        <ArrowRight className="h-4 w-4" />
      </Link>
    )
  }
  return (
    <Link href="/owner-services#calculator" className={linkClass}>
      {t("f.thanks.next.OWNER")} <ArrowRight className="h-4 w-4" />
    </Link>
  )
}

export default function ThanksPage() {
  const { t, language } = useLocalization()
  const mounted = useMounted()
  const payload = mounted ? readThanksPayload() : null
  const lead = payload?.lead
  // Older stored payloads have no flag: they were only written after a request went out.
  const unsent = payload?.stored === false
  const locale = { t, language }

  return (
    <main className="vl ct">
      <div className="vl-wrap cs-thx">
        <div>
          <span className="cs-ok">
            {unsent ? <MessageCircle aria-hidden="true" /> : <CheckCircle2 aria-hidden="true" />}
          </span>
          <h1>
            {lead
              ? t(unsent ? "f.thanks.titleUnsent" : "f.thanks.title", { name: lead.name.trim().split(/\s+/)[0] })
              : t("f.thanks.titleGeneric")}
          </h1>
          <p className="ct-lead">
            {lead
              ? unsent
                ? t("f.thanks.replyUnsent", { team: t(`f.thanks.team.${lead.target}`) })
                : t("f.thanks.reply", {
                    team: t(`f.thanks.team.${lead.target}`),
                    time: t(RESPONSE_TARGETS[lead.target].labelKey),
                  })
              : t("f.thanks.replyGeneric")}
          </p>
          {payload && lead && (
            <>
              <div className="ct-actions">
                <a
                  href={buildLeadWhatsAppUrl(lead, payload.leadId, locale)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackWhatsAppClick({ source: "thank_you_page", funnel: FUNNEL_OF[lead.target], context: payload.leadId })
                  }
                  className="vl-btn cs-wa"
                >
                  <MessageCircle aria-hidden="true" className="h-5 w-5" /> {t("f.thanks.sendWhatsapp")}
                </a>
              </div>
              <p className="cs-hint">{t(unsent ? "f.thanks.sendHintUnsent" : "f.thanks.sendHint")}</p>
              <div style={{ marginTop: 34 }}>
                <NextStep payload={payload} />
              </div>
            </>
          )}
          {!payload && mounted && (
            <div className="ct-actions">
              <Link href="/villas" className={linkClass}>
                {t("f.thanks.link.stay")}
              </Link>
              <Link href="/events" className={linkClass}>
                {t("f.thanks.link.events")}
              </Link>
              <Link href="/owner-services" className={linkClass}>
                {t("f.thanks.link.owner")}
              </Link>
            </div>
          )}
        </div>

        <aside className="cs-thx-r">
          {payload && lead && (
            <>
              <h2>{t("f.thanks.request")}</h2>
              <dl>
                {summarizeLead(lead, locale).map((row) => (
                  <div key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
                <div>
                  <dt>{t("f.thanks.reference")}</dt>
                  <dd>{payload.leadId}</dd>
                </div>
              </dl>
            </>
          )}
          <p className="cs-oh">
            <Clock aria-hidden="true" />
            <span>
              {t("f.officeHours")}. {t("f.conciergeNote")}
            </span>
          </p>
        </aside>
      </div>
    </main>
  )
}
