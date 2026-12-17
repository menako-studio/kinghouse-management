"use client"

import { useState, useMemo, useEffect } from "react"
import Image from "next/image"
import Link from "@/components/ui/localized-link"
import {
  Search,
  ArrowUpRight,
  Star,
  Users,
  Bed,
  Bath,
  Maximize2,
  Sparkles,
  SlidersHorizontal,
  ChevronRight,
  Plus,
  Minus,
} from "lucide-react"
import { MANAGED_AREAS } from "@/lib/constants"
import { CURATED_VILLAS } from "@/lib/data"
import { Villa } from "@/lib/types"
import { useLocalization } from "@/lib/context/localization-context"
import { BookingChannelModal } from "@/components/villas/booking-channel-modal"
import { trackSearchFilter } from "@/lib/analytics"
import { Select } from "@/components/ui/select"
import { DatePicker, todayIso } from "@/components/ui/date-picker"
import { parseVillaSearch } from "@/lib/villas/search"
import { addDays } from "@/lib/funnel/availability"

const GUEST_OPTIONS = [2, 4, 6, 10, 20]

type SortOption = "recommended" | "price-asc" | "price-desc" | "rating"

// Nakula Editorial Card matching properties.png
function NakulaVillaCard({ villa }: { villa: Villa }) {
  const { formatPrice, t, tc } = useLocalization()
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Specs & pills computation
  const isEventCapable = villa.id === "villa-1" || villa.capacity.bedrooms >= 4
  // Floor/land area is only known for the Jabodetabek properties; the Bandung villas show none.
  const areaSqm: number | null =
    villa.id === "villa-1" ? 500 : villa.id === "villa-4" ? 65 : villa.id === "villa-3" ? 48 : villa.id === "villa-2" ? 38 : null

  const pillTags = useMemo(() => {
    const tags = []
    if (villa.id === "villa-1") {
      tags.push("Private Pool", "Suitable for Event", "Chef Available*", "Daily Cleaning", "Large Garden")
    } else if (villa.id === "villa-2") {
      tags.push("IKEA 5min", "High-Speed WiFi", "Work Desk", "Daily Cleaning")
    } else if (villa.id === "villa-3") {
      tags.push("Central Jakarta", "Modern Kitchen", "City Skyline", "Self Check-in")
    } else if (villa.id === "villa-4") {
      tags.push("Executive Suite", "Gym & Pool Access", "Japanese Mall 2min", "Smart Lock")
    } else if (villa.id === "villa-5") {
      tags.push("Pool", "Breakfast for 7", "2 Gazebos", "Free BBQ Gear")
    } else if (villa.id === "villa-6") {
      tags.push("Karaoke", "Billiards", "Shared Pool", "15+ Guests")
    } else if (villa.id === "villa-7") {
      tags.push("Pool View", "Billiards", "12+ Guests", "Water Heater")
    }
    return tags
  }, [villa.id])

  return (
    <>
      <article className="group flex flex-col space-y-4">
        {/* Landscape Image with Bottom Overlays */}
        <Link
          href={`/locations/${villa.areaSlug}/villas/${villa.slug}`}
          className="relative aspect-[16/10] sm:aspect-[16/10.5] w-full overflow-hidden rounded-2xl bg-[#F3EFE6] border border-border-subtle block"
        >
          <Image
            src={villa.heroImage}
            alt={villa.name}
            fill
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 50vw"
          />

          {/* Dark gradient base for text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

          {/* Bottom Left: Start From IDR Price Overlay */}
          <div className="absolute bottom-3.5 left-4 text-white">
            {villa.priceOnRequest ? (
              <span className="font-semibold text-base sm:text-lg tracking-tight text-white">
                {tc("Contact for price")}
              </span>
            ) : (
              <>
                <span className="text-xs uppercase font-medium tracking-wider text-white/80 block">
                  {t("startFrom")}
                </span>
                <div className="flex items-baseline space-x-1.5">
                  <span className="font-semibold text-base sm:text-lg tracking-tight text-white">
                    {formatPrice(villa.price.idr)}
                  </span>
                  <span className="text-xs text-white/80 font-light"> {t("perNight")}</span>
                </div>
              </>
            )}
          </div>

          {/* Bottom Right: Circular Arrow Action Button */}
          <div className="absolute bottom-3.5 right-4 h-9 w-9 rounded-full bg-white/20 hover:bg-white/35 backdrop-blur-md border border-white/30 flex items-center justify-center text-white transition-transform group-hover:scale-110 shadow-sm">
            <ArrowUpRight className="h-4 w-4" />
          </div>
        </Link>

        {/* Card Body Information */}
        <div className="space-y-2.5">
          {/* Location & Reviews Row */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-mute">
            <span className="font-medium text-ink">{tc(villa.location)}</span>
            <span>&bull;</span>
            {villa.rating > 0 ? (
              <div className="flex items-center space-x-1">
                <Star className="h-3.5 w-3.5 fill-brand-gold text-brand-gold" />
                <span className="font-semibold text-ink">{villa.rating.toFixed(1)}</span>
                <span className="text-mute">({tc("{count} Reviews", { count: villa.reviewsCount })})</span>
              </div>
            ) : (
              <span className="font-medium text-nakula-khaki-dark">{tc("New Listing")}</span>
            )}
          </div>

          {/* Villa Name */}
          <Link href={`/locations/${villa.areaSlug}/villas/${villa.slug}`}>
            <h2 className="font-serif text-xl sm:text-2xl text-ink font-normal leading-snug group-hover:text-bronze transition-colors line-clamp-1 py-2.5 -my-2.5">
              {villa.name}
            </h2>
          </Link>

          {/* Specs Row */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-mute pt-0.5">
            <span className="flex items-center space-x-1.5">
              <Users className="h-3.5 w-3.5 text-nakula-khaki-dark" />
              <span>{villa.capacity.guests} {tc("Guests")}</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <Bed className="h-3.5 w-3.5 text-nakula-khaki-dark" />
              <span>{villa.capacity.bedrooms} {tc(villa.capacity.bedrooms > 1 ? "Bedrooms" : "Bedroom")}</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <Bath className="h-3.5 w-3.5 text-nakula-khaki-dark" />
              <span>{villa.capacity.bathrooms} {tc(villa.capacity.bathrooms > 1 ? "Bathrooms" : "Bathroom")}</span>
            </span>
            {areaSqm !== null && (
              <span className="flex items-center space-x-1.5">
                <Maximize2 className="h-3.5 w-3.5 text-nakula-khaki-dark" />
                <span>{areaSqm} m²</span>
              </span>
            )}
          </div>

          {/* Suitable for Event Flag */}
          {isEventCapable && (
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-bronze">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{tc("Suitable for Event")}</span>
            </div>
          )}

          {/* Feature Tags / Pills */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {pillTags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-full text-xs font-medium bg-canvas text-mute border border-border-subtle"
              >
                {tc(tag)}
              </span>
            ))}
          </div>

          {/* Direct Booking Modal Quick Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="text-xs text-bronze hover:text-ink font-semibold flex min-h-11 items-center space-x-1 cursor-pointer transition-colors"
            >
              <span>{tc("Choose where to book")}</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </article>

      <BookingChannelModal
        villa={villa}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  )
}

function VillasCatalogContent() {
  const { formatPrice, t, tc } = useLocalization()
  const nightlyRates = CURATED_VILLAS.filter((v) => !v.priceOnRequest && v.price.idr > 0).map((v) => v.price.idr)
  const lowestRate = Math.min(...nightlyRates)
  const highestRate = Math.max(...nightlyRates)

  // Filter State
  const [propertyTypes, setPropertyTypes] = useState<string[]>([])
  const [selectedArea, setSelectedArea] = useState<string>("all")
  const [selectedRooms, setSelectedRooms] = useState<string>("all")
  const [availabilityDate, setAvailabilityDate] = useState<string>("")
  const [searchQuery, setSearchQuery] = useState<string>("")
  const [gridSearchQuery, setGridSearchQuery] = useState<string>("")
  const [sortBy, setSortBy] = useState<SortOption>("recommended")
  const [showMobileFilters, setShowMobileFilters] = useState<boolean>(false)

  const [minGuests, setMinGuests] = useState(0)
  // Check-out from the home search; when only a date is picked here, one night is checked.
  const [availabilityCheckOut, setAvailabilityCheckOut] = useState("")
  // Slugs booked on the chosen dates (null = no date or still checking).
  const [bookedSlugs, setBookedSlugs] = useState<Set<string> | null>(null)

  // Read the search after hydration so the catalog stays statically rendered (crawlable)
  useEffect(() => {
    const search = parseVillaSearch(window.location.search)
    /* eslint-disable react-hooks/set-state-in-effect -- one-time sync from the URL */
    if (search.area) setSelectedArea(search.area)
    if (search.guests) setMinGuests(search.guests)
    if (search.checkIn) setAvailabilityDate(search.checkIn)
    if (search.checkOut) setAvailabilityCheckOut(search.checkOut)
    if (search.propertyTypes.length) setPropertyTypes(search.propertyTypes)
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  // Hide villas booked on the chosen dates, using the same live calendar check as the villa page.
  useEffect(() => {
    if (!availabilityDate) return
    const checkOut = availabilityCheckOut > availabilityDate ? availabilityCheckOut : addDays(availabilityDate, 1)
    let cancelled = false
    Promise.all(
      CURATED_VILLAS.map(async (villa) => {
        const params = new URLSearchParams({ villa: villa.slug, checkIn: availabilityDate, checkOut })
        try {
          const res = await fetch(`/api/availability?${params}`)
          const data = (await res.json()) as { available?: boolean }
          return res.ok && data.available === false ? villa.slug : null
        } catch {
          return null // Unknown stays listed; the villa page confirms the dates.
        }
      })
    ).then((slugs) => {
      if (!cancelled) setBookedSlugs(new Set(slugs.filter((s): s is string => s !== null)))
    })
    return () => {
      cancelled = true
      setBookedSlugs(null)
    }
  }, [availabilityDate, availabilityCheckOut])

  // Accordion state for FAQ
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  // Property Type Checkbox Toggle
  const togglePropertyType = (type: string) => {
    trackSearchFilter({
      filterType: "property_type",
      filterValue: type,
    })
    setPropertyTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    )
  }

  // Clear / Reset All Filters
  const handleClear = () => {
    trackSearchFilter({
      filterType: "clear_all",
      filterValue: "reset",
    })
    setPropertyTypes([])
    setSelectedArea("all")
    setSelectedRooms("all")
    setAvailabilityDate("")
    setAvailabilityCheckOut("")
    setMinGuests(0)
    setSearchQuery("")
    setGridSearchQuery("")
    setSortBy("recommended")
  }

  // Check if any filter is active
  const isFilterActive = useMemo(() => {
    return (
      propertyTypes.length > 0 ||
      selectedArea !== "all" ||
      selectedRooms !== "all" ||
      availabilityDate !== "" ||
      minGuests > 0 ||
      searchQuery.trim() !== "" ||
      gridSearchQuery.trim() !== ""
    )
  }, [propertyTypes, selectedArea, selectedRooms, availabilityDate, minGuests, searchQuery, gridSearchQuery])

  // Filtered Villas
  const filteredVillas = useMemo(() => {
    return CURATED_VILLAS.filter((villa) => {
      // Sidebar Search & Grid Search
      const query = (searchQuery || gridSearchQuery).trim().toLowerCase()
      if (query) {
        const matchName = villa.name.toLowerCase().includes(query)
        const matchLocation = villa.location.toLowerCase().includes(query)
        const matchArea = villa.area.toLowerCase().includes(query)
        if (!matchName && !matchLocation && !matchArea) return false
      }

      // Area Filter
      if (selectedArea !== "all" && villa.areaSlug !== selectedArea) return false

      if (minGuests && villa.capacity.guests < minGuests) return false
      if (bookedSlugs?.has(villa.slug)) return false

      // Rooms Filter
      if (selectedRooms === "1" && villa.capacity.bedrooms !== 1) return false
      if (selectedRooms === "2-4" && (villa.capacity.bedrooms < 2 || villa.capacity.bedrooms > 4)) return false
      if (selectedRooms === "5+" && villa.capacity.bedrooms < 5) return false

      // Property Type Checkboxes
      if (propertyTypes.length > 0) {
        let matchAnyType = false
        if (propertyTypes.includes("events") && (villa.id === "villa-1" || villa.capacity.bedrooms >= 4)) {
          matchAnyType = true
        }
        if (propertyTypes.includes("up-to-4") && villa.capacity.bedrooms <= 4) {
          matchAnyType = true
        }
        if (propertyTypes.includes("5-plus") && villa.capacity.bedrooms >= 5) {
          matchAnyType = true
        }
        if (propertyTypes.includes("apartment") && villa.propertyType === "entire-apartment") {
          matchAnyType = true
        }
        if (!matchAnyType) return false
      }

      return true
    }).sort((a, b) => {
      // Villas without a published rate sort last in both directions.
      const rate = (v: Villa, missing: number) => (v.priceOnRequest ? missing : v.price.idr)
      if (sortBy === "price-asc") return rate(a, Infinity) - rate(b, Infinity) || 0
      if (sortBy === "price-desc") return rate(b, -Infinity) - rate(a, -Infinity) || 0
      if (sortBy === "rating") return b.rating - a.rating
      return 0
    })
  }, [searchQuery, gridSearchQuery, selectedArea, selectedRooms, minGuests, bookedSlugs, propertyTypes, sortBy])

  const faqs = [
    {
      q: "Why choose a private villa in Jabodetabek or Bandung for group or family stays?",
      a: "Our private villas like Versatile House in Jagakarsa offer 500m² of private garden, swimming pool, and bespoke luxury amenities for multi-generational families, while the Ciwidey villas near Bandung add cool highland air, shared pools, billiards and karaoke for group getaways.",
    },
    {
      q: "What facilities are included in Kinghouse standalone residences?",
      a: "Every Kinghouse residence includes high-speed Wi-Fi, fully equipped kitchenettes, air conditioning in all rooms, daily housekeeping, premium linens, parking spaces, and dedicated guest concierge support.",
    },
    {
      q: "Are the villas suitable for private events and celebrations?",
      a: "Yes! Versatile House Jagakarsa is fully equipped for garden weddings, corporate offsites, and birthdays with up to 50 guests, zero vendor corkage fees, and flexible room configuration options.",
    },
    {
      q: "How do Kinghouse private residences compare to hotel accommodations?",
      a: "Kinghouse offers expansive square footage, dedicated living and dining areas, total privacy, and multi-bedroom setups that provide far better value and communal warmth for families compared to booking multiple hotel rooms.",
    },
    {
      q: "What should you consider before booking a standalone villa?",
      a: "Check your required guest headcount, parking accessibility, and whether you require event hosting permissions. Our WhatsApp concierge is available 24/7 to assist with date verification and personalized requests.",
    },
  ]

  return (
    <main className="min-h-screen bg-[#FFFFFF] text-ink">
      {/* 1. Hero Banner Matching properties.png */}
      <section className="relative h-[48vh] sm:h-[58vh] flex items-center justify-center text-center overflow-hidden">
        <Image
          src="/properties/versatile-house/new/VersatileHouse_01_Pool_Hero.jpg"
          alt={tc("Private villas and short-stay apartments in Jakarta and Bandung")}
          fill
          sizes="100vw"
          className="object-cover"
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/35" />

        <div className="relative z-10 max-w-4xl mx-auto px-6 space-y-3">
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl text-white font-normal uppercase tracking-wide leading-tight">
            {tc("PRIVATE VILLAS")}
            <br />
            {tc("& SHORT-STAY APARTMENTS")}
            <br />
            <span className="text-brand-gold-light tracking-widest text-2xl sm:text-4xl">KINGHOUSE</span>
          </h1>
        </div>
      </section>

      {/* 2. Breadcrumbs & Subtitle Introduction */}
      <section className="border-b border-border-subtle bg-canvas py-6 text-center">
        <div className="mx-auto max-w-7xl px-6 lg:px-12 space-y-2.5">
          <nav className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs uppercase tracking-widest text-mute">
            <Link href="/" className="inline-flex min-h-11 items-center hover:text-ink transition-colors">
              {tc("HOME")}
            </Link>
            <span>/</span>
            <Link href="/villas" className="inline-flex min-h-11 items-center text-bronze font-semibold">
              {tc("PROPERTIES")}
            </Link>
          </nav>
          <p className="text-xs sm:text-sm text-mute max-w-3xl mx-auto font-light leading-relaxed">
            {tc("From a one-bedroom city stay to a 15-guest highland villa with a pool, across Jabodetabek and Bandung. Filter by area, dates and group size, then confirm on WhatsApp.")}
          </p>
        </div>
      </section>

      {/* 3. Main Catalog Section with LEFT SIDEBAR FILTER & 2-COLUMN GRID */}
      <section className="mx-auto max-w-7xl px-6 lg:px-12 py-12">
        {/* Mobile Filter Trigger Button */}
        <div className="lg:hidden mb-6">
          <button
            type="button"
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            aria-expanded={showMobileFilters}
            aria-controls="villa-filters"
            className="w-full py-3 px-4 rounded-xl border border-border-subtle bg-canvas flex items-center justify-between text-xs font-semibold text-ink shadow-xs cursor-pointer"
          >
            <div className="flex items-center space-x-2">
              <SlidersHorizontal className="h-4 w-4 text-bronze" />
              <span>{tc(showMobileFilters ? "Hide Filter Options" : "Show Filter Options")}</span>
            </div>
            {isFilterActive && (
              <span className="bg-nakula-khaki-dark text-white px-2 py-0.5 rounded-full text-xs">
                {tc("Active Filters")}
              </span>
            )}
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-10 lg:gap-12 items-start">
          {/* ================= LEFT SIDEBAR FILTER ================= */}
          <aside
            id="villa-filters"
            aria-label={tc("Show Filter Options")}
            className={`w-full lg:w-72 shrink-0 space-y-6 lg:sticky lg:top-24 bg-white ${
              showMobileFilters ? "block" : "hidden lg:block"
            }`}
          >
            {/* Sidebar Title */}
            <div className="pb-3 border-b border-ink">
              <h2 className="text-sm font-bold uppercase tracking-widest text-ink">
                {t("filtersHeader")}
              </h2>
            </div>

            {/* 1. Property Type Checkboxes */}
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-mute block">
                {t("propertyTypeHeader")}
              </span>
              <div className="space-y-2.5">
                {[
                  { id: "events", label: t("villaForEvents") },
                  { id: "up-to-4", label: t("villaUpTo4Label") },
                  { id: "5-plus", label: t("villa5PlusLabel") },
                  { id: "apartment", label: t("entireApartmentLabel") },
                ].map((item) => {
                  const checked = propertyTypes.includes(item.id)
                  return (
                    <label
                      key={item.id}
                      className="flex items-center space-x-2.5 text-xs text-ink hover:text-nakula-khaki-dark cursor-pointer select-none transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePropertyType(item.id)}
                        className="h-4 w-4 rounded border-[#D5CFC3] text-bronze focus:ring-0 focus:ring-offset-0 accent-[#8C7F5F]"
                      />
                      <span>{item.label}</span>
                    </label>
                  )
                })}
              </div>
            </div>

            {/* 2. Availability Date Selector */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-mute block">
                {t("availabilityHeader")}
              </span>
              <div className="relative">
                <DatePicker
                  value={availabilityDate}
                  min={todayIso()}
                  onChange={(e) => {
                    setAvailabilityDate(e.target.value)
                    setAvailabilityCheckOut("")
                  }}
                  className="w-full px-3 py-2 text-xs border border-border-subtle rounded-md bg-canvas text-ink focus:outline-none focus:border-[#8C7F5F]"
                />
              </div>
              {availabilityDate && (
                <p role="status" className="text-xs text-brand-warm-stone">
                  {bookedSlugs ? tc("Showing only villas free on this date.") : tc("Checking live availability…")}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-mute block">{tc("Guests")}</span>
              <Select
                aria-label={tc("Guests")}
                value={String(minGuests)}
                onChange={(e) => setMinGuests(Number(e.target.value))}
                className="w-full appearance-none px-3 py-2 pr-8 text-xs border border-border-subtle rounded-md bg-canvas text-ink focus:outline-none focus:border-[#8C7F5F] cursor-pointer"
              >
                <option value="0">{tc("Any number of guests")}</option>
                {[...new Set([...GUEST_OPTIONS, minGuests].filter(Boolean))]
                  .sort((a, b) => a - b)
                  .map((n) => (
                    <option key={n} value={n}>
                      {n}+
                    </option>
                  ))}
              </Select>
            </div>

            {/* 3. Destination Dropdown */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-mute block">
                {t("destinationHeader")}
              </span>
              <div className="relative">
                <Select
                  aria-label={t("destinationHeader")}
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className="w-full appearance-none px-3 py-2 pr-8 text-xs border border-border-subtle rounded-md bg-canvas text-ink focus:outline-none focus:border-[#8C7F5F] cursor-pointer"
                >
                  <option value="all">{t("allDestinations")}</option>
                  {MANAGED_AREAS.map((area) => (
                    <option key={area.slug} value={area.slug}>
                      {area.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            {/* 4. No of Rooms Dropdown */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-mute block">
                {t("bedrooms")}
              </span>
              <div className="relative">
                <Select
                  aria-label={t("bedrooms")}
                  value={selectedRooms}
                  onChange={(e) => setSelectedRooms(e.target.value)}
                  className="w-full appearance-none px-3 py-2 pr-8 text-xs border border-border-subtle rounded-md bg-canvas text-ink focus:outline-none focus:border-[#8C7F5F] cursor-pointer"
                >
                  <option value="all">{tc("Any number of bedrooms")}</option>
                  <option value="1">{tc("1 Bedroom")}</option>
                  <option value="2-4">{tc("2 - 4 Bedrooms")}</option>
                  <option value="5+">{tc("5+ Bedrooms")}</option>
                </Select>
              </div>
            </div>

            {/* Divider */}
            <div className="flex items-center my-4">
              <div className="flex-1 border-t border-border-subtle" />
              <span className="px-3 text-xs font-bold uppercase tracking-wider text-mute">
                OR
              </span>
              <div className="flex-1 border-t border-border-subtle" />
            </div>

            {/* 5. Have a Villa in Mind Search */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-mute block">
                {t("haveVillaInMind")}
              </span>
              <div className="relative">
                <input
                  type="text"
                  aria-label={t("searchByNameOrArea")}
                  placeholder={t("searchByNameOrArea")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-3 pr-8 py-2 text-xs border border-border-subtle rounded-md bg-canvas text-ink placeholder-[#7A6F55] focus:outline-none focus:border-[#8C7F5F]"
                />
                <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-mute" />
              </div>
            </div>

            {/* Action Buttons: APPLY & CLEAR */}
            <div className="pt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowMobileFilters(false)}
                className="w-full py-2.5 px-3 bg-nakula-khaki-dark hover:bg-[#665B41] text-white text-xs font-semibold uppercase tracking-widest rounded-md transition-colors text-center cursor-pointer shadow-xs"
              >
                {t("applyButton")}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="w-full py-2.5 px-3 bg-white hover:bg-canvas border border-[#D5CFC3] text-ink text-xs font-semibold uppercase tracking-widest rounded-md transition-colors text-center cursor-pointer"
              >
                {t("clearButton")}
              </button>
            </div>
          </aside>

          {/* ================= RIGHT CONTENT AREA ================= */}
          <div className="flex-1 min-w-0 space-y-8">
            {/* Top Bar above grid matching properties.png */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-subtle">
              <h2 className="font-serif text-2xl sm:text-3xl text-ink uppercase tracking-wide">
                {t("findStayHeader")}
              </h2>

              <div className="flex flex-wrap items-center gap-3 text-xs">
                {/* Search Property Name input */}
                <div className="relative">
                  <input
                    type="text"
                    aria-label={t("propertyNamePlaceholder")}
                    placeholder={t("propertyNamePlaceholder")}
                    value={gridSearchQuery}
                    onChange={(e) => setGridSearchQuery(e.target.value)}
                    className="min-h-11 w-36 sm:w-44 pl-3 pr-7 py-1.5 text-xs font-medium uppercase tracking-wider border border-border-subtle rounded-full bg-canvas text-ink placeholder-mute focus:outline-none focus:border-[#8C7F5F]"
                  />
                  <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-mute" />
                </div>

                {/* Sort Dropdown */}
                <div className="relative">
                  <Select
                    aria-label={t("sortByHeader")}
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="appearance-none pl-3 pr-7 py-1.5 text-xs font-semibold uppercase tracking-wider border border-border-subtle rounded-full bg-canvas text-ink focus:outline-none focus:border-[#8C7F5F] cursor-pointer"
                  >
                    <option value="recommended">{t("sortByHeader")}</option>
                    <option value="price-asc">{t("sortPriceLowHigh")}</option>
                    <option value="price-desc">{t("sortPriceHighLow")}</option>
                    <option value="rating">{t("sortHighestRated")}</option>
                  </Select>
                </div>
              </div>
            </div>

            {/* 2-COLUMN CARDS GRID MATCHING properties.png */}
            {filteredVillas.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
                {filteredVillas.map((villa) => (
                  <NakulaVillaCard key={villa.id} villa={villa} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-border-subtle bg-canvas py-16 px-6 text-center space-y-4">
                <p className="font-serif text-2xl text-ink">{t("noVillasFoundMessage")}</p>
                <button
                  onClick={handleClear}
                  className="px-5 py-2 bg-nakula-khaki-dark text-white text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#665B41] transition-colors cursor-pointer"
                >
                  {t("resetFiltersButton")}
                </button>
              </div>
            )}

            {/* Bottom View More Properties Button */}
            <div className="pt-6 text-center">
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center px-8 py-3 bg-nakula-khaki-dark hover:bg-[#665B41] text-white text-xs font-bold uppercase tracking-widest rounded-md transition-colors shadow-sm cursor-pointer"
              >
                {tc("VIEW ALL PROPERTIES")}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ABOUT & SUMMARY FOR YOU (Matching properties.png) */}
      <section className="border-t border-border-subtle bg-canvas py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            {/* Left: About Column */}
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-bronze">
                {tc("ABOUT")}
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl text-ink font-normal uppercase tracking-wide">
                {tc("A STAY FOR EVERY GROUP")}
              </h3>
              <p className="text-xs sm:text-sm text-mute leading-relaxed font-light">
                {tc("Kinghouse homes range from hotel-style suites near business hubs to a 6-bedroom private-pool estate in Jagakarsa (500m² of grounds) and group villas with shared pools in Ciwidey, Bandung. Check the capacity and nightly rate on each listing, then confirm your dates with our WhatsApp concierge.")}
              </p>
              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex min-h-11 items-center text-xs uppercase font-bold tracking-widest text-ink border-b border-ink pb-0.5 hover:text-[#8C7F5F] hover:border-[#8C7F5F] transition-colors"
                >
                  {tc("READ MORE")}<span className="sr-only"> {tc("about Kinghouse")}</span>
                </Link>
              </div>
            </div>

            {/* Right: Summary for You Table */}
            <div className="space-y-4">
              <h3 className="font-serif text-2xl sm:text-3xl text-ink font-normal uppercase tracking-wide">
                {tc("SUMMARY FOR YOU")}
              </h3>
              <div className="rounded-xl border border-border-subtle bg-white overflow-hidden text-xs">
                <div className="divide-y divide-border-subtle">
                  <div className="grid grid-cols-3 p-3.5 bg-canvas">
                    <span className="font-medium text-mute">{tc("Accommodation")}</span>
                    <span className="col-span-2 font-semibold text-ink">
                      {tc("Villas, Apartments & Group Estates")}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 p-3.5">
                    <span className="font-medium text-mute">{tc("Popular Areas")}</span>
                    <span className="col-span-2 text-ink">
                      {tc("Jagakarsa, Tangerang, Palmerah, Cikarang, Bandung (Ciwidey)")}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 p-3.5 bg-canvas">
                    <span className="font-medium text-mute">{tc("Ideal For")}</span>
                    <span className="col-span-2 text-ink">
                      {tc("Large Families, Weddings, Corporate Offsites & Retreats")}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 p-3.5">
                    <span className="font-medium text-mute">{tc("Price Range")}</span>
                    <span className="col-span-2 font-semibold text-bronze">
                      {formatPrice(lowestRate)} – {formatPrice(highestRate)} {t("perNight")}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 p-3.5 bg-canvas">
                    <span className="font-medium text-mute">{tc("Facilities")}</span>
                    <span className="col-span-2 text-ink">
                      {tc("Pool, Garden, Full Kitchen, Fast WiFi, Event Support")}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 p-3.5">
                    <span className="font-medium text-mute">{tc("Best Experience")}</span>
                    <span className="col-span-2 text-ink">
                      {tc("Bespoke Hospitality & Total Privacy in Jabodetabek and Bandung")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PROPERTY TYPE PHOTO STRIP (Matching properties.png) */}
      <section className="py-16 text-center border-t border-border-subtle">
        <div className="mx-auto max-w-7xl px-6 lg:px-12 space-y-8">
          <h3 className="font-serif text-2xl sm:text-3xl text-ink uppercase tracking-wider font-normal">
            {tc("PROPERTY TYPE")}
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              {
                title: "Versatile House Jagakarsa",
                image: "/properties/versatile-house/new/VersatileHouse_01_Pool_Hero.jpg",
                type: "6BR Sanctuary Villa",
              },
              {
                title: "Sky House Tangerang",
                image: "/properties/sky-house/SkyHouse_IKEA_Dapur.webp",
                type: "Hotel-Style Suite",
              },
              {
                title: "Bright & Airy Palmerah",
                image: "/properties/bright-airy/BrightAiry_Apartment_Kamar_Wide.webp",
                type: "Modern Urban Apartment",
              },
              {
                title: "Skyline Luxury Cikarang",
                image: "/properties/skyline-luxury/SkylineLuxury_OrangeCounty_KamarUtama.webp",
                type: "Executive Residence",
              },
              {
                title: "Santorini Private Pool",
                image: "/properties/santorini-private-pool/santorini-01-pool-hero.webp",
                type: "Santorini-Style Pool Villa",
              },
              {
                title: "Villa Nature Ciwidey",
                image: "/properties/nature-ciwidey/nature-01-exterior-dusk.webp",
                type: "Highland Group Villa",
              },
              {
                title: "Villa Putih Ciwidey",
                image: "/properties/putih-ciwidey/putih-01-pool-dusk.webp",
                type: "Highland Pool Villa",
              },
            ].map((prop) => (
              <div
                key={prop.title}
                className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-[#F3EFE6] border border-border-subtle"
              >
                <Image
                  src={prop.image}
                  alt={prop.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute bottom-3 inset-x-3 text-left text-white">
                  <p className="text-xs uppercase font-bold tracking-wider text-brand-gold-light">
                    {tc(prop.type)}
                  </p>
                  <p className="text-xs font-semibold line-clamp-1">{prop.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FAQ ACCORDION (Matching properties.png) */}
      <section className="py-16 border-t border-border-subtle bg-canvas">
        <div className="mx-auto max-w-4xl px-6 lg:px-12 space-y-8">
          <div className="text-center space-y-2">
            <h3 className="font-serif text-2xl sm:text-3xl text-ink uppercase tracking-wide font-normal">
              {tc("PRIVATE VILLA STAYS: QUESTIONS")}
            </h3>
            <div className="w-12 h-0.5 bg-nakula-khaki-dark mx-auto" />
          </div>

          <div className="divide-y divide-border-subtle border-y border-border-subtle">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={tc(faq.q)} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between text-left text-xs sm:text-sm font-medium text-ink hover:text-nakula-khaki-dark transition-colors py-1 cursor-pointer"
                  >
                    <span>{tc(faq.q)}</span>
                    <span className="ml-4 shrink-0 text-bronze">
                      {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="pt-3 pr-8 text-xs text-mute leading-relaxed font-light animate-sana-fade-in">
                      {tc(faq.a)}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </main>
  )
}

export default function VillasCatalogPage() {
  return <VillasCatalogContent />
}
