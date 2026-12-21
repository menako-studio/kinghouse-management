"use client"

import { trackOwnerCtaClick } from "@/lib/analytics"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { stripLocale } from "@/lib/i18n/site"
import { useState, useEffect, useRef } from "react"
import { ArrowRight, Check, ChevronDown, Globe, LogIn, Menu, MessageCircle, X } from "lucide-react"
import {
  useLocalization,
  SUPPORTED_CURRENCIES,
  SUPPORTED_LANGUAGES,
} from "@/lib/context/localization-context"
import { MANAGED_AREAS } from "@/lib/constants"
import { useWhatsAppChooser } from "@/components/funnel/whatsapp-chooser"
import "./chrome.css"

// One photo per destination, shared with the home page destination tiles.
const AREA_PHOTOS: Record<string, string> = {
  jagakarsa: "/properties/versatile-house/VersatileHouse_Exterior_PoolAndGarden.webp",
  tangerang: "/properties/sky-house/SkyHouse_IKEA_KamarUtama_Wide.jpeg",
  palmerah: "/properties/bright-airy/BrightAiry_Apartment_Kamar_Wide.webp",
  cikarang: "/properties/skyline-luxury/SkylineLuxury_OrangeCounty_PemandanganView.jpeg",
  bandung: "/properties/nature-ciwidey/nature-01-exterior-dusk.webp",
}

// Interface labels arrive in capitals ("OWNER SERVICES"); the redesign sets them in sentence case.
function Sent({ children }: { children: React.ReactNode }) {
  return <span className="kh-sent">{children}</span>
}

