"use client"

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import Image from "next/image"
import Link from "@/components/ui/localized-link"
import { ArrowRight, Bath, Bed, ChevronRight, Ruler, Search, SlidersHorizontal, Star, Users, X } from "lucide-react"
import { MANAGED_AREAS } from "@/lib/constants"
import { CURATED_VILLAS } from "@/lib/data"
import type { Villa } from "@/lib/types"
import { AIRBNB_PROFILE, AIRBNB_REVIEWS } from "@/lib/home/airbnb-profile"
import { useLocalization } from "@/lib/context/localization-context"
import { BookingChannelModal } from "@/components/villas/booking-channel-modal"
import { Reveal } from "@/components/home/reveal"
import { Accordion } from "@/components/ui/accordion"
import { Select } from "@/components/ui/select"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { trackSearchFilter } from "@/lib/analytics"
import { parseVillaSearch, VILLA_TYPES, villaSearchUrl, type VillaSort } from "@/lib/villas/search"
import { addDays } from "@/lib/funnel/availability"
import "./villa-catalog.css"

const GUEST_OPTIONS = [2, 4, 6, 10, 20]

export interface CatalogArea {
  slug: string
  name: string
  region: string
  description: string
  highlight: string
}

/** One header photo per page. The three areas without a landscape photo use the best portrait shot, cropped. */
const HERO_IMAGE: Record<string, string> = {
  all: "/properties/versatile-house/new/VersatileHouse_04_Patio_Terrace.jpg",
  jagakarsa: "/properties/versatile-house/new/gate.jpg",
  tangerang: "/properties/sky-house/SkyHouse_IKEA_Dapur.webp",
  palmerah: "/properties/bright-airy/BrightAiry_Apartment_Kamar_Wide.webp",
  cikarang: "/properties/skyline-luxury/SkylineLuxury_OrangeCounty_PemandanganView.jpeg",
  bandung: "/properties/putih-ciwidey/putih-02-exterior-dusk.webp",
}

const EXPLORE_IMAGE: Record<string, string> = {
  jagakarsa: "/properties/versatile-house/new/VersatileHouse_02_Living_Hall.jpg",
  tangerang: "/properties/sky-house/SkyHouse_IKEA_KamarUtama_Wide.jpeg",
  palmerah: "/properties/bright-airy/BrightAiry_Apartment_Kamar_Wide.webp",
  cikarang: "/properties/skyline-luxury/SkylineLuxury_OrangeCounty_KamarUtama.webp",
  bandung: "/properties/santorini-private-pool/santorini-01-pool-hero.webp",
}

const TAGS: Record<string, string[]> = {
  "villa-1": ["Private Pool", "Suitable for Event", "Daily Cleaning", "Large Garden"],
  "villa-2": ["IKEA 5min", "High-Speed WiFi", "Work Desk", "Daily Cleaning"],
  "villa-3": ["Central Jakarta", "Modern Kitchen", "City Skyline", "Self Check-in"],
  "villa-4": ["Executive Suite", "Gym & Pool Access", "Japanese Mall 2min", "Smart Lock"],
  "villa-5": ["Pool", "Breakfast for 7", "2 Gazebos", "Free BBQ Gear"],
  "villa-6": ["Karaoke", "Billiards", "Shared Pool", "Up to 15 guests"],
  "villa-7": ["Pool View", "Billiards", "Up to 12 guests", "Water Heater"],
}

// Floor or land area is only known for the Jabodetabek properties; the Bandung villas show none.
const AREA_SQM: Record<string, number> = { "villa-1": 500, "villa-4": 65, "villa-3": 48, "villa-2": 38 }

