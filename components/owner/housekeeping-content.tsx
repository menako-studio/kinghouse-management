"use client"

import Image from "next/image"
import Link from "@/components/ui/localized-link"
import { ArrowRight, CalendarDays, Clock, MessageCircle, Sparkles, type LucideIcon } from "lucide-react"
import { useLocalization } from "@/lib/context/localization-context"
import { buildWhatsAppUrl, ownerWhatsAppMessage } from "@/lib/funnel/whatsapp"
import { trackWhatsAppClick } from "@/lib/analytics"
import { HK_FAQ } from "@/lib/funnel/config"
import { Accordion } from "@/components/ui/accordion"
import { Reveal } from "@/components/home/reveal"
import { OwnerServiceProvider } from "./owner-service-context"
import { OwnerLeadForm } from "./owner-lead-form"
import "@/components/villas/villa-catalog.css"
import "@/components/content/content.css"
import "@/components/content/support.css"

const INCLUDED: readonly (readonly [string, LucideIcon])[] = [
  ["f.svc.hk.f1", Sparkles],
  ["f.svc.hk.f2", CalendarDays],
  ["f.svc.hk.f3", Clock],
]
const STEPS = [
  ["f.hk.step1", "f.hk.step1Text"],
  ["f.hk.step2", "f.hk.step2Text"],
  ["f.hk.step3", "f.hk.step3Text"],
] as const

/** HK on Demand landing page body. The owner form is pre-set to housekeeping. */
export function HousekeepingContent() {
  const { t, language } = useLocalization()
  const whatsappUrl = buildWhatsAppUrl("OWNER", ownerWhatsAppMessage({ service: "hk-on-demand" }, { t, language }))

  return (
    <OwnerServiceProvider initialService="hk-on-demand">
      <div className="vl ct">
        <section className="vl-hero">
          <Image
            src="/properties/versatile-house/new/VersatileHouse_03_Master_Bedroom.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="vl-hero-img"
          />
          <div className="vl-wrap">
            <h1>{t("f.hk.title")}</h1>
          </div>
        </section>
        <div className="vl-wrap">
          <p className="vl-crumb cs-crumb">
            <Link href="/owner-services">{t("f.thanks.link.owner")}</Link> / {t("f.svc.hk.name")}
          </p>
          <div className="cs-intro">
            <p className="ct-lead">{t("f.hk.intro")}</p>
            <div className="ct-actions" style={{ margin: 0 }}>
              <a href="#owner-form" className="vl-btn vl-btn-dark">
                {t("f.hk.cta")}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
              <a
                href={whatsappUrl}
                data-wa-direct
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick({ source: "owner_page", funnel: "owner", context: "hk_landing" })}
                className="vl-btn vl-btn-line"
              >
                <MessageCircle aria-hidden="true" className="h-4 w-4" />
                {t("f.hk.ctaWhatsapp")}
              </a>
            </div>
          </div>
        </div>

        <section className="ct-sec ct-warm" style={{ paddingBlock: 96 }}>
          <div className="vl-wrap cs-two">
            <div>
              <Reveal>
                <h2 className="ct-h" style={{ marginBottom: 30 }}>
                  {t("f.hk.includedTitle")}
                </h2>
              </Reveal>
              <div className="ct-rows">
                {INCLUDED.map(([key, Icon]) => (
                  <Reveal key={key} className="ct-row">
                    <h3>
                      <span className="ct-ic">
                        <Icon aria-hidden="true" />
                      </span>
                      {t(key as Parameters<typeof t>[0])}
                    </h3>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal className="cs-areas">
              <figure>
                <Image src="/properties/versatile-house/new/VersatileHouse_05_Master_Bathroom.jpg" alt="" fill sizes="(max-width: 1000px) 100vw, 420px" />
              </figure>
              <h3>{t("f.hk.areasTitle")}</h3>
              <p>{t("f.hk.areasText")}</p>
            </Reveal>
          </div>
        </section>

        <section className="ct-sec">
          <div className="vl-wrap">
            <Reveal>
              <h2 className="ct-h">{t("f.hk.stepsTitle")}</h2>
            </Reveal>
            <ol className="cs-steps">
              {STEPS.map(([title, text], i) => (
                <li key={title}>
                  <Reveal className="cs-step">
                    <span className="cs-n" aria-hidden="true">
                      {i + 1}
                    </span>
                    <div>
                      <h3>{t(title)}</h3>
                      <p>{t(text)}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="ct-sec ct-warm" style={{ paddingBlock: 96 }}>
          <div className="vl-wrap cs-faq">
            <Reveal>
              <h2>{t("f.hk.faqTitle")}</h2>
            </Reveal>
            <div>
              <Accordion defaultOpen={null} items={HK_FAQ.map(([q, a]) => ({ question: t(q), answer: t(a) }))} />
              <Link href="/owner-services#layanan" className="vl-link" style={{ marginTop: 28 }}>
                {t("f.hk.otherServices")}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      <OwnerLeadForm />
    </OwnerServiceProvider>
  )
}
