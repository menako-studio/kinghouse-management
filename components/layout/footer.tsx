"use client"

import Link from "next/link"
import Image from "next/image"
import { ArrowRight, ArrowUpRight, Clock, Mail, MapPin, MessageCircle } from "lucide-react"
import { useWhatsAppChooser } from "@/components/funnel/whatsapp-chooser"
import { useLocalization } from "@/lib/context/localization-context"
import { MANAGED_AREAS } from "@/lib/constants"
import { trackEmailClick } from "@/lib/analytics"
import { useMounted } from "@/lib/hooks/use-mounted"
import { usePathname } from "next/navigation"
import { stripLocale } from "@/lib/i18n/site"
import "./chrome.css"

const EMAIL = "info@kinghousemanagement.com"
const MAPS_URL =
  "https://maps.google.com/?q=18+Office+Park+Building+Jl.+TB+Simatupang+Kav.+18+Jakarta+Selatan+12520"

const EXTERNAL = {
  airbnb: "https://www.airbnb.com/users/profile/1470743715397835749",
  tiktok: "https://www.tiktok.com/@kinghousemanagement",
  google: "https://share.google/WHLcKlmJf8zZo27gO",
  careers: "https://glints.com/id/en/companies/pt-kreasi-usman-gosse/351bd7d6-fff5-4a77-a91b-f69918d3b2fe",
  cleaning: "https://www.kinghousecleaning.id/",
}

// Pages that already close with their own owner call to action; the footer band would repeat it.
const OWN_OWNER_CTA = ["/", "/about", "/blog", "/owner-services", "/management-inquiry", "/airbnb-cleaning-jakarta"]

interface FooterLink {
  href: string
  label: string
  external?: boolean
}

/**
 * Every destination appears once: services, areas and company pages in three
 * link columns, all contact routes in one column, legal links in the bottom bar.
 */
export function Footer() {
  // Read on the client: a build-time year would mismatch hydration from New Year onwards.
  const currentYear = useMounted() ? new Date().getFullYear() : null
  const { t, localizeHref } = useLocalization()
  const { open: openChooser } = useWhatsAppChooser()
  const pathname = stripLocale(usePathname())
  const showCta = !OWN_OWNER_CTA.includes(pathname) && !pathname.startsWith("/blog/")

  const columns: { title: string; links: FooterLink[] }[] = [
    {
      title: t("ftServices"),
      links: [
        { href: "/villas", label: t("f.footer.villas") },
        { href: "/events", label: t("f.footer.events") },
        { href: "/owner-services", label: t("navOwnerServices") },
        { href: "/airbnb-cleaning-jakarta", label: t("f.footer.cleaning") },
        { href: "/stay", label: t("ftGuestGuide") },
      ],
    },
    {
      title: t("ftAreas"),
      links: MANAGED_AREAS.map((a) => ({ href: `/locations/${a.slug}`, label: a.name })),
    },
    {
      title: t("ftCompany"),
      links: [
        { href: "/about", label: t("ftAbout") },
        { href: "/blog", label: t("khJournal") },
        { href: "/press", label: t("ftPress") },
        { href: "/faq", label: "FAQ" },
        { href: "/contact", label: t("ftContact") },
        { href: EXTERNAL.careers, label: t("ftCareers"), external: true },
        { href: EXTERNAL.cleaning, label: "Kinghouse Cleaning", external: true },
      ],
    },
  ]

  return (
    <footer className="kh-ft focus-on-dark print:hidden">
      <div className="kh-wrap">
        {showCta && (
          <div className="kh-ft-cta">
            <div>
              <h2>{t("khCtaTitle")}</h2>
              <p>{t("khCtaText")}</p>
            </div>
            <div className="kh-ft-cta-b">
              <Link href={localizeHref("/management-inquiry")} className="kh-btn kh-btn-gold">
                {t("khCtaButton")}
                <ArrowRight aria-hidden="true" />
              </Link>
              <button
                type="button"
                className="kh-btn kh-btn-ghost"
                onClick={() => openChooser({ source: "footer", context: "footer" })}
              >
                <MessageCircle aria-hidden="true" />
                {t("waChooserTitle")}
              </button>
            </div>
          </div>
        )}

        <div className="kh-ft-g">
          <div className="kh-ft-brand">
            <Link href={localizeHref("/")} aria-label="Kinghouse Management">
              <Image
                src="/brand/logo-secondary-bone.svg"
                alt="Kinghouse Management"
                width={180}
                height={52}
                style={{ width: "auto" }}
              />
            </Link>
            <p>{t("ftTagline")}</p>
            <div className="kh-ft-socs">
              {[
                { href: EXTERNAL.airbnb, label: "Airbnb Superhost" },
                { href: EXTERNAL.google, label: "Google" },
                { href: EXTERNAL.tiktok, label: "TikTok" },
              ].map((s) => (
                <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer" className="kh-ft-soc">
                  {s.label}
                  <ArrowUpRight aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title} className="kh-ft-c">
              <h2>{col.title}</h2>
              <ul>
                {col.links.map((l) => (
                  <li key={l.href}>
                    {l.external ? (
                      <a href={l.href} target="_blank" rel="noopener noreferrer">
                        {l.label}
                        <ArrowUpRight aria-hidden="true" />
                      </a>
                    ) : (
                      <Link href={localizeHref(l.href)}>{l.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <address className="kh-ft-v">
            <h2>{t("ftContact")}</h2>
            <p>
              <MapPin aria-hidden="true" />
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer">
                18 Office Park, Lt. 21 Unit C, Jl. TB Simatupang Kav. 18, Jakarta Selatan 12520
              </a>
            </p>
            <p>
              <Clock aria-hidden="true" />
              <span>
                {t("ftOffice")}
                <br />
                {t("ftConcierge")}
              </span>
            </p>
            <p>
              <Mail aria-hidden="true" />
              <a href={`mailto:${EMAIL}`} onClick={() => trackEmailClick({ source: "footer", email: EMAIL })}>
                {EMAIL}
              </a>
            </p>
          </address>
        </div>

        <div className="kh-ft-b">
          <p>&copy; {currentYear} Kinghouse Management · PT Kreasi Usman Gosse</p>
          <ul>
            <li>
              <Link href={localizeHref("/terms")}>{t("ftTerms")}</Link>
            </li>
            <li>
              <Link href={localizeHref("/privacy")}>{t("ftPrivacy")}</Link>
            </li>
            <li>
              <Link href="/login">{t("khStaffLogin")}</Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
