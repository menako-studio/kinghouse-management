"use client"

import Image from "next/image"
import { ArrowRight, CalendarCheck, MessageCircle, ShieldCheck, SlidersHorizontal, Sparkles } from "lucide-react"
import { Reveal } from "@/components/home/reveal"
import { trackWhatsAppClick } from "@/lib/analytics"
import { buildWhatsAppUrl, ownerWhatsAppMessage } from "@/lib/funnel/whatsapp"
import { OwnerLeadForm } from "@/components/owner/owner-lead-form"
import { useLocalization } from "@/lib/context/localization-context"
import "@/components/villas/villa-catalog.css"
import "@/components/content/content.css"
import "@/components/content/support.css"
import "@/components/content/remaining.css"

const SUPERHOST_URL = "https://www.airbnb.com/users/profile/1470743715397835749?previous_page_name=PdpHomeMarketplace"

export default function ManagementInquiryPage() {
  const { t, language, tc, localizeHref } = useLocalization()

  const WHY = [
    {
      Icon: SlidersHorizontal,
      title: tc("Pricing that follows demand"),
      text: tc("Rates are set from local events, holidays and booking pace, so fewer nights stay empty."),
    },
    {
      Icon: ShieldCheck,
      title: tc("Guests we screen, a home we protect"),
      text: tc("Every guest is screened, quiet hours are enforced and Airbnb host protection applies to each booking."),
    },
    {
      Icon: CalendarCheck,
      title: tc("Hotel-grade linen and upkeep"),
      text: tc("Commercial-grade linen, a checked turnover after every stay, and preventive plumbing and AC care."),
    },
  ]

  return (
    <main className="vl ct">
      <section className="vl-hero">
        <Image
          src="/properties/versatile-house/new/VersatileHouse_09_Zen_Courtyard.jpg"
          alt={tc("Versatile House Flagship Villa")}
          fill
          priority
          sizes="100vw"
          className="vl-hero-img"
        />
        <div className="vl-wrap">
          <h1>{tc("Earn more from your property, without running it.")}</h1>
        </div>
      </section>

      <div className="vl-wrap">
        <p className="vl-crumb cs-crumb">
          <a href={localizeHref("/")}>{tc("Home")}</a> / {tc("Management inquiry")}
        </p>
        <div className="cs-intro">
          <div>
            <p className="ct-lead">
              {tc("We list, host and clean your home or apartment in Greater Jakarta as a short stay, and pay you every month with a full statement.")}
            </p>
            <a className="vl-link rm-sh" href={SUPERHOST_URL} target="_blank" rel="noopener noreferrer">
              <Sparkles aria-hidden="true" className="h-4 w-4" />
              {tc("Official Airbnb Superhost, view our profile")}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
          <div className="ct-actions" style={{ margin: 0 }}>
            <a href="#owner-form" className="vl-btn vl-btn-dark">
              {tc("Get a free proposal")}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      <section className="ct-sec ct-warm" style={{ paddingBlock: 96 }}>
        <div className="vl-wrap cs-two">
          <div>
            <Reveal>
              <h2 className="ct-h" style={{ marginBottom: 30 }}>
                {tc("Why owners choose Kinghouse.")}
              </h2>
            </Reveal>
            <div className="ct-rows">
              {WHY.map(({ Icon, title, text }) => (
                <Reveal key={title} className="ct-row">
                  <h3>
                    <span className="ct-ic">
                      <Icon aria-hidden="true" />
                    </span>
                    {title}
                  </h3>
                  <p>{text}</p>
                </Reveal>
              ))}
            </div>
          </div>
          <Reveal className="rm-card">
            <h3>{tc("Need a quick estimate?")}</h3>
            <p>{tc("Send photos and the location on WhatsApp and we reply with a yield estimate within 24 hours.")}</p>
            <a
              data-wa-direct
              href={buildWhatsAppUrl("OWNER", ownerWhatsAppMessage({ service: "undecided" }, { t, language }))}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick({ source: "management_inquiry", funnel: "owner", context: "fast_track" })}
              className="vl-btn rm-wa"
            >
              <MessageCircle aria-hidden="true" className="h-4 w-4" />
              {tc("Start on WhatsApp")}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Same form, tags and /thanks flow as /owner-services. */}
      <OwnerLeadForm source="management_inquiry" />
    </main>
  )
}
