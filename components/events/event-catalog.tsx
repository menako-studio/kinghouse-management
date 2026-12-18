"use client"

import { useId, useMemo, useState } from "react"
import Image from "next/image"
import Link from "@/components/ui/localized-link"
import { ArrowRight, Bed, Cloud, Expand, Globe, Heart, Plane, Receipt, Search, SlidersHorizontal, X, type LucideIcon } from "lucide-react"
import { CURATED_VILLAS, VILLA_EVENTS, VERSATILE_HOUSE_EVENT_PRICELIST } from "@/lib/data"
import { trackSearchFilter } from "@/lib/analytics"
import { useLocalization } from "@/lib/context/localization-context"
import { Reveal } from "@/components/home/reveal"
import { Accordion } from "@/components/ui/accordion"
import { Select } from "@/components/ui/select"
import { DatePicker, todayIso } from "@/components/ui/date-picker"
import { EventCard, startingPrice } from "./event-card"
import { EventLightbox } from "./event-lightbox"
import { EventLeadForm } from "./event-lead-form"
import { DaySwitch, type Day } from "./day-switch"
import "@/components/villas/villa-catalog.css"
import "./events.css"

type SortOption = "recommended" | "price-asc" | "price-desc" | "capacity"

const TYPES: { id: string; label: string }[] = [
  { id: "wedding", label: "Wedding" },
  { id: "corporate", label: "Corporate retreat" },
  { id: "birthday", label: "Birthday and party" },
]
const PAX = [20, 30, 40, 50]
const venue = CURATED_VILLAS.find((v) => v.id === "villa-1")

type GalleryGroup = "ceremony" | "reception" | "prep" | "indoor"
const GROUP_LABEL: Record<GalleryGroup, string> = { ceremony: "Ceremony", reception: "Reception", prep: "Getting ready", indoor: "Indoors" }
const GALLERY: { src: string; group: GalleryGroup; caption: string }[] = [
  { src: "/properties/versatile-house/events/portfolio/ceremony-lawn-altar.jpg", group: "ceremony", caption: "Vows by the pool, in front of a floral moon gate." },
  { src: "/properties/versatile-house/events/portfolio/blessing-ceremony-terrace.jpg", group: "ceremony", caption: "Akad and blessing table on the sheltered terrace." },
  { src: "/properties/versatile-house/events/portfolio/twilight-dinner-reception.jpg", group: "reception", caption: "Long banquet tables under fairy lights at dusk." },
  { src: "/properties/versatile-house/events/evening-garden-party-banquet.jpg", group: "reception", caption: "An evening garden party with lanterns on the water." },
  { src: "/properties/versatile-house/events/cocktail-reception-terrace-lounge.jpg", group: "reception", caption: "Cocktail reception on the covered terrace." },
  { src: "/properties/versatile-house/events/portfolio/bridal-suite-prep.jpg", group: "prep", caption: "The bridal suite, with garden light for hair and make-up." },
  { src: "/properties/versatile-house/new/VersatileHouse_06_Dining_Chandelier.jpg", group: "indoor", caption: "The dining hall under the chandelier, your rain backup." },
  { src: "/properties/versatile-house/new/VersatileHouse_09_Zen_Courtyard.jpg", group: "indoor", caption: "The stone courtyard, soft light for portraits." },
]

const PACKAGE_COPY: Record<string, { label: string; length: string; text: string }> = {
  "half-day": { label: "Half day", length: "6 hours", text: "Akad ceremonies, morning or afternoon workshops, birthday gatherings." },
  "full-day": { label: "Full day", length: "12 hours", text: "Wedding receptions, all-day offsites and milestone celebrations." },
  "full-board": {
    label: "Full board",
    length: "Event + overnight for 15",
    text: "The whole house for the event day, plus a night's stay for up to 15 guests. Wedding packages are full board only.",
  },
}

