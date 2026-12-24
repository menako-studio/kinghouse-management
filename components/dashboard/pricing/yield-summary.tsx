"use client"

import type { YieldOutlook } from "@/lib/pricing/types"
import { formatCurrency } from "@/lib/utils"
import { CountUp } from "@/components/dashboard/count-up"

const idr = (n: number) => formatCurrency(n, "IDR")

/** The 30-day outlook as one KPI strip: Airbnb payouts, booked nights, and the smart-pricing estimate. */
export function YieldSummary({ outlook }: { outlook: YieldOutlook }) {
  const a = outlook.airbnb
  const asOf =
    a && new Date(`${a.exportedAt}T00:00:00Z`).toLocaleDateString("id-ID", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" })
  const hasLift = a && outlook.yieldLiftIdr !== null

  return (
    <dl className="kd-panel kd-kpis money">
      <div className="kd-kpi">
        <dt>Rata-rata pendapatan per bulan</dt>
        <dd className="kd-v"><CountUp value={a ? idr(a.avgMonthlyIdr) : "Belum ada"} /></dd>
        <dd className="kd-m">
          {a ? `${a.runRateMonths.length} bulan terakhir dari Airbnb, per ${asOf}` : "Laporan Airbnb belum ditambahkan"}
        </dd>
      </div>
      <div className="kd-kpi">
        <dt>Sudah pasti masuk</dt>
        <dd className="kd-v"><CountUp value={a ? idr(a.upcomingTotalIdr) : "Belum ada"} /></dd>
        <dd className="kd-m">
          {!a
            ? "Laporan Airbnb belum ditambahkan"
            : a.upcomingMonths.length
              ? `${a.upcomingMonths.join(", ")}, belum dibayar Airbnb per ${asOf}`
              : "Tidak ada booking yang menunggu dibayar"}
        </dd>
      </div>
      <div className="kd-kpi">
        <dt>Kalender {outlook.horizonDays} hari</dt>
        <dd className="kd-v"><CountUp value={`${outlook.bookedNights} malam`} /></dd>
        <dd className="kd-m">terisi{outlook.blockedNights > 0 && ` · ${outlook.blockedNights} diblokir`} · {outlook.openNights} kosong</dd>
      </div>
      <div className="kd-kpi dark">
        <dt>Perkiraan tambahan dari harga pintar</dt>
        {hasLift ? (
          <>
            <dd className="kd-v"><CountUp value={`+${idr(outlook.yieldLiftIdr ?? 0)}`} /></dd>
            <dd className="kd-m">
              +{(outlook.yieldLiftPercent ?? 0).toLocaleString("id-ID")}% dari {outlook.openNights} malam kosong, bila terisi seperti biasa
            </dd>
          </>
        ) : (
          <>
            <dd className="kd-v">
              {outlook.priceUpliftPercent >= 0 ? "+" : ""}
              {outlook.priceUpliftPercent.toLocaleString("id-ID")}%
            </dd>
            <dd className="kd-m">Harga rata-rata malam kosong dibanding harga dasar. Rupiahnya muncul setelah laporan Airbnb ada.</dd>
          </>
        )}
      </div>
    </dl>
  )
}