export function Header() {
  const pathname = stripLocale(usePathname())
  const {
    currency,
    setCurrency,
    currentCurrencyConfig,
    language,
    setLanguage,
    currentLanguageConfig,
    t,
    localizeHref,
  } = useLocalization()

  const { open: openChooser } = useWhatsAppChooser()
  const [isScrolled, setIsScrolled] = useState(false)
  const [propertiesMenuOpen, setPropertiesMenuOpen] = useState(false)
  const [localeMenuOpen, setLocaleMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [staySubOpen, setStaySubOpen] = useState(false)

  const navRef = useRef<HTMLElement>(null)
  const hamburgerRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)
  const localePanelRef = useRef<HTMLDivElement>(null)
  const localeTriggerRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Close every menu when the page changes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPropertiesMenuOpen(false)
    setLocaleMenuOpen(false)
    setMobileMenuOpen(false)
  }, [pathname])

  // Open drawer behaves like a modal: focus moves in, Tab cycles drawer + toggle (+ language sheet),
  // the page behind stops scrolling, and focus returns to the toggle on close.
  useEffect(() => {
    if (!mobileMenuOpen) return
    const toggle = hamburgerRef.current
    const items = () => [
      ...(toggle ? [toggle] : []),
      ...Array.from(drawerRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, select, textarea") ?? []),
      ...(localeMenuOpen
        ? Array.from(localePanelRef.current?.querySelectorAll<HTMLElement>("button:not([disabled])") ?? [])
        : []),
    ]
    if (!localeMenuOpen) items()[1]?.focus()
    document.body.style.overflow = "hidden"
    const trapTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return
      const list = items()
      const first = list[0]
      const last = list[list.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("keydown", trapTab)
    return () => {
      document.removeEventListener("keydown", trapTab)
      document.body.style.overflow = ""
      toggle?.focus()
    }
  }, [mobileMenuOpen, localeMenuOpen])

  // Language panel: focus the selected option on open, hand focus back to the trigger on close.
  useEffect(() => {
    if (!localeMenuOpen) return
    localePanelRef.current?.querySelector<HTMLElement>('button[aria-pressed="true"]')?.focus()
    const trigger = localeTriggerRef.current
    return () => {
      if (trigger && trigger.isConnected) trigger.focus()
    }
  }, [localeMenuOpen])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setPropertiesMenuOpen(false)
        setLocaleMenuOpen(false)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPropertiesMenuOpen(false)
        setLocaleMenuOpen(false)
        setMobileMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [])

  const closeAll = () => {
    setPropertiesMenuOpen(false)
    setLocaleMenuOpen(false)
    setMobileMenuOpen(false)
  }
  const openLocale = (event: React.MouseEvent<HTMLElement>) => {
    localeTriggerRef.current = event.currentTarget
    setPropertiesMenuOpen(false)
    setLocaleMenuOpen((open) => !open)
  }

  const stayLinks = [
    { href: "/villas?bedrooms=4", title: t("villasUpTo4"), text: t("khDescSmall") },
    { href: "/villas?bedrooms=5", title: t("villas5Plus"), text: t("khDescLarge") },
    { href: "/villas", title: t("resortApartment"), text: t("khDescApt") },
    { href: "/events", title: t("eventsAndWeddings"), text: t("khDescEvents") },
  ]
  const stayActive = pathname.startsWith("/villas") || pathname.startsWith("/locations")
  const languageLabel = t("khLanguage")
  const currencyLabel = t("khCurrency")

  const localeOptions = (
    <>
      <div>
        <p className="kh-cap">{languageLabel}</p>
        <div className="kh-ops">
          {SUPPORTED_LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              className="kh-op"
              aria-pressed={language === lang.code}
              onClick={() => setLanguage(lang.code)}
            >
              <span>{lang.nativeName}</span>
              <Check aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="kh-cap">{currencyLabel}</p>
        <div className="kh-ops">
          {SUPPORTED_CURRENCIES.map((curr) => (
            <button
              key={curr.code}
              type="button"
              className="kh-op"
              aria-pressed={currency === curr.code}
              onClick={() => setCurrency(curr.code)}
            >
              <span>
                <b>{curr.symbol}</b> {curr.code}
              </span>
              <Check aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </>
  )

  return (
    <header
      ref={navRef}
      className="kh-hd"
      data-scrolled={isScrolled}
    >
      <div className="kh-wrap kh-hd-in">
        <Link
          href={localizeHref("/")}
          className="kh-hd-logo"
          onClick={closeAll}
          aria-label="Kinghouse Management Home"
        >
          <Image
            src="/brand/logo-secondary-charcoal.svg"
            alt="Kinghouse Management"
            width={240}
            height={70}
            loading="eager"
            style={{ width: "auto" }}
          />
        </Link>

        <nav className="kh-hd-nav" aria-label="Main">
          <button
            type="button"
            className="kh-hd-trig"
            data-active={stayActive}
            onClick={() => {
              setPropertiesMenuOpen((open) => !open)
              setLocaleMenuOpen(false)
            }}
            aria-expanded={propertiesMenuOpen}
            aria-controls="stay-menu"
          >
            <Sent>{t("khStay")}</Sent>
            <ChevronDown aria-hidden="true" />
          </button>
          <Link
            href={localizeHref("/events")}
            aria-current={pathname.startsWith("/events") ? "page" : undefined}
            onClick={closeAll}
          >
            <Sent>{t("events")}</Sent>
          </Link>
          <Link
            href={localizeHref("/owner-services")}
            aria-current={pathname === "/owner-services" ? "page" : undefined}
            onClick={() => {
              closeAll()
              trackOwnerCtaClick({ location: "header_nav" })
            }}
          >
            <Sent>{t("navOwnerServices")}</Sent>
          </Link>
          <Link
            href={localizeHref("/blog")}
            aria-current={pathname.startsWith("/blog") ? "page" : undefined}
            onClick={closeAll}
          >
            <Sent>{t("khJournal")}</Sent>
          </Link>
        </nav>

        <div className="kh-hd-r">
          <button
            type="button"
            className="kh-pill"
            onClick={openLocale}
            aria-expanded={localeMenuOpen}
            aria-controls="locale-panel"
            aria-haspopup="dialog"
          >
            <Globe aria-hidden="true" />
            <span className="sr-only">{t("khLocale")}: </span>
            <span>
              {currentLanguageConfig.code} · {currentCurrencyConfig.short}
            </span>
            <ChevronDown aria-hidden="true" />
          </button>
          <Link href="/login" className="kh-hd-login" aria-label={t("khStaffLogin")} title={t("khStaffLogin")} onClick={closeAll}>
            <LogIn aria-hidden="true" />
            <span>{t("khStaffLogin")}</span>
          </Link>
          <Link href={localizeHref("/contact")} className="kh-btn kh-btn-dark kh-hd-cta" onClick={closeAll}>
            <Sent>{t("enquire")}</Sent>
          </Link>
          <button
            ref={hamburgerRef}
            type="button"
            className="kh-burger"
            onClick={() => {
              setMobileMenuOpen((open) => !open)
              setPropertiesMenuOpen(false)
              setLocaleMenuOpen(false)
            }}
            aria-label={mobileMenuOpen ? t("khCloseMenu") : t("khOpenMenu")}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
          >
            {mobileMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Stay menu (desktop) */}
      <div id="stay-menu" className="kh-mega" data-open={propertiesMenuOpen} role="region" aria-label={t("khStay")}>
        <div className="kh-wrap kh-mg">
          <div>
            <p className="kh-cap">{t("khWhereToStay")}</p>
            {stayLinks.map((item) => (
              <Link key={item.href} href={localizeHref(item.href)} className="kh-mg-i" onClick={closeAll}>
                <span>
                  <strong>{item.title}</strong>
                  <em>{item.text}</em>
                </span>
                <ArrowRight aria-hidden="true" />
              </Link>
            ))}
          </div>
          <div>
            <p className="kh-cap">{t("khDestinations")}</p>
            <div className="kh-mg-ds">
              {MANAGED_AREAS.map((area) => (
                <Link key={area.slug} href={localizeHref(`/locations/${area.slug}`)} className="kh-mg-d" onClick={closeAll}>
                  <figure>
                    <Image
                      src={AREA_PHOTOS[area.slug]}
                      alt=""
                      fill
                      sizes="200px"
                      loading="lazy"
                    />
                  </figure>
                  <strong>{area.name}</strong>
                  <span>{area.region}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Language and currency: popover on desktop, bottom sheet on phones */}
      <div className="kh-bd" data-open={localeMenuOpen} onClick={() => setLocaleMenuOpen(false)} />
      <div
        id="locale-panel"
        ref={localePanelRef}
        className="kh-pop"
        data-open={localeMenuOpen}
        role="dialog"
        aria-label={t("khLocale")}
      >
        <div className="kh-sh-h">
          <h2>{t("khLocale")}</h2>
          <button type="button" className="kh-sh-x" aria-label={t("khClose")} onClick={() => setLocaleMenuOpen(false)}>
            <X aria-hidden="true" />
          </button>
        </div>
        <div className="kh-wrap">
          <div className="kh-pop-in">{localeOptions}</div>
        </div>
        <div className="kh-sh-f">
          <button type="button" className="kh-btn kh-btn-dark" onClick={() => setLocaleMenuOpen(false)}>
            {t("khDone")}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div id="mobile-nav" ref={drawerRef} className="kh-drawer">
          <nav aria-label="Main">
            <div className="kh-dr-acc" data-open={staySubOpen}>
              <button
                type="button"
                className="kh-dr-row"
                aria-expanded={staySubOpen}
                onClick={() => setStaySubOpen((open) => !open)}
              >
                <Sent>{t("khStay")}</Sent>
                <ChevronDown aria-hidden="true" />
              </button>
              <div className="kh-dr-sub">
                <div className="kh-dr-sub-in">
                  {stayLinks.map((item) => (
                    <Link key={item.href} href={localizeHref(item.href)} onClick={closeAll} tabIndex={staySubOpen ? 0 : -1}>
                      {item.title}
                    </Link>
                  ))}
                  <p className="kh-cap">{t("khDestinations")}</p>
                  <div className="kh-dr-chips">
                    {MANAGED_AREAS.map((area) => (
                      <Link
                        key={area.slug}
                        href={localizeHref(`/locations/${area.slug}`)}
                        onClick={closeAll}
                        tabIndex={staySubOpen ? 0 : -1}
                      >
                        {area.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <Link
              href={localizeHref("/events")}
              className="kh-dr-row"
              aria-current={pathname.startsWith("/events") ? "page" : undefined}
              onClick={closeAll}
            >
              <Sent>{t("events")}</Sent>
            </Link>
            <Link
              href={localizeHref("/owner-services")}
              className="kh-dr-row"
              aria-current={pathname === "/owner-services" ? "page" : undefined}
              onClick={() => {
                closeAll()
                trackOwnerCtaClick({ location: "header_nav" })
              }}
            >
              <Sent>{t("navOwnerServices")}</Sent>
            </Link>
            <Link
              href={localizeHref("/blog")}
              className="kh-dr-row"
              aria-current={pathname.startsWith("/blog") ? "page" : undefined}
              onClick={closeAll}
            >
              <Sent>{t("khJournal")}</Sent>
            </Link>
          </nav>
          <div className="kh-dr-foot">
            <button
              type="button"
              className="kh-dr-loc"
              onClick={openLocale}
              aria-expanded={localeMenuOpen}
              aria-controls="locale-panel"
              aria-haspopup="dialog"
            >
              <Globe aria-hidden="true" />
              <span>
                {currentLanguageConfig.nativeName} · {currentCurrencyConfig.symbol} {currentCurrencyConfig.code}
              </span>
              <ChevronDown aria-hidden="true" />
            </button>
            <Link href={localizeHref("/contact")} className="kh-btn kh-btn-dark" onClick={closeAll}>
              <Sent>{t("enquire")}</Sent>
            </Link>
            <button
              type="button"
              className="kh-btn kh-btn-line"
              onClick={() => {
                closeAll()
                openChooser({ source: "header", context: "mobile_menu" })
              }}
            >
              <MessageCircle aria-hidden="true" />
              {t("waChooserTitle")}
            </button>
            <Link href="/login" className="kh-dr-login" onClick={closeAll}>
              <LogIn aria-hidden="true" />
              {t("khStaffLogin")}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