function VillaCard({ villa, index }: { villa: Villa; index: number }) {
  const { formatPrice, t, tc } = useLocalization()
  const [modalOpen, setModalOpen] = useState(false)
  const href = `/locations/${villa.areaSlug}/villas/${villa.slug}`
  const sqm = AREA_SQM[villa.id]
  const tags = TAGS[villa.id] ?? []

  return (
    <>
      <article className="vl-card" style={{ "--i": index } as React.CSSProperties}>
        <Link href={href} className="vl-ph" tabIndex={-1} aria-hidden="true">
          <Image
            src={villa.heroImage}
            alt=""
            fill
            sizes="(max-width: 700px) 100vw, (max-width: 1240px) 45vw, 520px"
          />
          <span className="vl-ov">
            {villa.priceOnRequest ? (
              <b>{tc("Contact for price")}</b>
            ) : (
              <>
                <small>{t("startFrom")}</small>
                <b>{formatPrice(villa.price.idr)}</b>
                <small>{t("perNight")}</small>
              </>
            )}
          </span>
        </Link>
        <div className="vl-inf">
          <div className="vl-lr">
            <span>{tc(villa.location)}</span>
            {villa.rating > 0 ? (
              <span className="vl-rt">
                <Star aria-hidden="true" />
                <b>{+villa.rating.toFixed(2)}</b>
                <i>{tc("{count} Reviews", { count: villa.reviewsCount })}</i>
              </span>
            ) : (
              <span className="vl-rt vl-new">{tc("New Listing")}</span>
            )}
          </div>
          <h3>
            <Link href={href}>{villa.name}</Link>
          </h3>
          <p className="vl-sp">
            <span><Users aria-hidden="true" />{villa.capacity.guests} {tc("Guests")}</span>
            <span><Bed aria-hidden="true" />{villa.capacity.bedrooms} {tc(villa.capacity.bedrooms > 1 ? "Bedrooms" : "Bedroom")}</span>
            <span><Bath aria-hidden="true" />{villa.capacity.bathrooms} {tc(villa.capacity.bathrooms > 1 ? "Bathrooms" : "Bathroom")}</span>
            {sqm !== undefined && <span><Ruler aria-hidden="true" />{sqm} m²</span>}
          </p>
          <ul className="vl-tg">
            {tags.map((tag) => (
              <li key={tag}>{tc(tag)}</li>
            ))}
          </ul>
          <button type="button" className="vl-book" onClick={() => setModalOpen(true)}>
            {tc("Choose where to book")}
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </article>
      <BookingChannelModal villa={villa} isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  )
}

/** Reads the URL apart from the catalog, so the list itself stays statically rendered (crawlable). */
function SearchReader({ onSearch }: { onSearch: (search: string) => void }) {
  const search = useSearchParams().toString()
  useEffect(() => onSearch(search), [search, onSearch])
  return null
}

/**
 * The villa list: header photo, filter sidebar, cards, about + summary, other areas, real Airbnb reviews, FAQ.
 * /villas renders it for every stay; /locations/[area] passes `area` to scope it to one area.
 */
