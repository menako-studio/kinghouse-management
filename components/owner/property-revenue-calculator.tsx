"use client"

import { useState, useMemo, useEffect, useRef } from "react"
import { ArrowRight } from "lucide-react"
import { useLocalization } from "@/lib/context/localization-context"
import { MANAGEMENT_FEES } from "@/lib/constants"
import { calculateRevenue } from "@/lib/owner/revenue"
import { SUBMARKET_BENCHMARKS } from "@/lib/pricing/benchmarks"
import { trackCalculatorOpen } from "@/lib/analytics"
import { SectionHeading } from "@/components/home/home-ui"
import { Reveal } from "@/components/home/reveal"
import { cn } from "@/lib/utils"
import { useOwnerService } from "./owner-service-context"
import { Select } from "@/components/ui/select"

interface SubmarketOption {
  key: string
  labelEn: string
  labelId: string
  area: string
  propertyTypeEn: string
  propertyTypeId: string
  defaultBedrooms: number
  benchmarkAdrIdr: number
  marketOccupancyPercent: number
  kinghouseOccupancyPercent: number
}

const SUBMARKET_OPTIONS: SubmarketOption[] = [
  {
    key: "versatile-house-jagakarsa",
    labelEn: "Jagakarsa, South Jakarta — Luxury Villa & Event Garden",
    labelId: "Jagakarsa, Jakarta Selatan — Luxury Villa & Event Garden",
    area: "Jagakarsa, Jakarta Selatan",
    propertyTypeEn: "Luxury Villa",
    propertyTypeId: "Villa Mewah",
    defaultBedrooms: 5,
    benchmarkAdrIdr: SUBMARKET_BENCHMARKS["versatile-house-jagakarsa"].avgCompetitorAdrIdr,
    marketOccupancyPercent: SUBMARKET_BENCHMARKS["versatile-house-jagakarsa"].marketOccupancyPercent,
    kinghouseOccupancyPercent: SUBMARKET_BENCHMARKS["versatile-house-jagakarsa"].kinghouseOccupancyPercent,
  },
  {
    key: "sky-house-tangerang",
    labelEn: "Alam Sutera / Pinang, Tangerang — Urban Transit Apartment",
    labelId: "Alam Sutera / Pinang, Tangerang — Apartemen Urban Transit",
    area: "Pinang, Kota Tangerang",
    propertyTypeEn: "Apartment",
    propertyTypeId: "Apartemen",
    defaultBedrooms: 1,
    benchmarkAdrIdr: SUBMARKET_BENCHMARKS["sky-house-tangerang"].avgCompetitorAdrIdr,
    marketOccupancyPercent: SUBMARKET_BENCHMARKS["sky-house-tangerang"].marketOccupancyPercent,
    kinghouseOccupancyPercent: SUBMARKET_BENCHMARKS["sky-house-tangerang"].kinghouseOccupancyPercent,
  },
  {
    key: "bright-airy-apartment-palmerah",
    labelEn: "Palmerah / Slipi, West Jakarta — Central Urban Studio",
    labelId: "Palmerah / Slipi, Jakarta Barat — Studio Urban Central",
    area: "Palmerah, Jakarta Barat",
    propertyTypeEn: "Studio Apartment",
    propertyTypeId: "Studio Apartemen",
    defaultBedrooms: 1,
    benchmarkAdrIdr: SUBMARKET_BENCHMARKS["bright-airy-apartment-palmerah"].avgCompetitorAdrIdr,
    marketOccupancyPercent: SUBMARKET_BENCHMARKS["bright-airy-apartment-palmerah"].marketOccupancyPercent,
    kinghouseOccupancyPercent: SUBMARKET_BENCHMARKS["bright-airy-apartment-palmerah"].kinghouseOccupancyPercent,
  },
  {
    key: "skyline-luxury-orange-county-cikarang",
    labelEn: "Cikarang Selatan, Bekasi — Expat Business Suite (Orange County)",
    labelId: "Cikarang Selatan, Bekasi — Suite Bisnis Ekspatriat (Orange County)",
    area: "Cikarang Selatan, Bekasi",
    propertyTypeEn: "Executive Suite",
    propertyTypeId: "Suite Eksekutif",
    defaultBedrooms: 1,
    benchmarkAdrIdr: SUBMARKET_BENCHMARKS["skyline-luxury-orange-county-cikarang"].avgCompetitorAdrIdr,
    marketOccupancyPercent: SUBMARKET_BENCHMARKS["skyline-luxury-orange-county-cikarang"].marketOccupancyPercent,
    kinghouseOccupancyPercent: SUBMARKET_BENCHMARKS["skyline-luxury-orange-county-cikarang"].kinghouseOccupancyPercent,
  },
  {
    key: "custom-jabodetabek",
    labelEn: "Other Greater Jakarta Enclave (Custom)",
    labelId: "Kawasan Lain di Jabodetabek (Kustom)",
    area: "Jabodetabek",
    propertyTypeEn: "Villa / Apartment",
    propertyTypeId: "Villa / Apartemen",
    defaultBedrooms: 2,
    benchmarkAdrIdr: 650000,
    marketOccupancyPercent: 52,
    kinghouseOccupancyPercent: 75,
  },
]

