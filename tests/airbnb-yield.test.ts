import { afterEach, describe, it, expect, vi } from "vitest"
import { AIRBNB_MONTHLY_EARNINGS, getAirbnbEarnings, toIdr, JPY_TO_IDR, type AirbnbEarningsExport } from "@/lib/earnings/airbnb-monthly"
import { computeAirbnbRunRate, computeYieldOutlook, YIELD_REALIZATION_FACTOR } from "@/lib/pricing/yield"
import { generateDynamicPricing } from "@/lib/pricing/engine"
import type { DailyPriceRecommendation } from "@/lib/pricing/types"
import { setReservationsStore } from "@/lib/erp/store"
import type { Reservation } from "@/lib/erp/types"

const AS_OF = new Date(2026, 9, 30) // 30 Oct 2026, the day the fixture was exported
const EXPORT_DAY = new Date(2026, 11, 24) // the day the live earnings file was read from Airbnb

/** Frozen 30 Oct 2026 export, so updating the live file never changes these formulas' tests. */
const oct30 = (currency: "IDR" | "JPY", ...rows: [month: string, paid: number, upcoming: number][]): AirbnbEarningsExport => ({
  propertySlug: "fixture",
  currency,
  exportedAt: "2026-10-30",
  listings: [],
  months: rows.map(([month, paid, upcoming]) => ({ month, paid, upcoming })),
})
const VERSATILE = oct30("IDR", ["2026-08", 56158426, 0], ["2026-09", 30074031, 0], ["2026-10", 27914475, 7621794], ["2026-11", 0, 14511973], ["2026-12", 0, 0])
const SKYLINE = oct30("IDR", ["2026-08", 3891318, 0], ["2026-09", 3347398, 0], ["2026-10", 2166587, 0], ["2026-11", 0, 466459], ["2026-12", 0, 579521])
const SKY_HOUSE = oct30("JPY", ["2026-08", 62680, 0], ["2026-09", 46885, 0], ["2026-10", 48864, 0], ["2026-11", 0, 46699], ["2026-12", 0, 47268])

function rec(basePriceIdr: number, recommendedPriceIdr: number, isBooked = false): DailyPriceRecommendation {
  return {
    date: "2026-11-01",
    dayOfWeek: "Minggu",
    dayOfWeekShort: "Min",
    dayNumber: 1,
    basePriceIdr,
    recommendedPriceIdr,
    isBooked,
    isHoliday: false,
    demandLevel: "Moderate",
    demandScore: 50,
    multipliers: {
      dayOfWeekFactor: 1,
      seasonalityFactor: 1,
      holidayFactor: 1,
      leadTimeFactor: 1,
      pacingFactor: 1,
      rawRecommendedPriceIdr: recommendedPriceIdr,
      clampedRecommendedPriceIdr: recommendedPriceIdr,
    },
    notes: [],
  }
}

describe("Airbnb monthly earnings (exact Airbnb figures)", () => {
  it("keeps the totals Airbnb reports", () => {
    const row = (slug: string, month: string) => getAirbnbEarnings(slug)!.months.find((r) => r.month === month)!
    expect(row("versatile-house-jagakarsa", "2026-10")).toMatchObject({ paid: 27914475, upcoming: 0 })
    const dec = row("versatile-house-jagakarsa", "2026-12")
    expect(dec.paid + dec.upcoming).toBe(29153555) // "Total (IDR)" column
    expect(row("skyline-luxury-orange-county-cikarang", "2026-12")).toMatchObject({ paid: 742875, upcoming: 1123386 })
    expect(getAirbnbEarnings("sky-house-tangerang")!.currency).toBe("JPY")
    expect(row("sky-house-tangerang", "2026-11").paid).toBe(47052)
  })

  it("covers consecutive months from January 2026 and converts JPY at the site rate", () => {
    Object.values(AIRBNB_MONTHLY_EARNINGS).forEach((e) =>
      e.months.forEach((row, i) => expect(row.month).toBe(new Date(Date.UTC(2026, i, 1)).toISOString().slice(0, 7)))
    )
    expect(toIdr(48864, "JPY")).toBe(48864 * JPY_TO_IDR)
    expect(toIdr(1000, "IDR")).toBe(1000)
  })

  it("has no export for a property without Airbnb data", () => {
    expect(getAirbnbEarnings("villa-putih-ciwidey")).toBeNull()
  })
})