const ABROAD: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Receipt, title: "Zero vendor corkage", text: "Bring your own international planner, chef, caterer, wine and photographer with no vendor penalties." },
  { icon: Plane, title: "Close to the airport and hotels", text: "35 to 45 minutes from Soekarno-Hatta via the Desari toll road, and partner hotels on TB Simatupang are 10 minutes away." },
  { icon: Cloud, title: "Weather backup, built in", text: "If it rains, move from the lawn to the living hall or sheltered terrace, with room for up to 50 guests." },
  { icon: Heart, title: "Any ceremony style", text: "Christian or secular vows, Akad Nikah, tea ceremonies or vow renewals, in complete privacy." },
  { icon: Bed, title: "Family stays with you", text: "The 6-bedroom house is yours alone. Close family can stay overnight with pool access and daily housekeeping." },
  { icon: Globe, title: "Quotes in your currency", text: "Quotes and contracts in USD, EUR, AUD, SGD or IDR, plus a live video walkthrough before you sign." },
]

const FAQS = [
  { question: "Can we bring our own vendors and caterer?", answer: "Yes. Versatile House charges zero corkage, so you choose your own planner, caterer, florist and photographer. We share a short venue rules sheet once your date is confirmed." },
  { question: "What happens if it rains?", answer: "Move indoors without changing the plan. The grand living hall (5 m ceilings) and the sheltered terrace seat up to 50 guests." },
  { question: "Why are wedding packages full board only?", answer: "Setup, make-up and loading take far longer than a fixed 6 or 12-hour slot. Full board gives you the whole house plus a night's stay for up to 15 guests, with no cut-off time pressure." },
  { question: "What is not included in the rates?", answer: "Catering, floral decoration and photography. You bring those, or we can point you to people who have worked at the house before." },
  { question: "How does weekday versus weekend pricing work?", answer: "Weekend rates apply to Saturdays and Sundays and are listed next to every weekday rate in the table above. Peak-season dates are quoted when you ask." },
  { question: "How fast do you reply?", answer: "We reply within 30 business minutes with availability and the price list. Office hours are Monday to Friday, 08:00 to 18:00 WIB." },
]

