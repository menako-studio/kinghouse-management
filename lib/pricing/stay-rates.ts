import type { PeakSeasonRange, RoomStayConfiguration } from "@/lib/types"
import { addDays, nightsBetween } from "@/lib/funnel/availability"

/** Pure stay-pricing helpers. Dates are ISO "YYYY-MM-DD" strings (local calendar dates). */

/** True when the MM-DD part of `isoDate` falls inside a peak range (inclusive, may wrap the year). */
export function isPeakNight(isoDate: string, ranges: PeakSeasonRange[]): boolean {
  const md = isoDate.slice(5)
  return ranges.some(({ from, to }) =>
    from <= to ? md >= from && md <= to : md >= from || md <= to
  )
}

/** Smallest configuration whose maxGuests fits the guest count; the largest when none fits. */
export function pickStayConfiguration(
  configs: RoomStayConfiguration[],
  guests: number
): RoomStayConfiguration {
  const sorted = [...configs].sort((a, b) => a.maxGuests - b.maxGuests)
  return sorted.find((c) => c.maxGuests >= guests) ?? sorted[sorted.length - 1]
}

/** Peak beats weekend (Fri/Sat); otherwise weekday. */
export function nightRateIdr(
  isoDate: string,
  config: RoomStayConfiguration,
  ranges: PeakSeasonRange[]
): number {
  if (isPeakNight(isoDate, ranges)) return config.peakSeasonPriceIdr
  const day = new Date(`${isoDate}T00:00:00Z`).getUTCDay()
  if (day === 5 || day === 6) return config.weekendPriceIdr
  return config.weekdayPriceIdr
}

/** Sum of nightly rates for check-in (inclusive) to check-out (exclusive). */
export function stayTotalIdr(
  checkIn: string,
  checkOut: string,
  guests: number,
  configs: RoomStayConfiguration[],
  ranges: PeakSeasonRange[]
): {
  nights: number
  configuration: RoomStayConfiguration
  nightlyIdr: number[]
  baseTotalIdr: number
} {
  const configuration = pickStayConfiguration(configs, guests)
  const nights = Math.max(0, nightsBetween(checkIn, checkOut))
  const nightlyIdr: number[] = []
  for (let i = 0; i < nights; i++) {
    nightlyIdr.push(nightRateIdr(addDays(checkIn, i), configuration, ranges))
  }
  const baseTotalIdr = nightlyIdr.reduce((sum, rate) => sum + rate, 0)
  return { nights, configuration, nightlyIdr, baseTotalIdr }
}