describe("run-rate from Airbnb payouts", () => {
  it("averages Aug-Oct and locks Nov-Dec confirmed bookings (Versatile House)", () => {
    const r = computeAirbnbRunRate(VERSATILE, AS_OF, 60)
    expect(r.runRateMonths).toEqual(["Agu", "Sep", "Okt"])
    // (56,158,426 + 30,074,031 + 35,536,269) / 3
    expect(r.avgMonthlyIdr).toBe(40589575)
    expect(r.baselineHorizonIdr).toBe(81179150)
    expect(r.lockedMonths).toEqual(["Nov", "Des"])
    expect(r.lockedUpcomingIdr).toBe(14511973)
    expect(r.remainingToSellIdr).toBe(81179150 - 14511973)
  })

  it("handles Orange County and the JPY Sky House account", () => {
    const skyline = computeAirbnbRunRate(SKYLINE, AS_OF, 60)
    expect(skyline.avgMonthlyIdr).toBe(3135101) // 9,405,303 / 3
    expect(skyline.lockedUpcomingIdr).toBe(466459 + 579521)

    const sky = computeAirbnbRunRate(SKY_HOUSE, AS_OF, 60)
    expect(sky.fxRateIdr).toBe(JPY_TO_IDR)
    expect(sky.avgMonthlyIdr).toBe(5545015) // (62,680 + 46,885 + 48,864) JPY x 105 / 3
    expect(sky.lockedUpcomingIdr).toBe((46699 + 47268) * JPY_TO_IDR)
  })

  it("never counts the current month's upcoming as locked future revenue", () => {
    const r = computeAirbnbRunRate(VERSATILE, AS_OF, 60)
    expect(r.lockedMonths).not.toContain("Okt")
  })

  it("reports everything Airbnb still has to pay, like its Upcoming page", () => {
    const now = computeAirbnbRunRate(getAirbnbEarnings("versatile-house-jagakarsa")!, EXPORT_DAY, 30)
    expect(now.upcomingTotalIdr).toBe(35507838) // "Total upcoming earnings" on Airbnb, 24 Dec 2026
    expect(now.upcomingMonths).toEqual(["Des", "Jan", "Mar"])
    // Payouts due before this month have been paid by now, whatever the old export says.
    const february = computeAirbnbRunRate(getAirbnbEarnings("versatile-house-jagakarsa")!, new Date(2027, 1, 1), 30)
    expect(february.upcomingTotalIdr).toBe(3777633)
  })

  it("does not let locked bookings push the remainder below zero", () => {
    const r = computeAirbnbRunRate(SKY_HOUSE, AS_OF, 30)
    expect(r.remainingToSellIdr).toBeGreaterThanOrEqual(0)
  })
})

describe("Yield outlook", () => {
  it("lifts only the revenue still to sell, at half the open-night price uplift", () => {
    const earnings = VERSATILE
    // 60 nights: 10 booked, 50 open priced 20% above base
    const recs = [
      ...Array.from({ length: 10 }, () => rec(1900000, 1900000, true)),
      ...Array.from({ length: 50 }, () => rec(1900000, 2280000)),
    ]
    const o = computeYieldOutlook(recs, earnings, AS_OF)
    expect(o.bookedNights).toBe(10)
    expect(o.openNights).toBe(50)
    expect(o.priceUpliftPercent).toBe(20)

    const remaining = 81179150 - 14511973
    const lift = Math.round(remaining * 0.2 * YIELD_REALIZATION_FACTOR)
    expect(o.yieldLiftIdr).toBe(lift)
    expect(o.projectedHorizonIdr).toBe(14511973 + remaining + lift)
    expect(o.yieldLiftPercent).toBe(Number(((lift / 81179150) * 100).toFixed(1)))
  })

  it("adds no lift when dynamic prices average below the base price", () => {
    const o = computeYieldOutlook([rec(1000000, 900000)], VERSATILE, AS_OF)
    expect(o.priceUpliftPercent).toBe(-10)
    expect(o.yieldLiftIdr).toBe(0)
  })

  it("returns only the price uplift when there is no Airbnb export", () => {
    const o = computeYieldOutlook([rec(280000, 308000)], null, AS_OF)
    expect(o.airbnb).toBeNull()
    expect(o.yieldLiftIdr).toBeNull()
    expect(o.projectedHorizonIdr).toBeNull()
    expect(o.priceUpliftPercent).toBe(10)
  })

  it("is part of the dynamic pricing response and stays near the Airbnb run-rate", async () => {
    const result = await generateDynamicPricing("versatile-house-jagakarsa", "balanced", 30, EXPORT_DAY)
    const o = result.yieldOutlook
    expect(o.airbnb?.avgMonthlyIdr).toBe(23954670) // (27,914,475 + 14,795,981 + 29,153,555) / 3
    // The outlook starts from real payouts, not from every night sold.
    expect(o.projectedHorizonIdr!).toBeLessThan(result.projectedRevenueIdr)
    expect(o.projectedHorizonIdr!).toBeGreaterThanOrEqual(o.airbnb!.baselineHorizonIdr)
    expect(o.projectedHorizonIdr!).toBeLessThanOrEqual(o.airbnb!.baselineHorizonIdr * 1.5)

    const putih = await generateDynamicPricing("villa-putih-ciwidey", "balanced", 30, EXPORT_DAY)
    expect(putih.yieldOutlook.airbnb).toBeNull()
  })
})