export function PropertyRevenueCalculator() {
  const { formatPrice, language, t, tc } = useLocalization()
  const { setService } = useOwnerService()
  const isId = language === "ID"

  // Input states
  const [selectedSubmarketKey, setSelectedSubmarketKey] = useState<string>("versatile-house-jagakarsa")
  const currentSubmarket = useMemo(() => {
    return SUBMARKET_OPTIONS.find((s) => s.key === selectedSubmarketKey) || SUBMARKET_OPTIONS[0]
  }, [selectedSubmarketKey])

  const [customAdrIdr, setCustomAdrIdr] = useState<number>(currentSubmarket.benchmarkAdrIdr)
  // Full Management fee follows the property type (apartment vs villa / 6+ bedrooms).
  const kindOf = (s: { propertyTypeEn: string }) => (/villa/i.test(s.propertyTypeEn) ? "villa" : "apartment")
  const [propertyKind, setPropertyKind] = useState<"apartment" | "villa">(kindOf(currentSubmarket))

  // Sync default values when changing submarket
  const handleSubmarketChange = (key: string) => {
    setSelectedSubmarketKey(key)
    const next = SUBMARKET_OPTIONS.find((s) => s.key === key)
    if (next) setPropertyKind(kindOf(next))
    const found = SUBMARKET_OPTIONS.find((s) => s.key === key)
    if (found) {
      setCustomAdrIdr(found.benchmarkAdrIdr)
    }
  }

  // One nightly rate drives every row (see lib/owner/revenue.ts).
  const result = useMemo(() => {
    const commissionPercent =
      propertyKind === "villa" ? MANAGEMENT_FEES.villaMaxPercent : MANAGEMENT_FEES.apartmentPercent
    return calculateRevenue({
      nightlyRateIdr: Math.max(150000, customAdrIdr),
      selfOccupancyPercent: currentSubmarket.marketOccupancyPercent,
      managedOccupancyPercent: currentSubmarket.kinghouseOccupancyPercent,
      feePercent: commissionPercent,
    })
  }, [customAdrIdr, currentSubmarket, propertyKind])

  const calculations = useMemo(() => ({
    baseAdr: result.nightlyRateIdr,
    selfOccupancyPercent: currentSubmarket.marketOccupancyPercent,
    selfNightsBooked: result.selfNights,
    selfGrossAnnual: result.selfGross,
    selfNetAnnual: result.selfNet,
    kinghouseOccupancyPercent: currentSubmarket.kinghouseOccupancyPercent,
    kinghouseNightsBooked: result.managedNights,
    kinghouseGrossAnnual: result.managedGross,
    kinghouseManagementFeeAnnual: result.managedFee,
    kinghouseNetAnnual: result.managedNet,
    kinghouseNetMonthly: result.managedNetMonthly,
    netAnnualLift: result.netLift,
    netMonthlyLift: Math.max(0, result.netLiftMonthly),
    percentageLift: Math.max(0, result.netLiftPercent),
    commissionPercent: result.feePercent,
  }), [result, currentSubmarket])

  // Fire calculator_open once, the first time the section scrolls into view.
  const sectionRef = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const el = sectionRef.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          trackCalculatorOpen({ submarket: selectedSubmarketKey })
          io.disconnect()
        }
      },
      { threshold: 0.3 }
    )
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const monthlyGross = Math.round(calculations.kinghouseGrossAnnual / 12)
  const monthlyFee = Math.round(calculations.kinghouseManagementFeeAnnual / 12)
  const monthlyNet = monthlyGross - monthlyFee

  const control =
    "min-h-[3.25rem] w-full rounded-xl border border-white/30 bg-white/[0.08] px-4 text-[1.0625rem] font-medium text-white transition-colors hover:bg-white/[0.13] aria-expanded:border-brand-gold-light [&_svg]:text-white"

  return (
    <section ref={sectionRef} id="calculator" className="scroll-mt-20 bg-brand-charcoal py-24 text-white lg:py-[7.5rem]">
      <div className="mx-auto grid max-w-[1240px] items-start gap-12 px-5 grid-cols-[minmax(0,1fr)] sm:px-12 lg:grid-cols-[5fr_6fr] lg:gap-[5.5rem]">
        <Reveal>
          <SectionHeading className="mb-6">{tc("What could your property earn?")}</SectionHeading>
          <p className="mb-10 max-w-[62ch] text-white/80">
            {tc("Enter the basics and see a monthly estimate after our fee. It is a projection, and we confirm the real rate after seeing the property.")}
          </p>

          <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
            <div>
              <span className="mb-2 block text-sm font-semibold text-white/85">{t("f.fee.calcType")}</span>
              <div className="grid grid-cols-2 rounded-xl border border-white/30 bg-white/[0.08] p-[3px]" role="group" aria-label={t("f.fee.calcType")}>
                {(["apartment", "villa"] as const).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    aria-pressed={propertyKind === kind}
                    onClick={() => setPropertyKind(kind)}
                    className={cn(
                      "min-h-[2.875rem] cursor-pointer rounded-[9px] text-[0.9375rem] font-semibold transition-colors",
                      propertyKind === kind ? "bg-brand-gold-light text-brand-charcoal" : "text-white/80 hover:text-white"
                    )}
                  >
                    {kind === "apartment" ? t("f.fee.calcApartment") : t("f.fee.calcVilla", { beds: MANAGEMENT_FEES.villaMinBedrooms })}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="calc-area" className="mb-2 block text-sm font-semibold text-white/85">
                {tc("Area")}
              </label>
              <Select id="calc-area" value={selectedSubmarketKey} onChange={(e) => handleSubmarketChange(e.target.value)} className={control}>
                {SUBMARKET_OPTIONS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {isId ? s.labelId : s.labelEn}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label htmlFor="calc-rate" className="mb-2 block text-sm font-semibold text-white/85">
                {tc("Nightly rate")}
              </label>
              <div className="flex items-center rounded-xl border border-white/30 bg-white/[0.08] focus-within:outline focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-brand-gold-light">
                <span className="pl-4 font-semibold text-white/70">Rp</span>
                <input
                  id="calc-rate"
                  inputMode="numeric"
                  autoComplete="off"
                  value={customAdrIdr ? customAdrIdr.toLocaleString("id-ID") : ""}
                  onChange={(e) => setCustomAdrIdr(Number(e.target.value.replace(/\D/g, "").slice(0, 9)) || 0)}
                  className="min-h-[3.25rem] w-full bg-transparent px-2.5 text-[1.0625rem] font-medium text-white outline-none"
                />
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <aside aria-live="polite" className="rounded-[26px] bg-brand-bone p-6 text-brand-charcoal shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)] sm:p-10 lg:sticky lg:top-8">
            <span className="text-sm font-semibold text-brand-warm-stone">{tc("Estimated monthly payout to you")}</span>
            <div className="mb-1.5 mt-2 whitespace-nowrap font-serif text-[2.75rem] font-medium leading-none sm:text-[clamp(2.875rem,5vw,4.5rem)]">
              {formatPrice(monthlyNet)}
            </div>
            <p className="mb-7 text-[0.9375rem] text-brand-warm-stone">
              {tc("Illustrative: {occ}% occupancy, {fee}% fee", {
                occ: calculations.kinghouseOccupancyPercent,
                fee: calculations.commissionPercent,
              })}
            </p>
            <dl className="border-t border-border-subtle">
              <div className="flex justify-between gap-4 border-b border-border-subtle py-3.5">
                <dt className="text-brand-warm-stone">{tc("Booking revenue")}</dt>
                <dd className="whitespace-nowrap font-semibold">{formatPrice(monthlyGross)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-border-subtle py-3.5">
                <dt className="text-brand-warm-stone">{tc("Kinghouse fee ({fee}%)", { fee: calculations.commissionPercent })}</dt>
                <dd className="whitespace-nowrap font-semibold">− {formatPrice(monthlyFee)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-border-subtle py-3.5">
                <dt className="text-brand-warm-stone">{tc("You receive")}</dt>
                <dd className="whitespace-nowrap text-xl font-semibold">{formatPrice(monthlyNet)}</dd>
              </div>
            </dl>
            <p className="my-5 text-sm text-brand-warm-stone">
              {tc("Before cleaning supplies, utilities and Airbnb's host fee. Past results do not guarantee future income.")}
            </p>
            <a
              href="#owner-form"
              onClick={() => setService("full-management")}
              className="group/c inline-flex min-h-[3.5rem] w-full items-center justify-center gap-2.5 rounded-full bg-brand-charcoal px-6 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-brand-brass active:scale-[.98]"
            >
              {tc("Get this checked for my property")}
              <ArrowRight className="h-[18px] w-[18px] transition-transform duration-300 group-hover/c:translate-x-[3px]" aria-hidden="true" />
            </a>
          </aside>
        </Reveal>
      </div>
    </section>
  )
}
