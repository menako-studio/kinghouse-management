import { describe, it, expect } from "vitest"
import {
  isPeakNight,
  pickStayConfiguration,
  nightRateIdr,
  stayTotalIdr,
} from "@/lib/pricing/stay-rates"
import type { RoomStayConfiguration } from "@/lib/types"

const ranges = [{ from: "12-27", to: "01-03" }]

const configs: RoomStayConfiguration[] = [
  { bedrooms: 2, maxGuests: 4, weekdayPriceIdr: 1900000, weekendPriceIdr: 2490000, peakSeasonPriceIdr: 3500000, extraGuestPriceIdr: 300000 },
  { bedrooms: 3, maxGuests: 6, weekdayPriceIdr: 2600000, weekendPriceIdr: 3490000, peakSeasonPriceIdr: 4750000, extraGuestPriceIdr: 300000 },
  { bedrooms: 4, maxGuests: 8, weekdayPriceIdr: 3300000, weekendPriceIdr: 4490000, peakSeasonPriceIdr: 5990000, extraGuestPriceIdr: 300000 },
  { bedrooms: 5, maxGuests: 10, weekdayPriceIdr: 4000000, weekendPriceIdr: 5490000, peakSeasonPriceIdr: 6990000, extraGuestPriceIdr: 300000 },
  { bedrooms: 6, maxGuests: 12, weekdayPriceIdr: 4700000, weekendPriceIdr: 6490000, peakSeasonPriceIdr: 8990000, extraGuestPriceIdr: 300000 },
]

describe("isPeakNight", () => {
  it("treats 27 Dec through 3 Jan as peak, inclusive, across the year boundary", () => {
    expect(isPeakNight("2026-12-26", ranges)).toBe(false)
    expect(isPeakNight("2026-12-27", ranges)).toBe(true)
    expect(isPeakNight("2027-01-03", ranges)).toBe(true)
    expect(isPeakNight("2027-01-04", ranges)).toBe(false)
  })

  it("repeats every year", () => {
    expect(isPeakNight("2030-12-28", ranges)).toBe(true)
    expect(isPeakNight("2030-01-02", ranges)).toBe(true)
  })
})

describe("pickStayConfiguration", () => {
  it("picks the smallest configuration that fits the guests", () => {
    expect(pickStayConfiguration(configs, 2).bedrooms).toBe(2)
    expect(pickStayConfiguration(configs, 5).bedrooms).toBe(3)
    expect(pickStayConfiguration(configs, 12).bedrooms).toBe(6)
  })

  it("falls back to the smallest for 0 guests and the largest above capacity", () => {
    expect(pickStayConfiguration(configs, 0).bedrooms).toBe(2)
    expect(pickStayConfiguration(configs, 20).bedrooms).toBe(6)
  })
})

describe("nightRateIdr", () => {
  const cfg = configs[0]
  it("uses peak over weekend", () => {
    // 2027-01-01 is a Friday and inside the peak range
    expect(nightRateIdr("2027-01-01", cfg, ranges)).toBe(3500000)
  })
  it("uses weekend price for Friday and Saturday outside peak", () => {
    // 2026-12-11 is a Friday
    expect(nightRateIdr("2026-12-11", cfg, ranges)).toBe(2490000)
    // 2026-12-12 is a Saturday
    expect(nightRateIdr("2026-12-12", cfg, ranges)).toBe(2490000)
  })
  it("uses weekday price otherwise", () => {
    // 2026-12-10 is a Thursday
    expect(nightRateIdr("2026-12-10", cfg, ranges)).toBe(1900000)
  })
})

describe("stayTotalIdr", () => {
  it("prices the New Year stay as peak for every night, checkout day excluded", () => {
    const total = stayTotalIdr("2026-12-31", "2027-01-02", 2, configs, ranges)
    expect(total.nights).toBe(2)
    expect(total.nightlyIdr).toEqual([3500000, 3500000])
    expect(total.baseTotalIdr).toBe(7000000)
  })

  it("counts a 3-night stay ending 3 Jan as 31 Dec, 1 Jan, 2 Jan", () => {
    const total = stayTotalIdr("2026-12-31", "2027-01-03", 2, configs, ranges)
    expect(total.nights).toBe(3)
    expect(total.nightlyIdr).toHaveLength(3)
  })

  it("sums mixed weekday and weekend nights outside peak", () => {
    // 10 Dec Thursday (weekday), 11 Dec Friday (weekend)
    const total = stayTotalIdr("2026-12-10", "2026-12-12", 2, configs, ranges)
    expect(total.baseTotalIdr).toBe(1900000 + 2490000)
  })

  it("returns zero nights when check-out equals check-in", () => {
    const total = stayTotalIdr("2026-12-10", "2026-12-10", 2, configs, ranges)
    expect(total.nights).toBe(0)
    expect(total.baseTotalIdr).toBe(0)
  })

  it("uses the configuration that fits the guest count", () => {
    const total = stayTotalIdr("2026-12-10", "2026-12-11", 12, configs, ranges)
    expect(total.configuration.bedrooms).toBe(6)
    expect(total.baseTotalIdr).toBe(4700000)
  })
})
