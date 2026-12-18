"use client"

import { useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { Search } from "lucide-react"
import { useLocalization } from "@/lib/context/localization-context"
import { Select } from "@/components/ui/select"
import { DatePicker, todayIso } from "@/components/ui/date-picker"

const FIELD = "flex flex-col justify-center gap-0.5 px-5 py-4 transition-colors duration-200 hover:bg-brand-bone lg:px-6 lg:py-5"
const FIELD_LABEL = "text-[0.8125rem] font-semibold text-brand-warm-stone"
const FIELD_VALUE = "-my-3 w-full bg-transparent py-3 text-base font-medium text-brand-charcoal"

function Field({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  return (
    <div className={`${FIELD} border-b border-hairline lg:border-b-0 lg:border-r ${className}`}>
      <span className={FIELD_LABEL}>{label}</span>
      {children}
    </div>
  )
}

/**
 * Guest door of the hero. The wrapper has no height, and the form is lifted by half of its own height, so
 * the bar always straddles the seam between the hero and the section below it (no gap, at any bar height).
 */
export function SearchFilterBar() {
  const router = useRouter()
  const { t, tc, localizeHref } = useLocalization()
  const [destination, setDestination] = useState("")
  const [checkIn, setCheckIn] = useState("")
  const [checkOut, setCheckOut] = useState("")
  const [guests, setGuests] = useState("2")

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (destination) params.set("area", destination)
    if (guests) params.set("guests", guests)
    if (checkIn) params.set("checkIn", checkIn)
    if (checkOut) params.set("checkOut", checkOut)

    router.push(localizeHref(`/villas?${params.toString()}`))
  }

  return (
    <div className="relative z-40 h-0">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-12">
        <form
          onSubmit={handleSearch}
          aria-label={tc("Search stays")}
          className="grid -translate-y-1/2 grid-cols-2 rounded-[22px] bg-white shadow-[0_30px_60px_-24px_rgba(35,31,26,0.35),0_2px_8px_rgba(35,31,26,0.06)] lg:grid-cols-[auto_1.25fr_1fr_1fr_1fr_auto]"
        >
          <div className="col-span-2 flex items-center border-b border-hairline px-6 py-5 font-serif text-[1.375rem] font-medium leading-tight text-brand-charcoal lg:col-span-1 lg:whitespace-nowrap lg:border-b-0 lg:border-r lg:px-7 lg:py-0 lg:text-2xl">
            {tc("Book a stay")}
          </div>

          <Field label={tc("Where")} className="border-r">
            <Select
              id="search-destination-select"
              aria-label={tc("Filter by destination")}
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className={`${FIELD_VALUE} cursor-pointer`}
            >
              <option value="">{t("allDestinations")}</option>
              <option value="jagakarsa">{tc("Jagakarsa (South Jakarta)")}</option>
              <option value="tangerang">{tc("Tangerang (Banten)")}</option>
              <option value="palmerah">{tc("Palmerah (West Jakarta)")}</option>
              <option value="cikarang">{tc("Cikarang (East Jakarta Corridor)")}</option>
              <option value="bandung">{tc("Bandung (West Java)")}</option>
            </Select>
          </Field>

          <Field label={tc("Check in")} className="">
            <DatePicker
              hideIcon
              value={checkIn}
              min={todayIso()}
              placeholder={tc("Add date")}
              onChange={(e) => {
                setCheckIn(e.target.value)
                if (checkOut && e.target.value >= checkOut) setCheckOut("")
              }}
              className={FIELD_VALUE}
              aria-label={tc("Check-in Date")}
            />
          </Field>

          <Field label={tc("Check out")} className="border-r">
            <DatePicker
              hideIcon
              value={checkOut}
              min={checkIn || todayIso()}
              placeholder={tc("Add date")}
              onChange={(e) => setCheckOut(e.target.value)}
              className={FIELD_VALUE}
              aria-label={tc("Check-out Date")}
            />
          </Field>

          <Field label={tc("Guests")} className="">
            <Select
              id="search-guests-select"
              aria-label={tc("Filter by number of guests")}
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className={`${FIELD_VALUE} cursor-pointer`}
            >
              <option value="1">{tc("1 Guest")}</option>
              <option value="2">{tc("2 Guests")}</option>
              <option value="4">{tc("4 Guests")}</option>
              <option value="6">{tc("6 Guests")}</option>
              <option value="8">{tc("8+ Guests")}</option>
            </Select>
          </Field>

          <button
            type="submit"
            className="col-span-2 m-2.5 inline-flex min-h-14 items-center justify-center gap-2.5 rounded-2xl bg-brand-charcoal px-8 text-base font-semibold text-white transition-[background-color,transform] duration-300 hover:bg-brand-brass active:scale-[0.98] lg:col-span-1"
          >
            <Search className="h-[18px] w-[18px]" aria-hidden="true" />
            {tc("Check availability")}
          </button>
        </form>
      </div>
    </div>
  )
}
