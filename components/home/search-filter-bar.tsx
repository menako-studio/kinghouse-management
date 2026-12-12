"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Search, MapPin, Calendar, Users } from "lucide-react"
import { useLocalization } from "@/lib/context/localization-context"
import { Select } from "@/components/ui/select"
import { DatePicker, todayIso } from "@/components/ui/date-picker"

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
    <div className="relative mt-4 sm:-mt-10 lg:-mt-12 z-40 mx-auto max-w-5xl px-4 sm:px-6">
      <form
        onSubmit={handleSearch}
        className="flex flex-col lg:flex-row items-stretch lg:items-center divide-y lg:divide-y-0 lg:divide-x divide-[#EBEBEB] rounded-2xl lg:rounded-full bg-white p-2.5 shadow-[0_12px_45px_rgba(0,0,0,0.08)] border border-[#EBEBEB]"
      >
        {/* Destination Input */}
        <div className="flex flex-1 items-center px-4 py-2 hover:bg-[#FAFAFA] rounded-xl lg:rounded-l-full transition-colors cursor-pointer group">
          <div className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FAFAFA] text-[#222222] group-hover:bg-white border border-[#EBEBEB]">
            <MapPin className="h-4 w-4 text-[#222222]" />
          </div>
          <div className="flex flex-col w-full">
            <span className="text-xs font-bold uppercase tracking-wider text-[#222222]">
              {t("destinationLabel")}
            </span>
            <Select
              id="search-destination-select"
              aria-label={tc("Filter by destination in Greater Jakarta")}
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="-my-3 w-full bg-transparent py-3 text-xs sm:text-sm font-normal text-[#717171] focus:text-[#222222] cursor-pointer"
            >
              <option value="">{t("allGreaterJakarta")}</option>
              <option value="jagakarsa">{tc("Jagakarsa (South Jakarta)")}</option>
              <option value="tangerang">{tc("Tangerang (Banten)")}</option>
              <option value="palmerah">{tc("Palmerah (West Jakarta)")}</option>
              <option value="cikarang">{tc("Cikarang (East Jakarta Corridor)")}</option>
              <option value="bandung">{tc("Bandung (West Java)")}</option>
            </Select>
          </div>
        </div>

        {/* Check-In / Check-Out */}
        <div className="flex flex-1 items-center px-4 py-2 hover:bg-[#FAFAFA] transition-colors cursor-pointer group">
          <div className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FAFAFA] text-[#222222] group-hover:bg-white border border-[#EBEBEB]">
            <Calendar className="h-4 w-4 text-[#222222]" />
          </div>
          <div className="flex flex-col w-full">
            <span className="text-xs font-bold uppercase tracking-wider text-[#222222]">
              {t("datesLabel")}
            </span>
            <div className="flex items-center space-x-2 text-xs sm:text-sm text-[#717171]">
              <DatePicker
                hideIcon
                value={checkIn}
                min={todayIso()}
                placeholder="Check-in"
                onChange={(e) => {
                  setCheckIn(e.target.value)
                  if (checkOut && e.target.value >= checkOut) setCheckOut("")
                }}
                className="-my-3 bg-transparent py-3 text-sm text-[#222222]"
                aria-label={tc("Check-in Date")}
              />
              <span className="text-[#6F6659]">&rarr;</span>
              <DatePicker
                hideIcon
                value={checkOut}
                min={checkIn || todayIso()}
                placeholder="Check-out"
                onChange={(e) => setCheckOut(e.target.value)}
                className="-my-3 bg-transparent py-3 text-sm text-[#222222]"
                aria-label={tc("Check-out Date")}
              />
            </div>
          </div>
        </div>

        {/* Guests */}
        <div className="flex flex-1 items-center px-4 py-2 hover:bg-[#FAFAFA] transition-colors cursor-pointer group">
          <div className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FAFAFA] text-[#222222] group-hover:bg-white border border-[#EBEBEB]">
            <Users className="h-4 w-4 text-[#222222]" />
          </div>
          <div className="flex flex-col w-full">
            <span className="text-xs font-bold uppercase tracking-wider text-[#222222]">
              {t("guestsLabel")}
            </span>
            <Select
              id="search-guests-select"
              aria-label={tc("Filter by number of guests")}
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="-my-3 w-full bg-transparent py-3 text-xs sm:text-sm font-normal text-[#717171] focus:text-[#222222] cursor-pointer"
            >
              <option value="1">{tc("1 Guest")}</option>
              <option value="2">{tc("2 Guests")}</option>
              <option value="4">{tc("4 Guests")}</option>
              <option value="6">{tc("6 Guests")}</option>
              <option value="8">{tc("8+ Guests")}</option>
            </Select>
          </div>
        </div>

        {/* Search CTA Button */}
        <div className="p-1.5 flex justify-end">
          <button
            type="submit"
            className="flex h-12 w-full lg:w-12 items-center justify-center rounded-xl lg:rounded-full bg-[#222222] text-white hover:bg-black transition-all hover:scale-105 active:scale-95 shadow-md"
            aria-label={tc("Search available villas")}
          >
            <Search className="h-4 w-4" />
            <span className="ml-2 text-xs font-semibold uppercase tracking-wider lg:hidden">
              {t("searchVillas")}
            </span>
          </button>
        </div>
      </form>
    </div>
  )
}