describe("30-day calendar", () => {
  afterEach(() => setReservationsStore([]))

  const row = (id: string, checkIn: string, checkOut: string, status: Reservation["status"]) =>
    ({ id, propertyId: "villa-1", propertySlug: "versatile-house-jagakarsa", channel: "Airbnb", guestName: "x", checkIn, checkOut, status }) as Reservation

  it("covers 30 days by default, starting on the given day", async () => {
    const { recommendations, totalDays } = await generateDynamicPricing("versatile-house-jagakarsa", "balanced", undefined, EXPORT_DAY)
    expect(totalDays).toBe(30)
    expect(recommendations[0].date).toBe("2026-12-24")
    expect(recommendations[29].date).toBe("2027-01-22")
    expect(recommendations[0].dayOfWeek).toBe("Kamis")
  })

  it("starts on today's date in Jakarta, not the server's UTC date", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-24T18:00:00Z"), toFake: ["Date"] }) // 25 Dec, 01:00 WIB
    try {
      const { recommendations } = await generateDynamicPricing("versatile-house-jagakarsa")
      expect(recommendations[0].date).toBe("2026-12-25")
    } finally {
      vi.useRealTimers()
    }
  })

  it("counts guest nights and host-blocked nights separately", async () => {
    // Airbnb's Versatile House calendar on 24 Dec 2026.
    setReservationsStore([
      row("a", "2026-12-28", "2027-01-03", "Confirmed"),
      row("b", "2027-01-25", "2027-01-29", "Confirmed"),
      row("c", "2026-12-22", "2026-12-24", "Blocked"),
      row("d", "2026-12-25", "2026-12-28", "Blocked"),
      row("e", "2027-01-17", "2027-01-18", "Blocked"),
      row("f", "2027-01-01", "2027-01-02", "Blocked"), // overlaps a stay: the stay wins
      row("g", "2027-01-10", "2027-01-12", "Cancelled"),
    ])
    const { yieldOutlook: o, recommendations } = await generateDynamicPricing("versatile-house-jagakarsa", "balanced", 30, EXPORT_DAY)
    expect([o.bookedNights, o.blockedNights, o.openNights]).toEqual([6, 4, 20])
    expect(recommendations.filter((r) => r.isBlocked).map((r) => r.date)).toEqual(["2026-12-25", "2026-12-26", "2026-12-27", "2027-01-17"])
  })

  const pacing = async (...rows: Reservation[]) => {
    setReservationsStore(rows)
    const { recommendations } = await generateDynamicPricing("versatile-house-jagakarsa", "balanced", 30, EXPORT_DAY)
    return recommendations[0].multipliers.pacingFactor
  }

  it("raises prices for demand only when guests fill the coming 30 days", async () => {
    expect(await pacing(row("a", "2026-12-28", "2027-01-07", "Confirmed"))).toBe(1) // 10 nights
    expect(await pacing(row("a", "2026-12-28", "2027-01-08", "Confirmed"))).toBe(1.08) // 11 nights
    expect(await pacing(row("a", "2026-12-28", "2027-01-18", "Confirmed"))).toBe(1.15) // 21 nights
  })

  it("does not read host blocks, past stays or far-off stays as demand", async () => {
    expect(
      await pacing(
        row("blocked", "2026-12-24", "2027-01-20", "Blocked"),
        row("far-off block", "2027-12-19", "2028-12-24", "Blocked"),
        row("past", "2026-10-01", "2026-12-20", "Confirmed"),
        row("far-off", "2027-03-01", "2027-04-01", "Confirmed")
      )
    ).toBe(1)
  })

  it("knows next year's holidays when the calendar crosses New Year", async () => {
    const holiday = (date: string, localName: string) => ({ date, localName, name: localName, countryCode: "ID", fixed: true, global: true })
    const timestamp = Date.now()
    globalThis.__kinghouse_holidays_cache = {
      2026: { timestamp, data: [holiday("2026-12-25", "Hari Raya Natal")] },
      2027: { timestamp, data: [holiday("2027-01-01", "Tahun Baru Masehi")] },
    }
    try {
      const { recommendations } = await generateDynamicPricing("versatile-house-jagakarsa", "balanced", 30, EXPORT_DAY)
      const newYear = recommendations.find((r) => r.date === "2027-01-01")!
      expect(newYear.holidayName).toBe("Tahun Baru Masehi")
      expect(newYear.multipliers.holidayFactor).toBe(1.35)
    } finally {
      globalThis.__kinghouse_holidays_cache = undefined
    }
  })
})