/** /events and /id/events: venue events list, gallery, rates, enquiry form and FAQ. */
export function EventCatalog() {
  const { formatPrice, t, tc } = useLocalization()
  const uid = useId()
  const [types, setTypes] = useState<string[]>([])
  const [pax, setPax] = useState(0)
  const [eventDate, setEventDate] = useState("")
  const [query, setQuery] = useState("")
  const [sortBy, setSortBy] = useState<SortOption>("recommended")
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [groupTab, setGroupTab] = useState<GalleryGroup | "all">("all")
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [pkgTab, setPkgTab] = useState(VERSATILE_HOUSE_EVENT_PRICELIST[0].category)
  const [day, setDay] = useState<Day>("weekday")

  const counts = (id: string) => VILLA_EVENTS.filter((e) => e.category === id).length
  const toggleType = (id: string) => {
    trackSearchFilter({ filterType: "property_type", filterValue: id })
    setTypes((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }
  const clearAll = () => {
    trackSearchFilter({ filterType: "clear_all", filterValue: "reset" })
    setTypes([])
    setPax(0)
    setEventDate("")
    setQuery("")
    setSortBy("recommended")
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return VILLA_EVENTS.filter((e) => {
      if (q && ![e.title, e.propertyName, e.description].some((s) => s.toLowerCase().includes(q))) return false
      if (types.length && !types.includes(e.category)) return false
      if (pax && e.maxCapacity < pax) return false
      return true
    }).sort((a, b) => {
      if (sortBy === "price-asc") return startingPrice(a) - startingPrice(b)
      if (sortBy === "price-desc") return startingPrice(b) - startingPrice(a)
      if (sortBy === "capacity") return b.maxCapacity - a.maxCapacity
      return 0
    })
  }, [query, types, pax, sortBy])

  const photos = useMemo(() => (groupTab === "all" ? GALLERY : GALLERY.filter((p) => p.group === groupTab)), [groupTab])
  const lowest = Math.min(...VILLA_EVENTS.map(startingPrice))
  const tier = VERSATILE_HOUSE_EVENT_PRICELIST.find((p) => p.category === pkgTab) ?? VERSATILE_HOUSE_EVENT_PRICELIST[0]
  const venueHref = venue ? `/locations/${venue.areaSlug}/villas/${venue.slug}` : "/villas"
  const gridKey = `${sortBy}|${filtered.map((e) => e.id).join(",")}`
  const extraGuest = venue?.stayConfigurations?.[0]?.extraGuestPriceIdr

  const summary: [string, string][] = [
    ["Venue", "Versatile House, Jagakarsa, South Jakarta"],
    ["Setting", "500 m² private tropical garden with a pool"],
    ["Capacity", "Up to 50 guests; overnight for 15"],
    ["Best for", "Garden weddings, team retreats, birthdays, shoots"],
    ["Vendors", "Bring your own, zero corkage"],
  ]

  return (
    <main className="vl ev">
      <section className="vl-hero">
        <Image
          src="/properties/versatile-house/events/wedding-ceremony-lawn-pool.jpg"
          alt=""
          fill
          sizes="100vw"
          className="vl-hero-img"
          loading="eager"
          fetchPriority="high"
        />
        <div className="vl-wrap">
          <h1>{tc("Weddings and events at Versatile House.")}</h1>
        </div>
      </section>

      <div className="vl-wrap vl-lay">
        <aside id="event-filters" className="vl-side" data-open={filtersOpen} aria-label={t("filtersHeader")}>
          <div className="vl-side-in">
            <h2 className="vl-fh">{t("filtersHeader")}</h2>

            <p className="vl-k">{tc("Event type")}</p>
            {TYPES.map((o) => (
              <label key={o.id} className="vl-ck">
                <input type="checkbox" checked={types.includes(o.id)} onChange={() => toggleType(o.id)} />
                <span className="vl-bx" aria-hidden="true" />
                <span className="vl-lb">{tc(o.label)}</span>
                <em>{counts(o.id)}</em>
              </label>
            ))}

            <p className="vl-k" id={`${uid}-d`}>{tc("Event date")}</p>
            <DatePicker
              className="vl-line"
              min={todayIso()}
              value={eventDate}
              placeholder={tc("Select a date")}
              aria-labelledby={`${uid}-d`}
              onChange={(e) => setEventDate(e.target.value)}
            />
            {eventDate && <p role="status" className="vl-status">{tc("We confirm this date when you send an enquiry.")}</p>}

            <p className="vl-k" id={`${uid}-g`}>{tc("Guests")}</p>
            <Select aria-labelledby={`${uid}-g`} value={String(pax)} onChange={(e) => setPax(Number(e.target.value))} className="vl-line">
              <option value="0">{tc("Any number")}</option>
              {PAX.map((n) => (
                <option key={n} value={n}>
                  {tc("Up to {n}", { n })}
                </option>
              ))}
            </Select>

            <div className="vl-or"><span>{tc("or")}</span></div>
            <p className="vl-k" id={`${uid}-s`}>{tc("Have an event in mind?")}</p>
            <div className={`vl-srch${query ? " has" : ""}`}>
              <input
                type="text"
                inputMode="search"
                autoComplete="off"
                aria-labelledby={`${uid}-s`}
                placeholder={tc("Search by event")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="button" className="vl-srch-x" aria-label={tc("Clear search")} onClick={() => setQuery("")}>
                <X aria-hidden="true" />
              </button>
              <Search aria-hidden="true" />
            </div>

            <div className="vl-act">
              <button type="button" className="vl-btn vl-btn-dark" onClick={() => setFiltersOpen(false)}>{tc("Apply")}</button>
              <button type="button" className="vl-btn vl-btn-line" onClick={clearAll}>{tc("Clear")}</button>
            </div>
          </div>
        </aside>

        <div className="vl-mn">
          <button type="button" className="vl-fbtn" aria-expanded={filtersOpen} aria-controls="event-filters" onClick={() => setFiltersOpen((o) => !o)}>
            <SlidersHorizontal aria-hidden="true" />
            {t("filtersHeader")}
          </button>

          <p className="vl-crumb">
            <Link href="/">{tc("Home")}</Link> / {tc("Events")}
          </p>
          <p className="vl-intro">
            {tc("One private house in Jagakarsa with a 500 m² garden and pool, set up for weddings, team retreats and birthdays. Pick a format, check the rates, and ask for your date on WhatsApp.")}
          </p>

          <div className="vl-fs">
            <h2>{tc("Find an event")}</h2>
            <div className="vl-fs-r">
              <span className="vl-cnt" role="status">{tc(filtered.length === 1 ? "{count} event" : "{count} events", { count: filtered.length })}</span>
              <Select aria-label={t("sortByHeader")} value={sortBy} onChange={(e) => setSortBy(e.target.value as SortOption)} className="vl-sort">
                <option value="recommended">{tc("Recommended")}</option>
                <option value="price-asc">{t("sortPriceLowHigh")}</option>
                <option value="price-desc">{t("sortPriceHighLow")}</option>
                <option value="capacity">{tc("Largest capacity")}</option>
              </Select>
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="vl-grid" key={gridKey}>
              {filtered.map((event, i) => (
                <EventCard key={event.id} event={event} index={i} priority={i === 0} />
              ))}
            </div>
          ) : (
            <div className="vl-empty">
              <p>{tc("No event matches these filters. Clear a filter to see more.")}</p>
              <button type="button" className="vl-btn vl-btn-dark" onClick={clearAll}>{t("resetFiltersButton")}</button>
            </div>
          )}

          <Reveal className="ev-help">
            <div>
              <h3>{tc("Not sure which format fits?")}</h3>
              <p>{t("f.ef.subtitle")}</p>
            </div>
            <a href="#event-form" className="vl-btn vl-btn-dark">
              {tc("Check my date")}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </Reveal>
        </div>
      </div>

      <section className="vl-abt">
        <div className="vl-wrap vl-abt-g">
          <Reveal>
            <h2>{tc("One venue, planned around you.")}</h2>
            <p>
              {tc("Versatile House is a six-bedroom home with a private garden, a pool and a covered hall for bad weather. Hosts bring their own vendors with no corkage, and a Kinghouse coordinator is on hand on the day. Package inclusions and capacity vary by format, so each event page lists exactly what is covered.")}
            </p>
            <Link href={venueHref} className="vl-link">
              {tc("See the house and stay rates")}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="vl-sum">
              <h3>{tc("Summary for you")}</h3>
              <p className="vl-sl">
                {tc("One venue, three formats, from {price} per event, with an overnight stay for up to 15 guests available.", { price: formatPrice(lowest) })}
              </p>
              <dl>
                {[...summary, ["Rates from", `${formatPrice(lowest)} ${tc("per event")}`] as [string, string]].map(([k, v]) => (
                  <div key={k}>
                    <dt>{tc(k)}</dt>
                    <dd>{k === "Rates from" ? v : tc(v)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="ev-gs">
        <div className="vl-wrap">
          <Reveal>
            <h2>{tc("Real celebrations at the house.")}</h2>
            <p className="ev-sub">{tc("Photos from weddings, dinners and parties held in the garden. Tap a photo to see it larger.")}</p>
          </Reveal>
          <div className="ev-tabs" role="group" aria-label={tc("Photo category")}>
            {(["all", "ceremony", "reception", "prep", "indoor"] as const).map((g) => (
              <button key={g} type="button" className="ev-tab" aria-pressed={groupTab === g} onClick={() => setGroupTab(g)}>
                {tc(g === "all" ? "All photos" : GROUP_LABEL[g])}
                <em>{g === "all" ? GALLERY.length : GALLERY.filter((p) => p.group === g).length}</em>
              </button>
            ))}
          </div>
          <div className="ev-gal" key={groupTab}>
            {photos.map((p, i) => (
              <figure key={p.src} className="ev-ph" style={{ "--i": i } as React.CSSProperties}>
                <button type="button" className="ev-open" onClick={() => setLightbox(i)} aria-label={tc("Open photo: {caption}", { caption: tc(p.caption) })}>
                  <Image src={p.src} alt="" fill sizes="(max-width: 700px) 100vw, (max-width: 1000px) 50vw, 380px" />
                  <span className="ev-zoom"><Expand aria-hidden="true" /></span>
                </button>
                <figcaption>
                  <b>{tc(GROUP_LABEL[p.group])}</b>
                  <span>{tc(p.caption)}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      {lightbox !== null && (
        <EventLightbox
          photos={photos.map((p) => ({ src: p.src, label: tc(GROUP_LABEL[p.group]), caption: tc(p.caption) }))}
          start={lightbox}
          onClose={() => setLightbox(null)}
        />
      )}

      <section className="ev-pr" id="pricelist">
        <div className="vl-wrap">
          <Reveal>
            <h2>{tc("Event rates.")}</h2>
            <p className="ev-sub">{tc("Pick a package length and a day. Rates exclude catering, floral decoration and photography.")}</p>
          </Reveal>
          <div className="ev-tabs" role="tablist" aria-label={tc("Package length")}>
            {VERSATILE_HOUSE_EVENT_PRICELIST.map((p) => {
              const copy = PACKAGE_COPY[p.category]
              return (
                <button key={p.category} type="button" role="tab" className="ev-tab" aria-selected={pkgTab === p.category} onClick={() => setPkgTab(p.category)}>
                  {tc(copy.label)}
                  <em>{tc(copy.length)}</em>
                </button>
              )
            })}
          </div>
          <div className="ev-pcard">
            <div className="ev-bar">
              <span>{tc("Group size")}</span>
              <DaySwitch value={day} onChange={setDay} />
            </div>
            <div className="ev-tier" key={pkgTab} role="tabpanel">
              <p className="ev-td">{tc(PACKAGE_COPY[tier.category].text)}</p>
              <table className="ev-tbl">
                <caption className="sr-only">{tc(PACKAGE_COPY[tier.category].label)}</caption>
                <thead className="sr-only">
                  <tr>
                    <th scope="col">{tc("Group size")}</th>
                    <th scope="col">{day === "weekday" ? t("weekdayRateHeader") : t("weekendRateHeader")}</th>
                  </tr>
                </thead>
                <tbody>
                  {tier.tiers.map((row, i) => (
                    <tr key={row.name}>
                      <th scope="row">
                        <b>{tc(row.name)}</b>
                        <span>{tc(i === tier.tiers.length - 1 ? "Up to {n} guests" : "{n} guests", { n: row.pax })}</span>
                      </th>
                      <td>
                        <span className="ev-pv" key={day}>{formatPrice(day === "weekday" ? row.weekdayPriceIdr : row.weekendPriceIdr)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="ev-fn">
            {tc("Extra overnight guests are {price} per person. Peak-season dates are quoted on request.", { price: formatPrice(extraGuest ?? 300000) })}
          </p>
        </div>
      </section>

      <section className="ev-cg">
        <div className="vl-wrap">
          <Reveal className="ev-cg-h">
            <h2>{tc("Planning from abroad?")}</h2>
            <p>{tc("The international wedding desk. Versatile House gives you the seclusion of a private villa without the logistics of an island wedding, and we work with couples and families in their own currency and time zone.")}</p>
          </Reveal>
          <Reveal>
            <ul className="ev-cgl vl-st">
              {ABROAD.map(({ icon: Icon, title, text }) => (
                <li key={title}>
                  <Icon aria-hidden="true" />
                  <div>
                    <h3>{tc(title)}</h3>
                    <p>{tc(text)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <EventLeadForm eventDate={eventDate} onEventDateChange={setEventDate} />

      <section className="vl-fq">
        <div className="vl-wrap">
          <Reveal>
            <h2>{tc("Questions before you plan.")}</h2>
          </Reveal>
          <Reveal>
            <Accordion items={FAQS.map((f) => ({ question: tc(f.question), answer: tc(f.answer) }))} />
          </Reveal>
        </div>
      </section>
    </main>
  )
}