export function VillaCatalog({ area, faqs }: { area?: CatalogArea; faqs?: { question: string; answer: string }[] }) {
  const { formatPrice, t, tc } = useLocalization()
  const base = useMemo(() => (area ? CURATED_VILLAS.filter((v) => v.areaSlug === area.slug) : CURATED_VILLAS), [area])

  const [propertyTypes, setPropertyTypes] = useState<string[]>([])
  const [selectedArea, setSelectedArea] = useState("all")
  const [minGuests, setMinGuests] = useState(0)
  const [checkIn, setCheckIn] = useState("")
  const [checkOut, setCheckOut] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<VillaSort>("recommended")
  const [filtersOpen, setFiltersOpen] = useState(false)
  // Slugs booked on the chosen dates (null = no date or still checking).
  const [bookedSlugs, setBookedSlugs] = useState<Set<string> | null>(null)

  // The last query string read or written here; null until the URL has been read once.
  const syncedSearch = useRef<string | null>(null)

  const applySearch = useCallback(
    (raw: string) => {
      if (raw === syncedSearch.current) return
      syncedSearch.current = raw
      const search = parseVillaSearch(raw)
      setSelectedArea((!area && search.area) || "all")
      setMinGuests(search.guests ?? 0)
      setCheckIn(search.checkIn ?? "")
      setCheckOut(search.checkOut ?? "")
      setPropertyTypes(search.propertyTypes)
      setSortBy(search.sort ?? "recommended")
      setSearchQuery(search.query ?? "")
    },
    [area]
  )

  // Keep the filters in the URL, one write per pause in typing.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (syncedSearch.current === null) return
      const next = villaSearchUrl(window.location.search, {
        area: selectedArea === "all" ? undefined : selectedArea,
        guests: minGuests,
        checkIn,
        checkOut,
        propertyTypes,
        sort: sortBy === "recommended" ? undefined : sortBy,
        query: searchQuery.trim(),
      })
      if (next === window.location.search) return
      syncedSearch.current = next.slice(1)
      window.history.replaceState(null, "", window.location.pathname + next)
    }, 400)
    return () => clearTimeout(timer)
  }, [selectedArea, minGuests, checkIn, checkOut, propertyTypes, sortBy, searchQuery])

  // Hide villas booked on the chosen dates, using the same live calendar check as the villa page.
  useEffect(() => {
    if (!checkIn) return
    const out = checkOut > checkIn ? checkOut : addDays(checkIn, 1)
    let cancelled = false
    Promise.all(
      base.map(async (villa) => {
        const params = new URLSearchParams({ villa: villa.slug, checkIn, checkOut: out })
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
  }, [checkIn, checkOut, base])

  const typeOptions = useMemo(() => {
    const labels: Record<string, string> = {
      events: t("villaForEvents"),
      "up-to-4": t("villaUpTo4Label"),
      "5-plus": t("villa5PlusLabel"),
      apartment: t("entireApartmentLabel"),
    }
    return Object.entries(VILLA_TYPES).map(([id, match]) => ({ id, label: labels[id], match, count: base.filter(match).length }))
  }, [base, t])

  const toggleType = (id: string) => {
    trackSearchFilter({ filterType: "property_type", filterValue: id })
    setPropertyTypes((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const clearAll = () => {
    trackSearchFilter({ filterType: "clear_all", filterValue: "reset" })
    setPropertyTypes([])
    setSelectedArea("all")
    setMinGuests(0)
    setCheckIn("")
    setCheckOut("")
    setSearchQuery("")
    setSortBy("recommended")
  }

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const rate = (v: Villa, missing: number) => (v.priceOnRequest ? missing : v.price.idr)
    return base
      .filter((villa) => {
        if (query && ![villa.name, villa.location, villa.area].some((s) => s.toLowerCase().includes(query))) return false
        if (selectedArea !== "all" && villa.areaSlug !== selectedArea) return false
        if (minGuests && villa.capacity.guests < minGuests) return false
        if (bookedSlugs?.has(villa.slug)) return false
        if (propertyTypes.length && !typeOptions.some((o) => propertyTypes.includes(o.id) && o.match(villa))) return false
        return true
      })
      .sort((a, b) => {
        // Villas without a published rate sort last in both directions.
        if (sortBy === "price-asc") return rate(a, Infinity) - rate(b, Infinity) || 0
        if (sortBy === "price-desc") return rate(b, -Infinity) - rate(a, -Infinity) || 0
        if (sortBy === "rating") return b.rating - a.rating
        return 0
      })
  }, [base, searchQuery, selectedArea, minGuests, bookedSlugs, propertyTypes, typeOptions, sortBy])

  // Summary table: every figure comes from the listings above.
  const guestRange = (list: Villa[]) => {
    const g = list.map((v) => v.capacity.guests)
    return Math.min(...g) === Math.max(...g) ? String(g[0]) : `${Math.min(...g)}–${Math.max(...g)}`
  }
  const bedroomRange = (list: Villa[]) => {
    const b = list.map((v) => v.capacity.bedrooms)
    return Math.min(...b) === Math.max(...b) ? String(b[0]) : `${Math.min(...b)}–${Math.max(...b)}`
  }
  const rates = base.filter((v) => !v.priceOnRequest && v.price.idr > 0).map((v) => v.price.idr)
  const lowest = rates.length ? Math.min(...rates) : 0
  const areaNames = [...new Set(base.map((v) => v.area))]
  const summary: [string, string][] = area
    ? [
        [tc("Region"), area.region],
        [tc("Known for"), tc(area.highlight)],
        ...(base.length
          ? ([
              [tc("Stays"), String(base.length)],
              [tc("Sleeps"), tc("{n} guests", { n: guestRange(base) })],
              [tc("Bedrooms"), bedroomRange(base)],
              ...(lowest ? [[tc("Rates from"), `${formatPrice(lowest)} ${t("perNight")}`]] : []),
            ] as [string, string][])
          : []),
      ]
    : [
        [tc("Areas"), MANAGED_AREAS.filter((a) => CURATED_VILLAS.some((v) => v.areaSlug === a.slug)).map((a) => a.name).join(", ")],
        [tc("Stay types"), tc("Villas and apartments")],
        [tc("Sleeps"), tc("{n} guests", { n: guestRange(base) })],
        [tc("Bedrooms"), bedroomRange(base)],
        [tc("Rates from"), `${formatPrice(lowest)} ${t("perNight")}`],
        [tc("Events"), tc("Versatile House hosts weddings and gatherings")],
        [tc("Best for"), tc("Large Families, Weddings, Corporate Offsites & Retreats")],
      ]
  const summaryLine = base.length
    ? area
      ? tc("Kinghouse has {count} stays in {area}, sleeping {guests} guests, from {price} per night.", {
          count: base.length,
          area: area.name,
          guests: guestRange(base),
          price: formatPrice(lowest),
        })
      : tc("Kinghouse has {count} stays across {areas} areas, sleeping {guests} guests, from {price} per night.", {
          count: base.length,
          areas: areaNames.length,
          guests: guestRange(base),
          price: formatPrice(lowest),
        })
    : tc("New properties in {area} are currently undergoing curation.", { area: area?.name ?? "" })

  const heroImage = HERO_IMAGE[area?.slug ?? "all"] ?? HERO_IMAGE.all
  const title = area
    ? tc("Villas and apartments in {area}", { area: area.name })
    : tc("Villas and apartments in Jakarta and Bandung")
  const gridKey = `${sortBy}|${filtered.map((v) => v.id).join(",")}`
  const review = AIRBNB_REVIEWS.slice(0, 3)

  const faqItems = (faqs ?? DEFAULT_FAQS).map((f) => ({ question: tc(f.question), answer: tc(f.answer) }))

  return (
    <main className="vl">
      <Suspense fallback={null}>
        <SearchReader onSearch={applySearch} />
      </Suspense>
      {/* Header photo: one per page, never reused as another page's header */}
      <section className="vl-hero">
        <Image src={heroImage} alt="" fill sizes="100vw" className="vl-hero-img" loading="eager" fetchPriority="high" />
        <div className="vl-wrap">
          <h1>{title}</h1>
        </div>
      </section>

      <div className="vl-wrap vl-lay">
        <aside
          id="villa-filters"
          className="vl-side"
          data-open={filtersOpen}
          aria-label={t("filtersHeader")}
        >
          <div className="vl-side-in">
            <h2 className="vl-fh">{t("filtersHeader")}</h2>

            {typeOptions.some((o) => o.count > 0) && <p className="vl-k">{t("propertyTypeHeader")}</p>}
            {typeOptions.filter((o) => o.count > 0).map((o) => (
              <label key={o.id} className="vl-ck">
                <input type="checkbox" checked={propertyTypes.includes(o.id)} onChange={() => toggleType(o.id)} />
                <span className="vl-bx" aria-hidden="true" />
                <span className="vl-lb">{o.label}</span>
                <em>{o.count}</em>
              </label>
            ))}

            <p className="vl-k" id="vl-av">{t("availabilityHeader")}</p>
            <DateRangePicker
              variant="line"
              start={checkIn}
              end={checkOut}
              onChange={(s, e) => {
                setCheckIn(s)
                setCheckOut(e)
              }}
              placeholder={tc("Select dates")}
              aria-labelledby="vl-av"
            />
            {checkIn && (
              <p role="status" className="vl-status">
                {bookedSlugs
                  ? tc(checkOut ? "Showing only villas free on these dates." : "Showing only villas free on this date.")
                  : tc("Checking live availability…")}
              </p>
            )}

            {!area && (
              <>
                <p className="vl-k" id="vl-de">{t("destinationHeader")}</p>
                <Select aria-labelledby="vl-de" value={selectedArea} onChange={(e) => setSelectedArea(e.target.value)} className="vl-line">
                  <option value="all">{t("allDestinations")}</option>
                  {MANAGED_AREAS.map((a) => (
                    <option key={a.slug} value={a.slug}>
                      {a.name}
                    </option>
                  ))}
                </Select>
              </>
            )}

            <p className="vl-k" id="vl-gu">{tc("Guests")}</p>
            <Select aria-labelledby="vl-gu" value={String(minGuests)} onChange={(e) => setMinGuests(Number(e.target.value))} className="vl-line">
              <option value="0">{tc("Any number of guests")}</option>
              {[...new Set([...GUEST_OPTIONS, minGuests].filter(Boolean))]
                .sort((a, b) => a - b)
                .map((n) => (
                  <option key={n} value={n}>
                    {n}+
                  </option>
                ))}
            </Select>

            <div className="vl-or"><span>{tc("or")}</span></div>
            <p className="vl-k" id="vl-sn">{t("haveVillaInMind")}</p>
            <div className={`vl-srch${searchQuery ? " has" : ""}`}>
              <input
                type="text"
                inputMode="search"
                autoComplete="off"
                aria-labelledby="vl-sn"
                placeholder={t("searchByNameOrArea")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="button" className="vl-srch-x" aria-label={tc("Clear search")} onClick={() => setSearchQuery("")}>
                <X aria-hidden="true" />
              </button>
              <Search aria-hidden="true" />
            </div>

            <div className="vl-act">
              <button type="button" className="vl-btn vl-btn-dark" onClick={() => setFiltersOpen(false)}>
                {tc("Apply")}
              </button>
              <button type="button" className="vl-btn vl-btn-line" onClick={clearAll}>
                {tc("Clear")}
              </button>
            </div>
          </div>
        </aside>

        <div className="vl-mn">
          <button
            type="button"
            className="vl-fbtn"
            aria-expanded={filtersOpen}
            aria-controls="villa-filters"
            onClick={() => setFiltersOpen((o) => !o)}
          >
            <SlidersHorizontal aria-hidden="true" />
            {t("filtersHeader")}
          </button>

          <p className="vl-crumb">
            <Link href="/">{tc("Home")}</Link> /{" "}
            {area ? (
              <>
                <Link href="/villas">{tc("Stays")}</Link> / {area.name}
              </>
            ) : (
              tc("Stays")
            )}
          </p>
          <p className="vl-intro">
            {area
              ? tc(area.description)
              : tc("From a one-bedroom city stay to a 15-guest highland villa with a pool, across Jabodetabek and Bandung. Filter by area, dates and group size, then confirm on WhatsApp.")}
          </p>

          <div className="vl-fs">
            <h2>{area ? tc("Find a stay in {area}", { area: area.name }) : tc("Find a stay in Jakarta and Bandung")}</h2>
            <div className="vl-fs-r">
              <span className="vl-cnt" role="status">
                {tc(filtered.length === 1 ? "{count} stay" : "{count} stays", { count: filtered.length })}
              </span>
              <Select aria-label={t("sortByHeader")} value={sortBy} onChange={(e) => setSortBy(e.target.value as VillaSort)} className="vl-sort">
                <option value="recommended">{tc("Recommended")}</option>
                <option value="price-asc">{t("sortPriceLowHigh")}</option>
                <option value="price-desc">{t("sortPriceHighLow")}</option>
                <option value="rating">{t("sortHighestRated")}</option>
              </Select>
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="vl-grid" key={gridKey}>
              {filtered.map((villa, i) => (
                <VillaCard key={villa.id} villa={villa} index={i} />
              ))}
            </div>
          ) : (
            <div className="vl-empty">
              <p>{base.length ? t("noVillasFoundMessage") : tc("New properties in {area} are currently undergoing curation.", { area: area?.name ?? "" })}</p>
              {base.length > 0 && (
                <button type="button" className="vl-btn vl-btn-dark" onClick={clearAll}>
                  {t("resetFiltersButton")}
                </button>
              )}
            </div>
          )}

          <nav className="vl-chips" aria-label={tc("Other areas")}>
            {MANAGED_AREAS.map((a) => (
              <Link key={a.slug} href={`/locations/${a.slug}`} aria-current={a.slug === area?.slug ? "page" : undefined}>
                {a.name}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <section className="vl-abt">
        <div className="vl-wrap vl-abt-g">
          <Reveal>
            <h2>{area ? tc("About {area}", { area: area.name }) : tc("Managed homes, not anonymous listings")}</h2>
            <p>
              {area
                ? `${tc(area.description)} ${tc(area.highlight)}.`
                : tc("Kinghouse homes range from hotel-style suites near business hubs to a 6-bedroom private-pool estate in Jagakarsa (500m² of grounds) and group villas with shared pools in Ciwidey, Bandung. Check the capacity and nightly rate on each listing, then confirm your dates with our WhatsApp concierge.")}
            </p>
            <Link href={area ? "/owner-services" : "/about"} className="vl-link">
              {area ? tc("Own a property in {area}? Talk to us", { area: area.name }) : tc("More about Kinghouse")}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="vl-sum">
              <h3>{tc("Summary for you")}</h3>
              <p className="vl-sl">{summaryLine}</p>
              <dl>
                {summary.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="vl-exs">
        <div className="vl-wrap">
          <Reveal>
            <h2>{tc("Explore other areas")}</h2>
          </Reveal>
          <Reveal>
            <div className="vl-exg vl-st">
              {MANAGED_AREAS.filter((a) => a.slug !== area?.slug).map((a) => (
                <Link key={a.slug} href={`/locations/${a.slug}`} className="vl-ex">
                  <Image src={EXPLORE_IMAGE[a.slug]} alt="" fill sizes="(max-width: 560px) 50vw, 300px" />
                  <span>
                    <b>{a.name}</b>
                    <i>{a.region}</i>
                    <u>
                      {tc("View stays")}
                      <ArrowRight aria-hidden="true" />
                    </u>
                  </span>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="vl-gs">
        <div className="vl-wrap">
          <Reveal className="vl-gs-h">
            <h2>{tc("What our guests say")}</h2>
            <a className="vl-link" href={AIRBNB_PROFILE.url} target="_blank" rel="noopener noreferrer">
              {tc("Airbnb host rating {rating} · {count} reviews", { rating: AIRBNB_PROFILE.rating, count: AIRBNB_PROFILE.reviewCount })}
              <ArrowRight aria-hidden="true" />
            </a>
          </Reveal>
          <Reveal>
            <div className="vl-rvg vl-st">
              {review.map((r) => (
                <figure key={r.id} className="vl-rvw">
                  <div className="vl-stars" aria-hidden="true">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} />
                    ))}
                  </div>
                  <blockquote lang={r.lang}>{r.text}</blockquote>
                  <figcaption>
                    <b>{r.name}</b>
                    {r.place ? ` · ${r.place}` : ""}
                  </figcaption>
                </figure>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="vl-fq">
        <div className="vl-wrap">
          <Reveal>
            <h2>{tc("Questions before you book")}</h2>
          </Reveal>
          <Reveal>
            <Accordion items={faqItems} />
          </Reveal>
        </div>
      </section>
    </main>
  )
}

const DEFAULT_FAQS = [
  {
    question: "Why choose a private villa in Jabodetabek or Bandung for group or family stays?",
    answer:
      "Our private villas like Versatile House in Jagakarsa offer 500m² of private garden, swimming pool, and bespoke luxury amenities for multi-generational families, while the Ciwidey villas near Bandung add cool highland air, shared pools, billiards and karaoke for group getaways.",
  },
  {
    question: "What facilities are included in Kinghouse standalone residences?",
    answer:
      "Every Kinghouse residence includes high-speed Wi-Fi, fully equipped kitchenettes, air conditioning in all rooms, daily housekeeping, premium linens, parking spaces, and dedicated guest concierge support.",
  },
  {
    question: "Are the villas suitable for private events and celebrations?",
    answer:
      "Yes! Versatile House Jagakarsa is fully equipped for garden weddings, corporate offsites, and birthdays with up to 50 guests, zero vendor corkage fees, and flexible room configuration options.",
  },
  {
    question: "How do Kinghouse private residences compare to hotel accommodations?",
    answer:
      "Kinghouse offers expansive square footage, dedicated living and dining areas, total privacy, and multi-bedroom setups that provide far better value and communal warmth for families compared to booking multiple hotel rooms.",
  },
  {
    question: "What should you consider before booking a standalone villa?",
    answer:
      "Check your required guest headcount, parking accessibility, and whether you require event hosting permissions. Our WhatsApp concierge is available 24/7 to assist with date verification and personalized requests.",
  },
]
