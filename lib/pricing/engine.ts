import { CURATED_VILLAS } from "@/lib/data"
import { getReservationsStore } from "@/lib/erp/store"
import { getIndonesianHolidays, isDateHoliday } from "./holidays"
import { getPriceOverride, getPropertyRuleOverrides } from "./store"
import { SUBMARKET_BENCHMARKS } from "./benchmarks"
import { computeYieldOutlook } from "./yield"
import { getAirbnbEarnings } from "@/lib/earnings/airbnb-monthly"
import {
  PricingStrategy,
  PricingRuleConfig,
  DailyPriceRecommendation,
  DynamicPricingResponse,
  MarketDemandLevel,
  MultiplierBreakdown,
} from "./types"

const DAY_NAMES_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"]
const DAY_NAMES_SHORT_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"]

export { SUBMARKET_BENCHMARKS }


/**
 * Returns default pricing rules for a property, merged with any customized admin rules
 */
export function getPricingRules(propertySlug: string, strategy: PricingStrategy = "balanced"): PricingRuleConfig {
  const villa = CURATED_VILLAS.find((v) => v.slug === propertySlug || v.id === propertySlug)
  const basePriceIdr = villa ? villa.price.idr : 500000
  const submarket = SUBMARKET_BENCHMARKS[propertySlug] || SUBMARKET_BENCHMARKS["versatile-house-jagakarsa"]

  const defaultFloor = Math.round((basePriceIdr * (strategy === "conservative" ? 0.65 : 0.75)) / 10000) * 10000
  const defaultCeiling = Math.round((basePriceIdr * (strategy === "aggressive" ? 2.4 : 2.0)) / 10000) * 10000

  const defaultWeekendSurge = submarket.propertyCategory === "business-apartment" ? 0 : strategy === "aggressive" ? 35 : strategy === "conservative" ? 20 : 28
  const defaultLastMinuteDiscount = strategy === "conservative" ? 22 : strategy === "aggressive" ? 10 : 15
  const defaultFarOutPremium = strategy === "aggressive" ? 20 : 15
  const defaultHolidaySurge = strategy === "aggressive" ? 45 : strategy === "conservative" ? 25 : 35

  const baseConfig: PricingRuleConfig = {
    propertySlug,
    basePriceIdr,
    minPriceIdr: defaultFloor,
    maxPriceIdr: defaultCeiling,
    weekendSurgePercent: defaultWeekendSurge,
    lastMinuteDiscountPercent: defaultLastMinuteDiscount,
    farOutPremiumPercent: defaultFarOutPremium,
    holidaySurgePercent: defaultHolidaySurge,
    strategy,
  }

  const customOverrides = getPropertyRuleOverrides(propertySlug)
  if (customOverrides) {
    return {
      ...baseConfig,
      ...customOverrides,
      strategy, // keep current strategy selection
    }
  }

  return baseConfig
}

/**
 * Calculates day of week multiplier based on property category & day
 */
export function calculateDowMultiplier(
  dayOfWeek: number, // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  category: "luxury-villa" | "business-apartment" | "urban-transit",
  weekendSurgePercent: number
): number {
  const surgeFactor = 1 + weekendSurgePercent / 100

  if (category === "business-apartment") {
    // Cikarang industrial pattern: Weekdays Monday-Thursday are peak, weekends are quiet
    switch (dayOfWeek) {
      case 1: // Mon
      case 2: // Tue
      case 3: // Wed
      case 4: // Thu
        return 1.12
      case 5: // Fri
        return 1.0
      case 6: // Sat
        return 0.90
      case 0: // Sun
        return 0.92
      default:
        return 1.0
    }
  }

  if (category === "luxury-villa") {
    // Jagakarsa group staycation: Friday & Saturday are high peak surges
    switch (dayOfWeek) {
      case 5: // Friday
        return 1 + (weekendSurgePercent * 0.8) / 100
      case 6: // Saturday
        return surgeFactor
      case 0: // Sunday
        return 1 + (weekendSurgePercent * 0.35) / 100
      case 4: // Thursday
        return 1.0
      default: // Mon-Wed
        return 0.95
    }
  }

  // urban-transit (Alam Sutera, Palmerah)
  switch (dayOfWeek) {
    case 5: // Friday
      return 1 + (weekendSurgePercent * 0.7) / 100
    case 6: // Saturday
      return surgeFactor
    case 0: // Sunday
      return 1.05
    default:
      return 0.97
  }
}

/**
 * Calculates seasonality multiplier for Indonesia
 */
export function calculateSeasonalityMultiplier(month: number): number {
  // 0-indexed month: 5 = June, 6 = July (School holiday), 11 = December, 0 = January (New year peak)
  if (month === 11 || month === 0) {
    return 1.20 // Year-end peak season
  }
  if (month === 5 || month === 6) {
    return 1.15 // Mid-year school holidays
  }
  return 1.0
}

