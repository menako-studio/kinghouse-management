"use client"

import { useState, useEffect, useId, useRef } from "react"
import Image from "next/image"
import { Download, RefreshCw, SlidersHorizontal, X } from "lucide-react"
import { CURATED_VILLAS } from "@/lib/data"
import { useNotifications } from "@/components/dashboard/notification-context"
import { DynamicPricingResponse, PricingStrategy, DailyPriceRecommendation } from "@/lib/pricing/types"
import { downloadPricingCsv } from "@/lib/pricing/export"
import { formatCurrency } from "@/lib/utils"
import { YieldSummary } from "@/components/dashboard/pricing/yield-summary"
import { AirbnbEarningsChart, shortJt } from "@/components/dashboard/pricing/airbnb-earnings-chart"

const STRATEGIES: { id: PricingStrategy; label: string }[] = [
  { id: "conservative", label: "Hati-hati" },
  { id: "balanced", label: "Seimbang" },
  { id: "aggressive", label: "Agresif" },
]

const DEMAND_LABELS_ID = { Low: "sepi", Moderate: "normal", High: "ramai", "Peak Surge": "sangat ramai" } as const

const SHORT_NAMES: Record<string, string> = {
  "versatile-house-jagakarsa": "Versatile House",
  "sky-house-tangerang": "Sky House",
  "skyline-luxury-orange-county-cikarang": "Skyline Luxury",
  "santorini-private-pool-bandung": "Santorini",
  "villa-nature-ciwidey": "Villa Nature",
  "villa-putih-ciwidey": "Villa Putih",
}

const idr = (n: number) => formatCurrency(n, "IDR")
const digits = (s: string) => s.replace(/\D/g, "")
/** Text-input display of a rupiah amount: "Rp 2.300.000". */
const rpInput = (d: string) => (d ? `Rp ${Number(d).toLocaleString("id-ID")}` : "")
const factor = (f: number) => `× ${f.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
// Dates are plain YYYY-MM-DD in Jakarta time; read them as UTC so the browser's zone cannot shift the day.
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`)
const monthName = (iso: string, month: "long" | "short") =>
  utc(iso).toLocaleDateString("id-ID", { month, timeZone: "UTC" })

function Dialog({ title, sub, onClose, children }: { title: string; sub?: string; onClose: () => void; children: React.ReactNode }) {
  const id = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  // Move focus into the dialog so Escape and Tab work from the keyboard.
  useEffect(() => closeRef.current?.focus(), [])
  return (
    <div
      className="kd-dlg"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div className="kd-dlg-c" role="dialog" aria-modal="true" aria-labelledby={id}>
        <header>
          <div>
            <h2 id={id}>{title}</h2>
            {sub && <p>{sub}</p>}
          </div>
          <button ref={closeRef} type="button" className="kd-ib" onClick={onClose} aria-label="Tutup">
            <X className="kd-i" aria-hidden="true" />
          </button>
        </header>
        {children}
      </div>
    </div>
  )
}

function Stepper({
  label,
  value,
  min,
  max,
  sign,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  sign: "+" | "−"
  onChange: (v: number) => void
}) {
  const id = useId()
  return (
    <div className="kd-fld-h">
      <span className="font-semibold" id={id}>
        {label}
      </span>
      <div className="kd-step" role="group" aria-labelledby={id}>
        <button type="button" aria-label="Kurangi" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
          −
        </button>
        <b aria-live="polite">
          {sign}
          {value}%
        </b>
        <button type="button" aria-label="Tambah" disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
          +
        </button>
      </div>
    </div>
  )
}

