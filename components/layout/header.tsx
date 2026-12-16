"use client"

import { trackOwnerCtaClick } from "@/lib/analytics"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { stripLocale } from "@/lib/i18n/site"
import { useState, useEffect, useRef } from "react"
import {
  ChevronDown,
  Globe,
  ArrowRight,
  Menu,
  X,
  Sparkles,
  Check,
  UserRound,
} from "lucide-react"
import {
  useLocalization,
  SUPPORTED_CURRENCIES,
  SUPPORTED_LANGUAGES,
  CurrencyCode,
  LanguageCode,
} from "@/lib/context/localization-context"
import { Select } from "@/components/ui/select"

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

  const [isScrolled, setIsScrolled] = useState(false)
  const [propertiesMenuOpen, setPropertiesMenuOpen] = useState(false)
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false)
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navRef = useRef<HTMLDivElement>(null)
  const currencyRef = useRef<HTMLDivElement>(null)
  const languageRef = useRef<HTMLDivElement>(null)
  const hamburgerRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)

  // Auto-close dropdowns on scroll or path change
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true)
      } else {
        setIsScrolled(false)
      }
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPropertiesMenuOpen(false)
    setCurrencyDropdownOpen(false)
    setLanguageDropdownOpen(false)
    setMobileMenuOpen(false)
  }, [pathname])

  // Open drawer behaves like a modal: focus moves in, Tab cycles drawer + toggle, the page behind stops
  // scrolling, and focus returns to the toggle on close.
  useEffect(() => {
    if (!mobileMenuOpen) return
    const toggle = hamburgerRef.current
    const items = () => [
      ...(toggle ? [toggle] : []),
      ...Array.from(drawerRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, select, textarea") ?? []),
    ]
    items()[1]?.focus()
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
  }, [mobileMenuOpen])

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        currencyRef.current &&
        !currencyRef.current.contains(event.target as Node)
      ) {
        setCurrencyDropdownOpen(false)
      }
      if (
        languageRef.current &&
        !languageRef.current.contains(event.target as Node)
      ) {
        setLanguageDropdownOpen(false)
      }
      if (
        navRef.current &&
        !navRef.current.contains(event.target as Node)
      ) {
        setPropertiesMenuOpen(false)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPropertiesMenuOpen(false)
        setCurrencyDropdownOpen(false)
        setLanguageDropdownOpen(false)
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

  return (
    <header
      ref={navRef}
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled
          ? "border-b border-border-subtle bg-white/95 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
          : "border-b border-[#F0ECE1] bg-white"
      }`}
    >
      <div className="mx-auto flex h-20 xl:h-24 max-w-[1440px] items-center px-6 lg:px-8 2xl:px-14 gap-x-6 2xl:gap-x-10">
        {/* Left: Official Brandmark Logo (Secondary Horizontal - Enlarged for clear legibility) */}
        <Link
          href={localizeHref("/")}
          className="group flex items-center shrink-0 py-1"
          onClick={() => {
            setPropertiesMenuOpen(false)
          }}
          aria-label="Kinghouse Management Home"
        >
          <Image
            src="/brand/logo-secondary-charcoal.svg"
            alt="Kinghouse Management"
            width={240}
            height={64}
            quality={100}
            loading="eager"
            style={{ width: "auto" }}
            className="h-14 xl:h-16 2xl:h-[72px] w-auto object-contain transition-opacity duration-200 group-hover:opacity-85"
          />
        </Link>
<div className="hidden xl:block flex-1" />
        {/* Center: Desktop Navigation Bar (Nakula-inspired — left-aligned after logo, not centered) */}
        <nav className="hidden xl:flex items-center space-x-5 2xl:space-x-8">

          {/* OUR PROPERTIES dropdown toggle */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setPropertiesMenuOpen(!propertiesMenuOpen)
                setCurrencyDropdownOpen(false)
                setLanguageDropdownOpen(false)
              }}
              onMouseEnter={() => setPropertiesMenuOpen(true)}
              aria-expanded={propertiesMenuOpen}
              aria-haspopup="true"
              className={`flex items-center space-x-1 text-xs font-medium uppercase tracking-[0.08em] 2xl:tracking-[0.14em] whitespace-nowrap transition-colors py-2 cursor-pointer ${
                propertiesMenuOpen || pathname.startsWith("/villas") || pathname.startsWith("/locations")
                  ? "text-bronze font-semibold"
                  : "text-brand-charcoal/85 hover:text-[#8C7F5F]"
              }`}
            >
              <span>{t("ourProperties")}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  propertiesMenuOpen ? "rotate-180 text-bronze" : "text-[#666666]"
                }`}
              />
            </button>
          </div>

          <Link
            href={localizeHref("/events")}
            className={`text-xs font-medium uppercase tracking-[0.08em] 2xl:tracking-[0.14em] whitespace-nowrap transition-colors py-2 ${
              pathname === "/events" ? "text-bronze font-semibold" : "text-brand-charcoal/85 hover:text-[#8C7F5F]"
            }`}
          >
            {t("events")}
          </Link>

          {/* OWNER SERVICES */}
          <Link
            href={localizeHref("/owner-services")}
            onClick={() => trackOwnerCtaClick({ location: "header_nav" })}
            className={`text-xs font-medium uppercase tracking-[0.08em] 2xl:tracking-[0.14em] whitespace-nowrap transition-colors py-2 ${
              pathname === "/owner-services" ? "text-bronze font-semibold" : "text-brand-charcoal/85 hover:text-[#8C7F5F]"
            }`}
          >
            {t("navOwnerServices")}
          </Link>

          {/* ENQUIRE underlined (Exact Nakula styling) */}
          <Link
            href={localizeHref("/contact")}
            className="text-xs font-semibold uppercase tracking-[0.08em] 2xl:tracking-[0.14em] whitespace-nowrap text-bronze underline underline-offset-6 decoration-1 hover:text-nakula-khaki-dark transition-colors py-2"
          >
            {t("enquire")}
          </Link>
        </nav>

        {/* Flex spacer — pushes right controls to far right (Nakula layout) */}
        <div className="hidden xl:block flex-1" />

        {/* Right: Currency, Language & Pill Button (Exact Nakula.com layout: $ RP v, Globe EN v, SIGN IN) */}
        <div className="ml-auto xl:ml-0 hidden md:flex items-center space-x-1 2xl:space-x-3 shrink-0">
          {/* Currency Dropdown (matching Nakula '$ RP v' aesthetic) */}
          <div className="relative" ref={currencyRef}>
            <button
              type="button"
              onClick={() => {
                setCurrencyDropdownOpen(!currencyDropdownOpen)
                setLanguageDropdownOpen(false)
                setPropertiesMenuOpen(false)
              }}
              aria-expanded={currencyDropdownOpen}
              aria-haspopup="true"
              className="flex items-center space-x-1.5 text-xs uppercase tracking-[0.14em] font-medium text-brand-charcoal/90 hover:text-nakula-khaki-dark transition-colors py-1.5 px-2 rounded-md hover:bg-[#F5F2EB]/80 cursor-pointer"
            >
              <span className="text-xs font-light text-brand-charcoal">$</span>
              <span className="font-semibold text-xs">{currentCurrencyConfig.short}</span>
              <ChevronDown
                className={`h-3 w-3 text-brand-warm-stone transition-transform duration-200 ${
                  currencyDropdownOpen ? "rotate-180 text-bronze" : ""
                }`}
              />
            </button>

            {currencyDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-lg bg-white py-1.5 shadow-2xl border border-border-subtle ring-1 ring-black/5 z-50">
                <div className="px-3 py-1 text-xs uppercase font-semibold text-bronze tracking-wider border-b border-[#F0ECE1]">
                  Select Currency
                </div>
                <div className="max-h-64 overflow-y-auto py-1">
                  {SUPPORTED_CURRENCIES.map((curr) => (
                    <button
                      key={curr.code}
                      type="button"
                      onClick={() => {
                        setCurrency(curr.code)
                        setCurrencyDropdownOpen(false)
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2 text-left text-xs transition-colors ${
                        currency === curr.code
                          ? "bg-[#FAF8F3] text-bronze font-semibold"
                          : "text-[#444444] hover:bg-[#F7F5F0] hover:text-ink"
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <span className="w-6 font-semibold text-center text-bronze">
                          {curr.symbol}
                        </span>
                        <span>{curr.label}</span>
                      </div>
                      {currency === curr.code && <Check className="h-3.5 w-3.5 text-bronze" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Language Dropdown (matching Nakula 'Globe EN v' aesthetic) */}
          <div className="relative" ref={languageRef}>
            <button
              type="button"
              onClick={() => {
                setLanguageDropdownOpen(!languageDropdownOpen)
                setCurrencyDropdownOpen(false)
                setPropertiesMenuOpen(false)
              }}
              aria-expanded={languageDropdownOpen}
              aria-haspopup="true"
              className="flex items-center space-x-1.5 text-xs uppercase tracking-[0.14em] font-medium text-brand-charcoal/90 hover:text-nakula-khaki-dark transition-colors py-1.5 px-2 rounded-md hover:bg-[#F5F2EB]/80 cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-brand-charcoal/85" />
              <span className="font-semibold text-xs">{currentLanguageConfig.code}</span>
              <ChevronDown
                className={`h-3 w-3 text-brand-warm-stone transition-transform duration-200 ${
                  languageDropdownOpen ? "rotate-180 text-bronze" : ""
                }`}
              />
            </button>

            {languageDropdownOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-lg bg-white py-1.5 shadow-2xl border border-border-subtle ring-1 ring-black/5 z-50">
                <div className="px-3 py-1 text-xs uppercase font-semibold text-bronze tracking-wider border-b border-[#F0ECE1]">
                  Select Language
                </div>
                <div className="max-h-72 overflow-y-auto py-1">
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setLanguage(lang.code)
                        setLanguageDropdownOpen(false)
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2 text-left text-xs transition-colors ${
                        language === lang.code
                          ? "bg-[#FAF8F3] text-bronze font-semibold"
                          : "text-[#444444] hover:bg-[#F7F5F0] hover:text-ink"
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <span className="w-9 font-mono text-xs font-semibold text-bronze">
                          {lang.code}
                        </span>
                        <span>{lang.nativeName}</span>
                      </div>
                      {language === lang.code && <Check className="h-3.5 w-3.5 text-bronze" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* SIGN IN Pill Button (Exact Nakula button aesthetic & placement) */}
          {/* Admin-only sign-in: a compact icon so long translations never crowd the bar */}
          <Link
            href={localizeHref("/login")}
            aria-label={t("signIn")}
            title={t("signIn")}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-charcoal/70 text-brand-charcoal hover:bg-brand-charcoal hover:text-[#FAF7F1] transition-all duration-200"
          >
            <UserRound className="h-4 w-4" />
          </Link>
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="xl:hidden ml-auto md:ml-0 flex h-11 w-11 items-center justify-center text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C7F5F] rounded-md hover:bg-[#F5F2EB]"
          ref={hamburgerRef}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mega Menu Dropdown for "OUR PROPERTIES" (Exact Nakula Khaki Theme) */}
      {propertiesMenuOpen && (
        <div
          // Overlay below the sticky bar: in normal flow it pushed the whole page down 262px on hover.
          className="focus-on-dark absolute inset-x-0 top-full w-full bg-nakula-khaki-dark text-white shadow-2xl border-t border-[#7A6E50] animate-kh-fade"
          onMouseLeave={() => setPropertiesMenuOpen(false)}
        >
          <div className="mx-auto max-w-7xl px-6 py-10 lg:px-12">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
              {/* Column 1: By Property Type */}
              <div className="md:col-span-4 space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EFECE6] border-b border-white/20 pb-2">
                  {t("byPropertyType")}
                </h3>
                <ul className="space-y-3 text-sm">
                  <li>
                    <Link
                      href={localizeHref("/villas?bedrooms=4")}
                      className="group flex items-center justify-between text-white/90 hover:text-white transition-colors"
                      onClick={() => setPropertiesMenuOpen(false)}
                    >
                      <span className="font-light">{t("villasUpTo4")}</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={localizeHref("/villas?bedrooms=5")}
                      className="group flex items-center justify-between text-white/90 hover:text-white transition-colors"
                      onClick={() => setPropertiesMenuOpen(false)}
                    >
                      <span className="font-light">{t("villas5Plus")}</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={localizeHref("/villas")}
                      className="group flex items-center justify-between text-white/90 hover:text-white transition-colors"
                      onClick={() => setPropertiesMenuOpen(false)}
                    >
                      <span className="font-light">{t("resortApartment")}</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={localizeHref("/events")}
                      className="group flex items-center justify-between text-white/90 hover:text-white transition-colors"
                      onClick={() => setPropertiesMenuOpen(false)}
                    >
                      <span className="font-light">{t("eventsAndWeddings")}</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Column 2 & 3: By Location (2 Grid Columns) */}
              <div className="md:col-span-8 space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EFECE6] border-b border-white/20 pb-2">
                  {t("byLocation")}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-3 text-sm">
                  <Link
                    href={localizeHref("/locations/jagakarsa")}
                    className="group flex items-center justify-between text-white/90 hover:text-white transition-colors"
                    onClick={() => setPropertiesMenuOpen(false)}
                  >
                    <span className="font-light">Jagakarsa (Jakarta Selatan)</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
                  </Link>

                  <Link
                    href={localizeHref("/locations/tangerang")}
                    className="group flex items-center justify-between text-white/90 hover:text-white transition-colors"
                    onClick={() => setPropertiesMenuOpen(false)}
                  >
                    <span className="font-light">Tangerang (Banten)</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
                  </Link>

                  <Link
                    href={localizeHref("/locations/palmerah")}
                    className="group flex items-center justify-between text-white/90 hover:text-white transition-colors"
                    onClick={() => setPropertiesMenuOpen(false)}
                  >
                    <span className="font-light">Palmerah (Jakarta Barat)</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
                  </Link>

                  <Link
                    href={localizeHref("/locations/cikarang")}
                    className="group flex items-center justify-between text-white/90 hover:text-white transition-colors"
                    onClick={() => setPropertiesMenuOpen(false)}
                  >
                    <span className="font-light">Cikarang (Bekasi)</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
                  </Link>

                  <Link
                    href={localizeHref("/locations/bandung")}
                    className="group flex items-center justify-between text-white/90 hover:text-white transition-colors"
                    onClick={() => setPropertiesMenuOpen(false)}
                  >
                    <span className="font-light">Bandung (Jawa Barat)</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
                  </Link>

                  <Link
                    href={localizeHref("/villas")}
                    className="group flex items-center justify-between text-brand-gold-light font-medium hover:text-white transition-colors sm:col-span-2 pt-2 border-t border-white/10"
                    onClick={() => setPropertiesMenuOpen(false)}
                  >
                    <span>{t("allLocations")} &rarr;</span>
                    <Sparkles className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div id="mobile-nav" ref={drawerRef} className="xl:hidden fixed inset-x-0 top-20 bottom-0 bg-white z-50 overflow-y-auto px-6 py-8 flex flex-col justify-between border-t border-border-subtle">
          <div className="space-y-6">
            {/* Quick Currency & Language Selectors */}
            <div className="flex items-center justify-between pb-4 border-b border-[#F0ECE1]">
              <div className="flex items-center space-x-2">
                <span className="text-xs text-[#666666]">Currency:</span>
                <Select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  aria-label="Select Currency"
                  className="rounded border border-border-subtle bg-[#FAF8F3] px-2.5 py-1 text-xs font-semibold text-bronze"
                >
                  {SUPPORTED_CURRENCIES.map((curr) => (
                    <option key={curr.code} value={curr.code}>
                      {curr.symbol} - {curr.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-xs text-[#666666]">Lang:</span>
                <Select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  aria-label="Select Language"
                  className="rounded border border-border-subtle bg-[#FAF8F3] px-2.5 py-1 text-xs font-semibold text-bronze"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.code} - {lang.nativeName}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            {/* Mobile Nav Links */}
            <nav className="flex flex-col space-y-3">
              <Link
                href={localizeHref("/villas")}
                className="font-serif text-xl text-ink hover:text-nakula-khaki-dark py-1 border-b border-[#F5F3EF]"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t("ourProperties")}
              </Link>
              <Link
                href={localizeHref("/events")}
                className="font-serif text-xl text-ink hover:text-nakula-khaki-dark py-1 border-b border-[#F5F3EF]"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t("events")}
              </Link>
              <Link
                href={localizeHref("/owner-services")}
                className="font-serif text-xl text-ink hover:text-nakula-khaki-dark py-1 border-b border-[#F5F3EF]"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t("ownerServices")}
              </Link>
              <Link
                href={localizeHref("/contact")}
                className="font-serif text-xl text-bronze py-1 border-b border-[#F5F3EF]"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t("enquire")}
              </Link>
            </nav>

            {/* Mobile CTAs */}
            <div className="pt-4 space-y-2.5">
              <Link
                href={localizeHref("/villas")}
                className="w-full flex items-center justify-center rounded-lg bg-nakula-khaki-dark py-3 text-xs font-semibold uppercase tracking-wider text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t("exploreProperties")}
              </Link>
              <Link
                href={localizeHref("/contact")}
                className="w-full flex items-center justify-center rounded-lg border border-[#8C7F5F] py-3 text-xs font-semibold uppercase tracking-wider text-bronze hover:bg-[#FAF8F3] transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t("enquire")}
              </Link>
            </div>
          </div>

          <div className="pt-6 border-t border-border-subtle text-xs text-mute space-y-1">
            <p className="font-medium text-ink">Kinghouse Hospitality Concierge</p>
            <p>Jakarta Selatan, Indonesia</p>
          </div>
        </div>
      )}
    </header>
  )
}