/**
 * Calculates lead time multiplier (urgency curve)
 */
export function calculateLeadTimeMultiplier(
  daysUntilCheckIn: number,
  lastMinuteDiscountPercent: number,
  farOutPremiumPercent: number
): number {
  if (daysUntilCheckIn <= 2) {
    // Last minute fire sale to prevent zero-occupancy night
    return Math.max(0.75, 1 - lastMinuteDiscountPercent / 100)
  }
  if (daysUntilCheckIn <= 14) {
    // Sweet spot target booking window
    return 1.0
  }
  if (daysUntilCheckIn <= 45) {
    return 1.05
  }
  // Far out booking (>60 days)
  return 1 + farOutPremiumPercent / 100
}

/** Today's calendar date in Jakarta (Vercel runs in UTC, 7 hours behind). */
function jakartaToday(): Date {
  const [y, m, d] = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }).split("-").map(Number)
  return new Date(y, m - 1, d)
}

/**
 * Generates 30-day dynamic pricing recommendations and the revenue outlook
 * anchored to Airbnb payouts. `asOf` is the first day of the horizon (its
 * year/month/day are used); by default today in Jakarta.
 */
export async function generateDynamicPricing(
  propertySlug: string,
  strategy: PricingStrategy = "balanced",
  horizonDays: number = 30,
  asOf: Date = jakartaToday()
): Promise<DynamicPricingResponse> {
  const villa = CURATED_VILLAS.find((v) => v.slug === propertySlug || v.id === propertySlug) || CURATED_VILLAS[0]
  const submarket = SUBMARKET_BENCHMARKS[villa.slug] || SUBMARKET_BENCHMARKS["versatile-house-jagakarsa"]
  const rules = getPricingRules(villa.slug, strategy)

  // UTC midnight, so the date keys below never shift with the server's time zone.
  const today = new Date(Date.UTC(asOf.getFullYear(), asOf.getMonth(), asOf.getDate()))
  const lastDay = new Date(today)
  lastDay.setUTCDate(today.getUTCDate() + horizonDays - 1)

  // Fetch actual Indonesian public holidays, for both years when the horizon crosses New Year
  const years = [...new Set([today.getUTCFullYear(), lastDay.getUTCFullYear()])]
  const holidays = (await Promise.all(years.map((y) => getIndonesianHolidays(y)))).flat()

  // Fetch actual reservations from store
  const allReservations = getReservationsStore()
  const propertyReservations = allReservations.filter(
    (r) => (r.propertySlug === villa.slug || r.propertyId === villa.id) && r.status !== "Cancelled"
  )

  // Map of booked dates from real iCal
  const bookedDatesMap = new Map<string, { channel: string; isBlocked: boolean }>()
  propertyReservations.forEach((r) => {
    const start = new Date(r.checkIn)
    const end = new Date(r.checkOut)
    for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
      const dateKey = d.toISOString().split("T")[0]
      const isBlocked = r.status === "Blocked"
      // A guest stay wins over a block on the same night.
      if (!isBlocked || !bookedDatesMap.has(dateKey)) bookedDatesMap.set(dateKey, { channel: r.channel, isBlocked })
    }
  })

  // Demand: the share of the horizon guests have booked. Host blocks and nights
  // outside the horizon say nothing about how fast these nights sell.
  const firstKey = today.toISOString().split("T")[0]
  const lastKey = lastDay.toISOString().split("T")[0]
  const guestNights = [...bookedDatesMap].filter(([date, b]) => !b.isBlocked && date >= firstKey && date <= lastKey).length
  const guestShare = guestNights / horizonDays
  const pacingFactor = guestShare > 2 / 3 ? 1.15 : guestShare > 1 / 3 ? 1.08 : 1.0

  const recommendations: DailyPriceRecommendation[] = []

  let bookedCount = 0
  let totalProjectedRev = 0
  let baselineRev = 0

  for (let i = 0; i < horizonDays; i++) {
    const targetDate = new Date(today)
    targetDate.setUTCDate(today.getUTCDate() + i)

    const dateStr = targetDate.toISOString().split("T")[0]
    const dayOfWeek = targetDate.getUTCDay()
    const month = targetDate.getUTCMonth()
    const dayNumber = targetDate.getUTCDate()

    // 1. Holiday detection
    const holidayInfo = isDateHoliday(dateStr, holidays)

    // 2. Multipliers
    const dowFactor = calculateDowMultiplier(dayOfWeek, submarket.propertyCategory, rules.weekendSurgePercent)
    const seasonalityFactor = calculateSeasonalityMultiplier(month)
    const holidayFactor = holidayInfo.isHoliday
      ? 1 + rules.holidaySurgePercent / 100
      : holidayInfo.isLongWeekend
      ? 1 + (rules.holidaySurgePercent * 0.6) / 100
      : 1.0
    const leadTimeFactor = calculateLeadTimeMultiplier(i, rules.lastMinuteDiscountPercent, rules.farOutPremiumPercent)

    // Raw price before guardrails
    const combinedMultiplier = dowFactor * seasonalityFactor * holidayFactor * leadTimeFactor * pacingFactor
    const rawPrice = Math.round((rules.basePriceIdr * combinedMultiplier) / 10000) * 10000

    // Clamp between Floor and Ceiling
    const clampedPrice = Math.min(rules.maxPriceIdr, Math.max(rules.minPriceIdr, rawPrice))

    // Check for custom manual admin override
    const manualOverride = getPriceOverride(villa.slug, dateStr)
    const finalPrice = manualOverride ? manualOverride.overridePriceIdr : clampedPrice

    const isBooked = bookedDatesMap.has(dateStr)
    const bookingInfo = bookedDatesMap.get(dateStr)
    if (isBooked) bookedCount++

    // Determine demand score (0-100) and label
    let demandScore = Math.round(50 * combinedMultiplier)
    demandScore = Math.min(99, Math.max(25, demandScore))

    let demandLevel: MarketDemandLevel = "Moderate"
    if (demandScore >= 80) demandLevel = "Peak Surge"
    else if (demandScore >= 65) demandLevel = "High"
    else if (demandScore <= 40) demandLevel = "Low"

    const notes: string[] = []
    if (holidayInfo.isHoliday) notes.push(`Libur: ${holidayInfo.holidayName}`)
    else if (holidayInfo.isLongWeekend) notes.push("Long weekend")

    if (dayOfWeek === 5 || dayOfWeek === 6) {
      if (submarket.propertyCategory !== "business-apartment") notes.push("Akhir pekan")
    }
    if (i <= 2 && !isBooked) notes.push("Diskon mendadak")
    if (i > 45) notes.push("Pesan jauh hari")
    if (manualOverride) notes.push(`Harga manual: Rp ${manualOverride.overridePriceIdr.toLocaleString("id-ID")}`)

    const multipliers: MultiplierBreakdown = {
      dayOfWeekFactor: Number(dowFactor.toFixed(2)),
      seasonalityFactor: Number(seasonalityFactor.toFixed(2)),
      holidayFactor: Number(holidayFactor.toFixed(2)),
      leadTimeFactor: Number(leadTimeFactor.toFixed(2)),
      pacingFactor: Number(pacingFactor.toFixed(2)),
      rawRecommendedPriceIdr: rawPrice,
      clampedRecommendedPriceIdr: clampedPrice,
    }

    recommendations.push({
      date: dateStr,
      dayOfWeek: DAY_NAMES_ID[dayOfWeek],
      dayOfWeekShort: DAY_NAMES_SHORT_ID[dayOfWeek],
      dayNumber,
      basePriceIdr: rules.basePriceIdr,
      recommendedPriceIdr: finalPrice,
      overridePriceIdr: manualOverride?.overridePriceIdr,
      isBooked,
      isBlocked: bookingInfo?.isBlocked,
      bookingChannel: bookingInfo?.channel,
      isHoliday: holidayInfo.isHoliday || holidayInfo.isLongWeekend,
      holidayName: holidayInfo.holidayName,
      demandLevel,
      demandScore,
      multipliers,
      notes,
    })

    baselineRev += rules.basePriceIdr
    totalProjectedRev += finalPrice
  }

  const overallScore = Math.round(
    recommendations.reduce((acc, r) => acc + r.demandScore, 0) / recommendations.length
  )

  // Sum of all recommended rates vs base rate, as if every night sold: kept for
  // the CSV/API, but the dashboard shows yieldOutlook, which starts from Airbnb payouts.
  const potentialRevenueLiftIdr = Math.max(0, totalProjectedRev - baselineRev)
  const yieldOutlook = computeYieldOutlook(recommendations, getAirbnbEarnings(villa.slug), asOf)

  return {
    propertySlug: villa.slug,
    propertyName: villa.name,
    submarket,
    strategy,
    rules,
    marketDemandScore: overallScore,
    overallDemandLevel: overallScore >= 75 ? "Peak Surge" : overallScore >= 60 ? "High" : "Moderate",
    totalDays: horizonDays,
    availableDays: horizonDays - bookedCount,
    bookedDays: bookedCount,
    projectedRevenueIdr: totalProjectedRev,
    potentialRevenueLiftIdr,
    yieldOutlook,
    recommendations,
    provenance: {
      calendarSource: `Airbnb Host iCal Feed (${propertyReservations.length} live bookings)`,
      holidaysSource: `Live Nager.Date ID API (${holidays.length} holidays)`,
      occupancySource: "Malam terpesan dari kalender iCal Airbnb / jumlah hari horizon",
      isRealData: true,
      syncedEventsCount: propertyReservations.length,
      lastSyncTimestamp: new Date().toISOString(),
    },
    lastUpdated: new Date().toISOString(),
  }
}