export default function DynamicPricingPage() {
  const { showToast } = useNotifications()
  const [selectedProperty, setSelectedProperty] = useState<string>("versatile-house-jagakarsa")
  const [strategy, setStrategy] = useState<PricingStrategy>("balanced")
  const [pricingData, setPricingData] = useState<DynamicPricingResponse | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [activeMonth, setActiveMonth] = useState<number>(0)

  const [dayRec, setDayRec] = useState<DailyPriceRecommendation | null>(null)
  const [overridePrice, setOverridePrice] = useState<string>("")
  const [overrideReason, setOverrideReason] = useState<string>("")
  const [isSavingOverride, setIsSavingOverride] = useState<boolean>(false)

  const [showRules, setShowRules] = useState<boolean>(false)
  const [isSavingRules, setIsSavingRules] = useState<boolean>(false)
  const [editableRules, setEditableRules] = useState({
    minPriceIdr: 0,
    maxPriceIdr: 0,
    weekendSurgePercent: 28,
    lastMinuteDiscountPercent: 15,
    holidaySurgePercent: 35,
  })

  const fetchPricing = async (propertySlug: string, strat: PricingStrategy, forceSync: boolean = false) => {
    setLoading(true)
    try {
      const res = await fetch(
        `/api/erp/dynamic-pricing?propertySlug=${propertySlug}&strategy=${strat}&horizon=30${forceSync ? "&sync=true" : ""}`
      )
      const json = await res.json()
      if (json.success && json.data) {
        setPricingData(json.data)
        setEditableRules({
          minPriceIdr: json.data.rules.minPriceIdr,
          maxPriceIdr: json.data.rules.maxPriceIdr,
          weekendSurgePercent: json.data.rules.weekendSurgePercent,
          lastMinuteDiscountPercent: json.data.rules.lastMinuteDiscountPercent,
          holidaySurgePercent: json.data.rules.holidaySurgePercent,
        })
        if (forceSync) showToast("Harga diperbarui", "Kalender Airbnb dan libur nasional sudah diambil ulang.", "success")
      } else {
        showToast("Gagal memuat harga", json.error || "Terjadi kesalahan saat memproses data.", "error")
      }
    } catch {
      showToast("Koneksi terputus", "Server harga tidak bisa dihubungi.", "error")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads pricing when the selected property or strategy changes
    fetchPricing(selectedProperty, strategy)
  }, [selectedProperty, strategy])

  const recs = pricingData?.recommendations ?? []
  const dayIndex = dayRec ? recs.findIndex((r) => r.date === dayRec.date) : -1

  const openDay = (rec: DailyPriceRecommendation) => {
    setDayRec(rec)
    setOverridePrice(String(rec.overridePriceIdr ?? rec.recommendedPriceIdr))
    setOverrideReason("")
  }

  const handleSaveOverride = async () => {
    if (!dayRec) return
    const priceNum = Number(overridePrice)
    if (!priceNum) {
      showToast("Harga belum diisi", "Masukkan harga per malam dalam rupiah.", "warning")
      return
    }
    setIsSavingOverride(true)
    try {
      const res = await fetch("/api/erp/dynamic-pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "override",
          propertySlug: selectedProperty,
          date: dayRec.date,
          overridePriceIdr: priceNum,
          reason: overrideReason || "Harga manual admin",
        }),
      })
      const json = await res.json()
      if (json.success) {
        showToast("Harga manual disimpan", `${dayRec.dayNumber} ${monthName(dayRec.date, "long")}: ${idr(priceNum)}`, "success")
        setDayRec(null)
        fetchPricing(selectedProperty, strategy)
      } else {
        showToast("Gagal menyimpan", json.error, "error")
      }
    } catch {
      showToast("Koneksi terputus", "Harga manual belum tersimpan.", "error")
    } finally {
      setIsSavingOverride(false)
    }
  }

  const handleClearOverride = async () => {
    if (!dayRec) return
    setIsSavingOverride(true)
    try {
      const res = await fetch("/api/erp/dynamic-pricing", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertySlug: selectedProperty, date: dayRec.date }),
      })
      const json = await res.json()
      if (json.success) {
        showToast("Kembali ke harga sistem", `${dayRec.dayNumber} ${monthName(dayRec.date, "long")} memakai harga yang disarankan.`, "info")
        setDayRec(null)
        fetchPricing(selectedProperty, strategy)
      } else {
        showToast("Gagal mengembalikan harga", json.error, "error")
      }
    } catch {
      showToast("Koneksi terputus", "Harga manual belum dihapus.", "error")
    } finally {
      setIsSavingOverride(false)
    }
  }

  const handleSaveRules = async () => {
    if (!editableRules.minPriceIdr || editableRules.minPriceIdr >= editableRules.maxPriceIdr) {
      showToast("Batas harga belum pas", "Harga terendah harus di bawah harga tertinggi.", "warning")
      return
    }
    setIsSavingRules(true)
    try {
      const res = await fetch("/api/erp/dynamic-pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update-rules", propertySlug: selectedProperty, rules: editableRules }),
      })
      const json = await res.json()
      if (json.success) {
        showToast("Batas harga disimpan", "Harga yang disarankan sudah dihitung ulang.", "success")
        setShowRules(false)
        fetchPricing(selectedProperty, strategy)
      } else {
        showToast("Gagal menyimpan", json.error, "error")
      }
    } catch {
      showToast("Koneksi terputus", "Batas harga belum tersimpan.", "error")
    } finally {
      setIsSavingRules(false)
    }
  }

  const handleExportCsv = () => {
    if (!pricingData) return
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" })
    const filename = `Kinghouse-harga-${selectedProperty}-${strategy}-${today}.csv`
    downloadPricingCsv(filename, pricingData.propertyName, selectedProperty, pricingData.rules, pricingData.recommendations)
    showToast("CSV diunduh", filename, "success")
  }

  // Month calendar (Sunday first) for the active month of the 30-day horizon.
  const monthKeys = [...new Set(recs.map((r) => r.date.slice(0, 7)))]
  const activeKey = monthKeys[Math.min(activeMonth, monthKeys.length - 1)]
  const recByDate = new Map(recs.map((r) => [r.date, r]))
  const [year, month] = activeKey ? activeKey.split("-").map(Number) : [0, 0]
  const daysInMonth = activeKey ? new Date(Date.UTC(year, month, 0)).getUTCDate() : 0
  const lead = activeKey ? new Date(Date.UTC(year, month - 1, 1)).getUTCDay() : 0
  const trail = (7 - ((lead + daysInMonth) % 7)) % 7

  const villa = CURATED_VILLAS.find((v) => v.slug === selectedProperty)
  const rules = pricingData?.rules
  const strategyLabel = STRATEGIES.find((s) => s.id === strategy)?.label
  const airbnb = pricingData?.yieldOutlook.airbnb
  const sub = pricingData?.submarket
  const cmpMax = sub && rules ? Math.max(sub.avgCompetitorAdrIdr, rules.basePriceIdr) : 1

  return (
    <div className="kd-page" aria-busy={loading}>
      <div className="kd-ph">
        <div>
          <h1>Harga dan promo</h1>
          <p>
            Harga per malam yang disarankan untuk 30 hari ke depan. Klik tanggal untuk melihat alasannya atau mengatur
            harga sendiri.
          </p>
        </div>
        <div className="kd-ph-a">
          <button type="button" className="kd-btn kd-btn-line kd-hide-m" onClick={handleExportCsv} disabled={!pricingData}>
            <Download className="kd-i" aria-hidden="true" />
            Unduh CSV
          </button>
          <button type="button" className="kd-btn kd-btn-line" onClick={() => setShowRules(true)} disabled={!pricingData}>
            <SlidersHorizontal className="kd-i" aria-hidden="true" />
            Batas harga
          </button>
          <button
            type="button"
            className="kd-btn kd-btn-dark"
            onClick={() => fetchPricing(selectedProperty, strategy, true)}
            disabled={loading}
          >
            <RefreshCw className="kd-i" aria-hidden="true" />
            {loading ? "Memperbarui…" : "Perbarui harga"}
          </button>
        </div>
      </div>

      <div className="kd-vpick" role="group" aria-label="Pilih villa">
        {CURATED_VILLAS.map((v) => (
          <button
            key={v.id}
            type="button"
            className="kd-vp"
            aria-pressed={selectedProperty === v.slug}
            onClick={() => setSelectedProperty(v.slug)}
          >
            <Image src={v.heroImage} alt="" width={44} height={44} />
            <span>
              <b>{SHORT_NAMES[v.slug] ?? v.name}</b>
              <em>{v.priceOnRequest ? "Harga belum ditentukan" : idr(v.price.idr)}</em>
            </span>
          </button>
        ))}
      </div>

      <div className="kd-strat">
        <div className="kd-seg" role="group" aria-label="Gaya penetapan harga">
          {STRATEGIES.map((s) => (
            <button key={s.id} type="button" aria-pressed={strategy === s.id} onClick={() => setStrategy(s.id)}>
              {s.label}
            </button>
          ))}
        </div>
        {rules && (
          <p>
            {strategyLabel}: akhir pekan +{rules.weekendSurgePercent}%, libur nasional +{rules.holidaySurgePercent}%, diskon{" "}
            {rules.lastMinuteDiscountPercent}% untuk tanggal kosong H-2.
          </p>
        )}
      </div>

      {!pricingData ? (
        <section className="kd-panel kd-pb kd-sub" role="status">
          {loading ? "Menyiapkan harga dari kalender Airbnb dan daftar libur nasional…" : "Harga belum bisa dimuat. Coba Perbarui harga."}
        </section>
      ) : (
        <>
          <YieldSummary outlook={pricingData.yieldOutlook} />

          <div className={airbnb ? "kd-two" : undefined}>
            {airbnb && <AirbnbEarningsChart data={airbnb} />}
            <section className="kd-panel" aria-labelledby="h-mkt">
              <header>
                <h2 id="h-mkt">Kondisi pasar</h2>
              </header>
              <div className="kd-mkt">
                <div>
                  <p className="kd-sub">Permintaan 30 hari ke depan</p>
                  <p className="big">
                    {pricingData.marketDemandScore}{" "}
                    <small>dari 100 · {DEMAND_LABELS_ID[pricingData.overallDemandLevel]}</small>
                  </p>
                  <div className="kd-bar" aria-hidden="true">
                    <i style={{ width: `${pricingData.marketDemandScore}%` }} />
                  </div>
                  <p className="kd-sub mt-2">Perkiraan sistem dari musim, libur dan kalender.</p>
                </div>
                {sub && rules && (
                  <div>
                    <p className="kd-sub">Tarif rata-rata villa sekelas di {villa?.area ?? sub.submarketName}</p>
                    <p className="big">{idr(sub.avgCompetitorAdrIdr)}</p>
                    <div className="kd-cmp">
                      <span>Kawasan</span>
                      <div className="kd-bar" aria-hidden="true">
                        <i style={{ width: `${(sub.avgCompetitorAdrIdr / cmpMax) * 100}%`, background: "var(--stone)" }} />
                      </div>
                      <span className="kd-num">{shortJt(sub.avgCompetitorAdrIdr)}</span>
                      <span>Anda</span>
                      <div className="kd-bar" aria-hidden="true">
                        <i style={{ width: `${(rules.basePriceIdr / cmpMax) * 100}%` }} />
                      </div>
                      <span className="kd-num">{shortJt(rules.basePriceIdr)}</span>
                    </div>
                    <p className="kd-sub mt-2">
                      Riset internal Kinghouse dari {sub.activeCompetitorsCount} listing sejenis, bukan data Airbnb.
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>

          <section className="kd-panel" aria-labelledby="h-pc">
            <header>
              <div>
                <h2 id="h-pc">Harga per malam</h2>
                <p>{pricingData.propertyName} · titik emas berarti harga diatur manual.</p>
              </div>
              {monthKeys.length > 1 && (
                <div className="kd-seg" role="group" aria-label="Bulan">
                  {monthKeys.map((k, i) => (
                    <button key={k} type="button" aria-pressed={k === activeKey} onClick={() => setActiveMonth(i)}>
                      {monthName(`${k}-01`, "short")}
                    </button>
                  ))}
                </div>
              )}
            </header>
            <p className="kd-pc-note">Harga dalam juta rupiah per malam.</p>
            <div className="kd-pcal">
              {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((w) => (
                <div key={w} className="wh">
                  {w}
                </div>
              ))}
              {Array.from({ length: lead }, (_, i) => (
                <div key={`l${i}`} className="kd-pd empty" />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => {
                const n = i + 1
                const iso = `${activeKey}-${String(n).padStart(2, "0")}`
                const r = recByDate.get(iso)
                if (!r) {
                  return (
                    <div key={iso} className="kd-pd past">
                      <span className="n">{n}</span>
                    </div>
                  )
                }
                const wd = utc(r.date).getUTCDay()
                const pct = Math.round((r.recommendedPriceIdr / r.basePriceIdr - 1) * 100)
                const manual = Boolean(r.overridePriceIdr)
                const cls = [
                  "kd-pd",
                  wd === 5 || wd === 6 ? "we" : "",
                  r.isBooked ? "is-bk" : "",
                  manual ? "ovr" : "",
                  dayRec?.date === r.date ? "on" : "",
                ]
                  .filter(Boolean)
                  .join(" ")
                return (
                  <button
                    key={iso}
                    type="button"
                    className={cls}
                    onClick={() => openDay(r)}
                  >
                    <span className="n">
                      {n}
                      <span className="sr-only"> {monthName(iso, "long")}</span>
                    </span>
                    {r.isBooked ? (
                      <span className="t">{r.isBlocked ? "Tutup" : "Terisi"}</span>
                    ) : r.isHoliday ? (
                      <span className="t hol">Libur</span>
                    ) : null}
                    <span className="p">
                      <span className="pl">{idr(r.recommendedPriceIdr)}</span>
                      <span className="ps">
                        {(r.recommendedPriceIdr / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 2 })}
                      </span>
                    </span>
                    {r.isBooked ? (
                      <span className="d">{r.bookingChannel || "Airbnb"}</span>
                    ) : manual ? (
                      <span className="d">harga manual</span>
                    ) : pct ? (
                      <span className={`d ${pct > 0 ? "up" : "dn"}`}>
                        {pct > 0 ? "+" : "−"}
                        {Math.abs(pct)}%
                      </span>
                    ) : (
                      <span className="d">harga dasar</span>
                    )}
                  </button>
                )
              })}
              {Array.from({ length: trail }, (_, i) => (
                <div key={`t${i}`} className="kd-pd empty" />
              ))}
            </div>
          </section>
        </>
      )}

      {dayRec && pricingData && (
        <Dialog
          title={`${dayRec.dayOfWeek}, ${dayRec.dayNumber} ${monthName(dayRec.date, "long")} ${dayRec.date.slice(0, 4)}`}
          sub={`${pricingData.propertyName}${dayRec.isBlocked ? " · ditutup oleh host" : dayRec.isBooked ? ` · sudah dipesan lewat ${dayRec.bookingChannel || "Airbnb"}` : ""}`}
          onClose={() => setDayRec(null)}
        >
          <div className="kd-dlg-b">
            <div>
              <p className="kd-sub">Harga yang disarankan</p>
              <p className="kd-num" style={{ fontSize: 30, fontWeight: 600, lineHeight: 1.2 }}>
                {idr(dayRec.multipliers.clampedRecommendedPriceIdr)}
              </p>
              {dayRec.overridePriceIdr && (
                <p className="kd-sub">Harga manual yang dipakai sekarang: {idr(dayRec.overridePriceIdr)}</p>
              )}
            </div>
            <dl className="kd-fac">
              <dt>Harga dasar</dt>
              <dd>{idr(dayRec.basePriceIdr)}</dd>
              <dt>Hari ({dayRec.dayOfWeek})</dt>
              <dd>{factor(dayRec.multipliers.dayOfWeekFactor)}</dd>
              <dt>Musim liburan</dt>
              <dd>{factor(dayRec.multipliers.seasonalityFactor)}</dd>
              <dt>Libur nasional{dayRec.holidayName ? ` (${dayRec.holidayName})` : ""}</dt>
              <dd>
                {dayRec.multipliers.holidayFactor === 1 && !dayRec.holidayName
                  ? "tidak ada"
                  : factor(dayRec.multipliers.holidayFactor)}
              </dd>
              <dt>Jarak pemesanan ({dayIndex <= 0 ? "hari ini" : `${dayIndex} hari lagi`})</dt>
              <dd>{factor(dayRec.multipliers.leadTimeFactor)}</dd>
              <dt>Kecepatan pemesanan</dt>
              <dd>{factor(dayRec.multipliers.pacingFactor)}</dd>
              <dt className="tot">Disarankan, dalam batas harga</dt>
              <dd className="tot">{idr(dayRec.multipliers.clampedRecommendedPriceIdr)}</dd>
            </dl>
            <div className="kd-slim kd-stack">
              <p className="font-semibold">Atur harga sendiri</p>
              <div className="kd-grid2">
                <div className="kd-fld">
                  <label htmlFor="ov-price">Harga per malam</label>
                  <input
                    id="ov-price"
                    className="kd-inp kd-num"
                    inputMode="numeric"
                    autoComplete="off"
                    value={rpInput(overridePrice)}
                    onChange={(e) => setOverridePrice(digits(e.target.value))}
                  />
                </div>
                <div className="kd-fld">
                  <label htmlFor="ov-note">
                    Catatan <small>(boleh kosong)</small>
                  </label>
                  <input
                    id="ov-note"
                    className="kd-inp"
                    autoComplete="off"
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    placeholder="Misalnya: harga paket acara keluarga"
                  />
                </div>
              </div>
              <p className="kd-sub">Harga manual hanya tersimpan sementara dan bisa kembali ke harga sistem saat situs diperbarui. Ubah juga harganya di Airbnb.</p>
            </div>
          </div>
          <div className="kd-dlg-f">
            {dayRec.overridePriceIdr && (
              <button
                type="button"
                className="kd-lnk left min-h-11"
                onClick={handleClearOverride}
                disabled={isSavingOverride}
              >
                Kembalikan ke harga sistem
              </button>
            )}
            <button type="button" className="kd-btn kd-btn-line" onClick={() => setDayRec(null)}>
              Batal
            </button>
            <button type="button" className="kd-btn kd-btn-dark" onClick={handleSaveOverride} disabled={isSavingOverride}>
              {isSavingOverride ? "Menyimpan…" : "Simpan harga"}
            </button>
          </div>
        </Dialog>
      )}

      {showRules && pricingData && (
        <Dialog
          title={`Batas harga ${SHORT_NAMES[selectedProperty] ?? pricingData.propertyName}`}
          sub="Harga yang disarankan tidak akan keluar dari batas ini."
          onClose={() => setShowRules(false)}
        >
          <div className="kd-dlg-b">
            <div className="kd-grid2">
              <div className="kd-fld">
                <label htmlFor="rule-min">Harga terendah per malam</label>
                <input
                  id="rule-min"
                  className="kd-inp kd-num"
                  inputMode="numeric"
                  autoComplete="off"
                  value={rpInput(String(editableRules.minPriceIdr || ""))}
                  onChange={(e) => setEditableRules({ ...editableRules, minPriceIdr: Number(digits(e.target.value)) })}
                />
              </div>
              <div className="kd-fld">
                <label htmlFor="rule-max">Harga tertinggi per malam</label>
                <input
                  id="rule-max"
                  className="kd-inp kd-num"
                  inputMode="numeric"
                  autoComplete="off"
                  value={rpInput(String(editableRules.maxPriceIdr || ""))}
                  onChange={(e) => setEditableRules({ ...editableRules, maxPriceIdr: Number(digits(e.target.value)) })}
                />
              </div>
            </div>
            <div className="kd-slim kd-stack">
              <Stepper
                label="Kenaikan akhir pekan"
                value={editableRules.weekendSurgePercent}
                min={0}
                max={60}
                sign="+"
                onChange={(v) => setEditableRules({ ...editableRules, weekendSurgePercent: v })}
              />
              <Stepper
                label="Kenaikan libur nasional"
                value={editableRules.holidaySurgePercent}
                min={10}
                max={80}
                sign="+"
                onChange={(v) => setEditableRules({ ...editableRules, holidaySurgePercent: v })}
              />
              <Stepper
                label="Diskon tanggal kosong H-2"
                value={editableRules.lastMinuteDiscountPercent}
                min={0}
                max={40}
                sign="−"
                onChange={(v) => setEditableRules({ ...editableRules, lastMinuteDiscountPercent: v })}
              />
            </div>
            <p className="kd-sub">Batas harga hanya tersimpan sementara dan bisa kembali ke setelan awal saat situs diperbarui.</p>
          </div>
          <div className="kd-dlg-f">
            <button type="button" className="kd-btn kd-btn-line" onClick={() => setShowRules(false)}>
              Batal
            </button>
            <button type="button" className="kd-btn kd-btn-dark" onClick={handleSaveRules} disabled={isSavingRules}>
              {isSavingRules ? "Menyimpan…" : "Simpan batas"}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
