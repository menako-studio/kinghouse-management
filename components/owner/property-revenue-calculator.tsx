"use client"

import { useState, useMemo, useEffect, useRef } from "react"
import {
  TrendingUp,
  Sparkles,
  Building2,
  Printer,
  MessageSquare,
} from "lucide-react"
import { useLocalization } from "@/lib/context/localization-context"
import { MANAGEMENT_FEES } from "@/lib/constants"
import { calculateRevenue } from "@/lib/owner/revenue"
import { SUBMARKET_BENCHMARKS } from "@/lib/pricing/benchmarks"
import { trackWhatsAppClick, trackCalculatorOpen } from "@/lib/analytics"
import { Button } from "@/components/ui/button"
import { whatsappBase } from "@/lib/funnel/whatsapp"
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
  const { formatPrice, language, t } = useLocalization()
  const isId = language === "ID"

  // Input states
  const [selectedSubmarketKey, setSelectedSubmarketKey] = useState<string>("versatile-house-jagakarsa")
  const currentSubmarket = useMemo(() => {
    return SUBMARKET_OPTIONS.find((s) => s.key === selectedSubmarketKey) || SUBMARKET_OPTIONS[0]
  }, [selectedSubmarketKey])

  const [bedrooms, setBedrooms] = useState<number>(currentSubmarket.defaultBedrooms)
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
      setBedrooms(found.defaultBedrooms)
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

  // Pre-filled WhatsApp consultation message (bilingual)
  const whatsappUrl = useMemo(() => {
    const propertyType = isId ? currentSubmarket.propertyTypeId : currentSubmarket.propertyTypeEn
    const message = isId
      ? `Halo Kinghouse Management, saya ingin konsultasi hasil simulasi proyeksi yield & pendapatan properti saya:
- Lokasi: ${currentSubmarket.area}
- Tipe/Kamar: ${bedrooms} Bedroom (${propertyType})
- Estimasi ADR: ${formatPrice(calculations.baseAdr)} / malam
- Hasil Proyeksi Net Kinghouse: ${formatPrice(calculations.kinghouseNetMonthly)} / bulan (Surplus +${formatPrice(calculations.netMonthlyLift)}/bln)
- Fee: ${calculations.commissionPercent}% (estimasi, final disepakati per properti)

Mohon informasi jadwal audit fisik & onboarding properti saya. Terima kasih!`
      : `Hello Kinghouse Management, I would like to discuss my property revenue simulation audit:
- Location: ${currentSubmarket.area}
- Type/Bedrooms: ${bedrooms} Bedroom (${propertyType})
- Estimated ADR: ${formatPrice(calculations.baseAdr)} / night
- Projected Net Monthly Payout: ${formatPrice(calculations.kinghouseNetMonthly)} / month (Surplus +${formatPrice(calculations.netMonthlyLift)}/mo)
- Fee: ${calculations.commissionPercent}% (estimate, final rate agreed per property)

Please provide information on scheduling a complimentary physical audit and onboarding timeline. Thank you!`

    return `${whatsappBase("OWNER")}?text=${encodeURIComponent(message)}`
  }, [isId, currentSubmarket, bedrooms, calculations, formatPrice])

  const handlePrintAudit = () => {
    window.print()
  }

  return (
    <section ref={sectionRef} id="calculator" className="section-macro-spacing bg-[#FAF7F1] relative border-y border-brand-sandstone/30 select-none">
      <div className="mx-auto max-w-7xl px-6 lg:px-12 space-y-12">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center space-x-2 rounded-full bg-brand-charcoal/5 px-3.5 py-1 text-xs font-semibold text-[#6B4B2A] border border-[#6B4B2A]/20">
            <Sparkles className="h-3.5 w-3.5 text-brand-gold" />
            <span className="uppercase tracking-widest text-xs">
              {isId ? "Simulator Pendapatan Standar AirDNA" : "AirDNA-Grade Revenue Simulator"}
            </span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl text-brand-charcoal font-normal tracking-tight">
            {isId
              ? "Hitung Potensi Pendapatan Bersih Properti Anda"
              : "Calculate Your Property's Net Revenue Potential"}
          </h2>
          <p className="text-sm sm:text-base text-brand-warm-stone max-w-2xl mx-auto leading-relaxed">
            {isId
              ? "Berdasarkan benchmark empiris submarket Jabodetabek dan algoritma Dynamic Pricing Kinghouse. Bandingkan hasil jika dikelola mandiri vs dikelola profesional."
              : "Based on empirical Greater Jakarta submarket benchmarks and Kinghouse dynamic pricing algorithms. Compare self-managed yields vs professional institutional co-hosting."}
          </p>
        </div>

        {/* Simulator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls Column (Left, 5 Cols) */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle shadow-[0_10px_35px_rgba(0,0,0,0.03)] space-y-6">
            <div className="border-b border-border-subtle pb-4">
              <h3 className="font-serif text-xl text-brand-charcoal flex items-center gap-2">
                <Building2 className="h-5 w-5 text-brand-gold" />
                {isId ? "Parameter Properti Anda" : "Your Property Parameters"}
              </h3>
              <p className="text-xs text-brand-warm-stone mt-1">
                {isId
                  ? "Pilih lokasi dan karakteristik unit Anda untuk kalkulasi akurat."
                  : "Select your asset location and specifications for an accurate projection."}
              </p>
            </div>

            {/* Submarket Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-brand-charcoal block">
                {isId ? "Lokasi / Submarket Jabodetabek" : "Location / Greater Jakarta Submarket"}
              </label>
              <Select
                aria-label={isId ? "Lokasi / Submarket Jabodetabek" : "Location / Greater Jakarta Submarket"}
                value={selectedSubmarketKey}
                onChange={(e) => handleSubmarketChange(e.target.value)}
                className="w-full rounded-xl border border-brand-sandstone/40 bg-[#FAF7F1] px-3.5 py-2.5 text-xs sm:text-sm text-brand-charcoal focus:outline-hidden focus:ring-2 focus:ring-brand-gold/30"
              >
                {SUBMARKET_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {isId ? opt.labelId : opt.labelEn}
                  </option>
                ))}
              </Select>
            </div>

            {/* Apartment presets */}
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-charcoal block">
                {isId ? "Preset Apartemen" : "Apartment presets"}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { key: "bright-airy-apartment-palmerah", beds: 1, en: "Studio apartment", id: "Apartemen studio" },
                  { key: "custom-jabodetabek", beds: 2, en: "2-bedroom apartment", id: "Apartemen 2 kamar" },
                ].map((preset) => {
                  const active = selectedSubmarketKey === preset.key && bedrooms === preset.beds
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        handleSubmarketChange(preset.key)
                        setBedrooms(preset.beds)
                        setPropertyKind("apartment")
                      }}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                        active
                          ? "border-brand-charcoal bg-brand-charcoal text-white"
                          : "border-brand-sandstone/40 bg-[#FAF7F1] text-brand-charcoal hover:border-brand-gold"
                      }`}
                    >
                      {isId ? preset.id : preset.en}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Bedrooms and Custom ADR */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-brand-charcoal block">
                  {isId ? "Jumlah Kamar Tidur" : "Bedrooms"}
                </label>
                <Select
                  aria-label={isId ? "Jumlah Kamar Tidur" : "Bedrooms"}
                  value={bedrooms}
                  onChange={(e) => setBedrooms(Number(e.target.value))}
                  className="w-full rounded-xl border border-brand-sandstone/40 bg-[#FAF7F1] px-3.5 py-2.5 text-xs sm:text-sm text-brand-charcoal focus:outline-hidden focus:ring-2 focus:ring-brand-gold/30"
                >
                  <option value={1}>{isId ? "1 Kamar (Studio / Suite)" : "1 Bedroom (Studio / Suite)"}</option>
                  <option value={2}>{isId ? "2 Kamar Tidur" : "2 Bedrooms"}</option>
                  <option value={3}>{isId ? "3 Kamar Tidur" : "3 Bedrooms"}</option>
                  <option value={4}>{isId ? "4 Kamar Tidur" : "4 Bedrooms"}</option>
                  <option value={5}>{isId ? "5+ Kamar Tidur (Luxury Villa)" : "5+ Bedrooms (Luxury Villa)"}</option>
                </Select>
              </div>

              <div className="space-y-2">
                <label htmlFor="calc-nightly-rate" className="text-xs font-semibold uppercase tracking-wider text-brand-charcoal block">
                  {isId ? "Harga Sewa / Malam (IDR)" : "Nightly Base Rate (IDR)"}
                </label>
                <input
                  aria-label={isId ? "Harga Sewa / Malam (IDR)" : "Nightly Base Rate (IDR)"}
                  id="calc-nightly-rate"
                  inputMode="numeric"
                  type="number"
                  step={50000}
                  min={100000}
                  value={customAdrIdr}
                  onChange={(e) => setCustomAdrIdr(Number(e.target.value))}
                  className="min-h-11 w-full rounded-xl border border-brand-sandstone/40 bg-[#FAF7F1] px-3.5 py-2 text-xs sm:text-sm text-brand-charcoal focus:outline-hidden focus:ring-2 focus:ring-brand-gold/30 font-medium"
                />
              </div>
            </div>

            {/* Management fee by property type */}
            <div className="space-y-2 pt-2 border-t border-border-subtle">
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-charcoal block">{t("f.fee.calcType")}</span>
              <div className="grid grid-cols-2 gap-3">
                {(["apartment", "villa"] as const).map((kind) => {
                  const active = propertyKind === kind
                  return (
                    <button
                      key={kind}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setPropertyKind(kind)}
                      className={`p-3 rounded-xl text-left border transition-all ${
                        active
                          ? "bg-brand-charcoal text-white border-brand-charcoal shadow-sm"
                          : "bg-[#FAF7F1] text-brand-charcoal border-brand-sandstone/40 hover:border-brand-gold"
                      }`}
                    >
                      <span className="block text-sm font-bold">
                        {kind === "apartment"
                          ? `${MANAGEMENT_FEES.apartmentPercent}%`
                          : `${MANAGEMENT_FEES.villaMinPercent}–${MANAGEMENT_FEES.villaMaxPercent}%`}
                      </span>
                      <span className={`block text-xs ${active ? "text-white/75" : "text-brand-warm-stone"}`}>
                        {kind === "apartment"
                          ? t("f.fee.calcApartment")
                          : t("f.fee.calcVilla", { beds: MANAGEMENT_FEES.villaMinBedrooms })}
                      </span>
                    </button>
                  )
                })}
              </div>
              <p className="text-xs text-brand-warm-stone">{t("f.fee.calcAssumption", { pct: calculations.commissionPercent })}</p>
            </div>
          </div>

          {/* Results Column (Right, 7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Primary Net Yield Card */}
            <div className="bg-brand-charcoal text-white rounded-3xl p-6 sm:p-10 shadow-[0_20px_50px_rgba(35,31,26,0.2)] border border-brand-sandstone/30 relative overflow-hidden">
              {/* Background Ambient Glow */}
              <div className="absolute top-0 right-0 w-80 h-80 bg-brand-gold/15 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 space-y-8">
                {/* Header Badge */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center rounded-full bg-brand-gold/20 px-3 py-1 text-xs font-semibold text-[#EFE2CE] border border-brand-gold/30">
                    <TrendingUp className="mr-1.5 h-3.5 w-3.5 text-brand-gold" />
                    {isId ? "Proyeksi Kenaikan Laba Bersih Owner" : "Projected Net Owner Yield Lift"}
                  </span>
                  <span className="text-xs text-brand-sandstone font-mono">
                    Audit: {currentSubmarket.area}
                  </span>
                </div>

                {/* Big Net Monthly Display */}
                <div className="space-y-2">
                  <span className="text-xs uppercase tracking-widest text-white/60 block">
                    {isId ? "Estimasi Transferan Bersih ke Rekening Anda" : "Estimated Net Monthly Payout to Your Bank Account"}
                  </span>
                  <div className="flex items-baseline space-x-3">
                    <span className="font-serif text-3xl sm:text-5xl text-white font-normal">
                      {formatPrice(calculations.kinghouseNetMonthly)}
                    </span>
                    <span className="text-sm sm:text-base text-brand-sandstone font-light">
                      {isId ? "/ bulan" : "/ month"}
                    </span>
                  </div>
                  <div className="inline-flex items-center text-xs font-semibold text-[#4ADE80] bg-[#4ADE80]/10 px-3 py-1 rounded-full border border-[#4ADE80]/20">
                    {isId
                      ? `+${formatPrice(calculations.netMonthlyLift)}/bulan lebih tinggi (+${calculations.percentageLift}% kenaikan bersih)`
                      : `+${formatPrice(calculations.netMonthlyLift)}/month higher (+${calculations.percentageLift}% Net Lift)`}
                  </div>
                </div>

                {/* Comparison Bar: Self vs Kinghouse */}
                <div className="space-y-4 pt-6 border-t border-white/10">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-white/70">
                        {isId ? "Okupansi Rata-Rata Kelola Mandiri:" : "Self-Managed Average Occupancy:"}
                      </span>
                      <span className="font-mono text-white/80">
                        {calculations.selfOccupancyPercent}% ({calculations.selfNightsBooked} {isId ? "malam/thn" : "nights/yr"})
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-white/40 rounded-full transition-all duration-500"
                        style={{ width: `${calculations.selfOccupancyPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-brand-sandstone font-semibold">
                        {isId ? "Okupansi Bersama Kinghouse Dynamic Yield:" : "Occupancy with Kinghouse Dynamic Yield:"}
                      </span>
                      <span className="font-mono text-brand-sandstone font-bold">
                        {calculations.kinghouseOccupancyPercent}% ({calculations.kinghouseNightsBooked} {isId ? "malam/thn" : "nights/yr"})
                      </span>
                    </div>
                    <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-brand-gold to-[#EFE2CE] rounded-full transition-all duration-500 shadow-[0_0_12px_rgba(184,147,76,0.5)]"
                        style={{ width: `${calculations.kinghouseOccupancyPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Annual Financial Table */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-wider text-white/50 block">
                      {isId ? "Omset Kotor Tahunan" : "Annual Gross Booking"}
                    </span>
                    <span className="text-sm sm:text-base font-semibold text-white block">
                      {formatPrice(calculations.kinghouseGrossAnnual)}
                    </span>
                    <span className="text-xs text-white/70 line-through">
                      {formatPrice(calculations.selfGrossAnnual)} ({isId ? "Mandiri" : "Self"})
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-wider text-white/50 block">
                      {isId ? `Fee Kinghouse (${calculations.commissionPercent}%)` : `Kinghouse Fee (${calculations.commissionPercent}%)`}
                    </span>
                    <span className="text-sm sm:text-base font-semibold text-brand-sandstone block">
                      {formatPrice(calculations.kinghouseManagementFeeAnnual)}
                    </span>
                    <span className="text-xs text-white/50">
                      {isId ? "Tanpa Biaya Tersembunyi" : "Zero Hidden Markups"}
                    </span>
                  </div>

                  <div className="space-y-1 col-span-2 sm:col-span-1">
                    <span className="text-xs uppercase tracking-wider text-[#4ADE80] font-semibold block">
                      {isId ? "Total Surplus Bersih / Thn" : "Net Annual Surplus"}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-[#4ADE80] block">
                      {calculations.netAnnualLift >= 0 ? "+" : "−"}{formatPrice(Math.abs(calculations.netAnnualLift))}
                    </span>
                    <span className="text-xs text-[#4ADE80]/80">
                      {isId ? "Surplus di atas kelola sendiri" : "Surplus above self-management"}
                    </span>
                  </div>
                </div>

                {/* Step-by-step working: one rate in every row */}
                <details className="rounded-xl border border-white/10 bg-white/5 p-4 text-xs text-white/80" open>
                  <summary className="cursor-pointer text-xs font-bold uppercase tracking-wider text-brand-sandstone">
                    {isId ? "Lihat perhitungan langkah demi langkah" : "See the step-by-step calculation"}
                  </summary>
                  <ol className="mt-3 space-y-2 font-mono leading-relaxed">
                    <li>
                      1. {isId ? "Tarif per malam (sama di semua baris)" : "Nightly rate (same in every row)"}: {formatPrice(result.nightlyRateIdr)}
                    </li>
                    <li>
                      2. {isId ? "Kelola sendiri" : "Self-managed"}: {result.selfNights} {isId ? "malam" : "nights"} × {formatPrice(result.nightlyRateIdr)} = {formatPrice(result.selfGross)}{" "}
                      → {isId ? "setelah" : "after"} {result.selfCostPercent}% {isId ? "biaya OTA & kebersihan" : "OTA & cleaning costs"} = {formatPrice(result.selfNet)}
                    </li>
                    <li>
                      3. Kinghouse: {result.managedNights} {isId ? "malam" : "nights"} × {formatPrice(result.nightlyRateIdr)} = {formatPrice(result.managedGross)}
                    </li>
                    <li>
                      4. {isId ? "Fee" : "Fee"} {result.feePercent}% × {formatPrice(result.managedGross)} = {formatPrice(result.managedFee)} → {isId ? "bersih" : "net"} {formatPrice(result.managedNet)}
                    </li>
                    <li>
                      5. {isId ? "Selisih" : "Difference"}: {formatPrice(result.managedNet)} − {formatPrice(result.selfNet)} = {result.netLift >= 0 ? "+" : "−"}{formatPrice(Math.abs(result.netLift))} / {isId ? "tahun" : "year"}
                    </li>
                  </ol>
                  <p className="mt-3 text-white/60">
                    {isId
                      ? "Proyeksi memakai tarif yang sama untuk kedua skenario; perbedaannya hanya pada okupansi dan fee. Ini estimasi, bukan jaminan."
                      : "The projection uses the same rate in both scenarios; the only differences are occupancy and fee. It is an estimate, not a guarantee."}
                  </p>
                </details>

                {/* Dynamic Pricing Engine Explainer Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-white/80">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-xs font-bold text-brand-sandstone block">
                      ✦ {isId ? "Lonjakan Akhir Pekan" : "Weekend Surge"}
                    </span>
                    <p className="text-xs text-white/70 leading-snug">
                      {isId
                        ? "Naik otomatis +25% s/d +35% saat Jumat-Minggu tanpa sepi peminat."
                        : "Automated +25% to +35% weekend rate surge capitalizing on high leisure demand."}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-xs font-bold text-brand-sandstone block">
                      ✦ {isId ? "Libur Nasional" : "National Holidays"}
                    </span>
                    <p className="text-xs text-white/70 leading-snug">
                      {isId
                        ? "Lonjakan rate +40% di long weekend & peak holiday resmi Indonesia."
                        : "Up to +40% rate surge during Indonesian long weekends & peak holiday seasons."}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-xs font-bold text-brand-sandstone block">
                      ✦ {isId ? "0% Fee OTA Direct" : "0% Platform Fee Direct"}
                    </span>
                    <p className="text-xs text-white/70 leading-snug">
                      {isId
                        ? "Direct booking lewat SEO Google Kinghouse menghemat potongan komisi platform."
                        : "Direct bookings via Kinghouse Google SEO eliminate 15% platform service cuts."}
                    </p>
                  </div>
                </div>

                {/* Conversion Action Buttons */}
                <div className="flex flex-col items-stretch gap-3 pt-4 xl:flex-row xl:items-center">
                  <Button
                    size="lg"
                    asChild
                    className="h-auto min-h-14 flex-1 whitespace-normal border-none bg-white px-6 py-3 text-base font-semibold text-brand-charcoal shadow-xl hover:bg-[#FAF7F1] hover:text-black"
                  >
                    <a
                      href={whatsappUrl}
                      data-wa-direct
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackWhatsAppClick({ source: "revenue_calculator", context: selectedSubmarketKey })}
                    >
                      <MessageSquare className="mr-2 h-4 w-4 text-[#25D366]" />
                      {isId ? "Minta audit gratis via WhatsApp" : "Get my free audit on WhatsApp"}
                    </a>
                  </Button>

                  <Button
                    size="lg"
                    variant="outlineLight"
                    onClick={handlePrintAudit}
                    className="h-auto min-h-14 whitespace-normal border-white/25 px-6 py-3 text-base font-semibold text-white hover:bg-white/10"
                  >
                    <Printer className="mr-2 h-4 w-4 text-brand-sandstone" />
                    {isId ? "Cetak (A4)" : "Print (A4)"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
