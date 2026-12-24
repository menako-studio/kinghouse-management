"use client"

import type { AirbnbRunRate } from "@/lib/pricing/types"
import { formatCurrency } from "@/lib/utils"

/** "33,5 jt" style label. */
export function shortJt(n: number): string {
  return `${(n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt`
}

/** Monthly Airbnb payouts: paid (charcoal) and confirmed-but-not-paid (cream), with the run-rate average dashed. */
export function AirbnbEarningsChart({ data }: { data: AirbnbRunRate }) {
  const months = [...data.months].sort((a, b) => a.month.localeCompare(b.month))
  const max = Math.max(1, data.avgMonthlyIdr, ...months.map((p) => p.totalIdr))
  const year = [...new Set(months.map((p) => p.month.slice(0, 4)))].join("–")
  const cols = { gridTemplateColumns: `repeat(${months.length},minmax(0,1fr))` }

  return (
    <section className="kd-panel" aria-labelledby="h-earn">
      <header>
        <div>
          <h2 id="h-earn">Pendapatan bulanan dari Airbnb, {year}</h2>
          <p>
            Hitam sudah diterima, krem akan masuk.
            {data.fxRateIdr ? ` Dibayar dalam yen, dihitung Rp ${data.fxRateIdr} per ¥.` : ""}
          </p>
        </div>
      </header>
      <div
        className="kd-chart"
        style={cols}
        role="img"
        aria-label={`Pendapatan Airbnb per bulan ${year}, rata-rata ${shortJt(data.avgMonthlyIdr)} per bulan`}
      >
        <div className="avg" style={{ bottom: `calc((100% - 28px) * ${data.avgMonthlyIdr / max})` }}>
          <span>Rata-rata {shortJt(data.avgMonthlyIdr)}</span>
        </div>
        {months.map((p, i) => (
          <div
            key={p.month}
            className="kd-col"
            style={{ "--c": i } as React.CSSProperties}
            title={`${p.label}: ${formatCurrency(p.paidIdr, "IDR")} diterima${p.upcomingIdr ? `, ${formatCurrency(p.upcomingIdr, "IDR")} akan masuk` : ""}`}
          >
            {p.upcomingIdr > 0 && <i className="up" style={{ height: `${(p.upcomingIdr / max) * 100}%` }} />}
            {p.paidIdr > 0 && <i style={{ height: `${(p.paidIdr / max) * 100}%` }} />}
          </div>
        ))}
      </div>
      <div className="kd-mlab" style={cols} aria-hidden="true">
        {months.map((p) => (
          <span key={p.month}>{p.label}</span>
        ))}
      </div>
    </section>
  )
}
