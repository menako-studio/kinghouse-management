"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import Image from "next/image"
import { X } from "lucide-react"
import { Reservation } from "@/lib/erp/types"
import { CURATED_VILLAS } from "@/lib/data"
import { formatCurrency } from "@/lib/utils"
import { hasRecordedAmount } from "@/lib/erp/calculations"

const DAY_MS = 86_400_000
const WEEKDAY = ["M", "S", "S", "R", "K", "J", "S"] // Minggu..Sabtu

/** YYYY-MM-DD → UTC midnight, so day arithmetic never drifts with the browser time zone. */
export function isoToUtc(iso: string) {
  return Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10))
}

export function jakartaToday() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" })
}

/** Where a stay sits in a month: first night column (1-based) and how many nights fall inside it. */
export function barSpan(checkIn: string, checkOut: string, year: number, month: number) {
  const monthStart = Date.UTC(year, month, 1)
  const nextMonth = Date.UTC(year, month + 1, 1)
  const start = Math.max(isoToUtc(checkIn), monthStart)
  const end = Math.min(isoToUtc(checkOut), nextMonth)
  if (end <= start) return null
  return {
    startDay: (start - monthStart) / DAY_MS + 1,
    span: (end - start) / DAY_MS,
    before: isoToUtc(checkIn) < monthStart,
    after: isoToUtc(checkOut) > nextMonth,
  }
}

export const channelLabel = (c: string) => (c === "Direct WhatsApp" ? "WhatsApp" : c)
const shortName = (name: string) => name.split(/ • | With /)[0]
export const fmt = (iso: string, year = false) =>
  new Date(isoToUtc(iso)).toLocaleDateString("id-ID", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    ...(year ? { year: "numeric" } : {}),
  })

interface Props {
  reservations: Reservation[]
  year: number
  month: number
  onEditAmount?: (r: Reservation) => void
}

const money = (r: Reservation, v: number) => (hasRecordedAmount(r) ? formatCurrency(v, "IDR") : "Belum diisi")

export function BookingsGanttChart({ reservations, year, month, onEditAmount }: Props) {
  const [today] = useState(jakartaToday)
  const [selected, setSelected] = useState<{ res: Reservation; x: number; y: number } | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const popRef = useRef<HTMLDivElement>(null)

  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const todayDay = isoToUtc(today) >= Date.UTC(year, month, 1) && isoToUtc(today) < Date.UTC(year, month + 1, 1)
    ? +today.slice(8, 10)
    : 0
  const dayInfo = Array.from({ length: days }, (_, i) => {
    const wd = new Date(Date.UTC(year, month, i + 1)).getUTCDay()
    return { n: i + 1, letter: WEEKDAY[wd], weekend: wd === 0 || wd === 6 }
  })
  const dayClass = (d: { n: number; weekend: boolean }) => (d.n === todayDay ? "td" : d.weekend ? "we" : "")
  const visible = reservations.filter((r) => r.status !== "Cancelled")

  useEffect(() => {
    if (!selected) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null)
    const onDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement
      if (!popRef.current?.contains(t) && !t.closest(".kd-bk")) setSelected(null)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("mousedown", onDown)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("mousedown", onDown)
    }
  }, [selected])

  const openBar = (res: Reservation, el: HTMLElement) => {
    const w = wrapRef.current!.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const x = Math.max(8, Math.min(r.left - w.left, w.width - 328))
    setSelected({ res, x, y: r.bottom - w.top + 8 })
  }

  const agenda = visible
    .filter((r) => r.status !== "Blocked" && barSpan(r.checkIn, r.checkOut, year, month))
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn))
  const monthLabel = new Date(Date.UTC(year, month, 1)).toLocaleDateString("id-ID", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  })
  const sel = selected?.res

  return (
    <section className="kd-panel" aria-label={`Kalender ${monthLabel}`}>
      <div className="kd-pw" ref={wrapRef}>
        <div className="kd-gwrap">
          <div className="kd-g" style={{ "--days": days } as CSSProperties}>
            <div className="kd-gh kd-gn">Properti</div>
            {dayInfo.map((d) => (
              <div key={d.n} className={`kd-gh ${dayClass(d)}`} style={{ gridColumn: d.n + 1 }}>
                <b>{d.n}</b>
                {d.letter}
                {d.n === todayDay && <span className="sr-only"> (hari ini)</span>}
              </div>
            ))}

            {CURATED_VILLAS.map((villa, i) => {
              const row = i + 2
              const bars = visible.filter((r) => r.propertySlug === villa.slug || r.propertyId === villa.id)
              return (
                <div key={villa.id} style={{ display: "contents" }}>
                  <div className="kd-gn" style={{ gridRow: row }}>
                    <Image src={villa.heroImage} alt="" width={36} height={36} sizes="36px" />
                    <div style={{ minWidth: 0 }}>
                      <strong title={villa.name}>{shortName(villa.name)}</strong>
                      <em>{villa.capacity.guests} tamu</em>
                    </div>
                  </div>
                  {dayInfo.map((d) => (
                    <div key={d.n} className={`kd-gc ${dayClass(d)}`} style={{ gridColumn: d.n + 1, gridRow: row }} />
                  ))}
                  {bars.map((res) => {
                    const pos = barSpan(res.checkIn, res.checkOut, year, month)
                    if (!pos) return null
                    const blocked = res.status === "Blocked"
                    const label = blocked
                      ? pos.span >= 3 ? "Diblokir" : ""
                      : pos.span >= 8
                        ? `${channelLabel(res.channel)} · ${res.nights} malam`
                        : pos.span >= 3 ? `${res.nights} malam` : ""
                    return (
                      <button
                        key={res.id}
                        type="button"
                        className={`kd-bk ${blocked ? "bl" : "ok"} ${pos.before ? "lft" : ""} ${pos.after ? "rgt" : ""} ${sel?.id === res.id ? "on" : ""}`}
                        style={{ gridColumn: `${pos.startDay + 1} / span ${pos.span}`, gridRow: row }}
                        aria-label={`${shortName(villa.name)}, ${blocked ? "Diblokir" : `${channelLabel(res.channel)} · ${res.nights} malam`}, ${fmt(res.checkIn, true)} sampai ${fmt(res.checkOut, true)}`}
                        aria-haspopup="dialog"
                        onClick={(e) => openBar(res, e.currentTarget)}
                      >
                        {label}
                      </button>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>

        {selected && sel && (
          <div
            ref={popRef}
            className="kd-pop"
            role="dialog"
            aria-label="Rincian reservasi"
            style={{ left: selected.x, top: selected.y }}
          >
            <button type="button" className="kd-x" onClick={() => setSelected(null)} aria-label="Tutup rincian">
              <X className="kd-i" aria-hidden="true" />
            </button>
            <h3>{sel.status === "Blocked" ? `Diblokir dari ${channelLabel(sel.channel)}` : shortName(sel.propertyName)}</h3>
            <p>
              {fmt(sel.checkIn, true)} → {fmt(sel.checkOut, true)}
            </p>
            {sel.status === "Blocked" ? (
              <p>Tanggal ini ditutup di {sel.channel}. Ini bukan reservasi tamu, jadi tidak dihitung ke pendapatan.</p>
            ) : (
              <>
                <dl>
                  {sel.guestName && sel.guestName !== "Reserved" && (
                    <>
                      <dt>Tamu</dt>
                      <dd>{sel.guestName}</dd>
                    </>
                  )}
                  <dt>Lama</dt>
                  <dd>
                    {sel.nights} malam · {sel.guests} tamu
                  </dd>
                  <dt>Saluran</dt>
                  <dd>{channelLabel(sel.channel)}</dd>
                  <dt>Pendapatan bruto</dt>
                  <dd>{money(sel, sel.grossPayoutIdr)}</dd>
                  {hasRecordedAmount(sel) && (
                    <>
                      <dt>Komisi {sel.managementFeePercent}%</dt>
                      <dd>{formatCurrency(sel.managementFeeIdr, "IDR")}</dd>
                    </>
                  )}
                </dl>
                {hasRecordedAmount(sel) && (
                  <div className="kd-own">
                    <span>Bagi hasil pemilik</span>
                    <span className="kd-num">{formatCurrency(sel.netOwnerPayoutIdr, "IDR")}</span>
                  </div>
                )}
                {onEditAmount && (
                  <button type="button" className="kd-btn kd-btn-line kd-btn-s" onClick={() => onEditAmount(sel)}>
                    {hasRecordedAmount(sel) ? "Ubah nominal" : "Isi nominal"}
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <div className="kd-legend">
        <span>
          <i style={{ background: "var(--charcoal)" }} />
          Reservasi terkonfirmasi
        </span>
        <span>
          <i
            style={{
              background: "repeating-linear-gradient(135deg,#E9E3D5 0 4px,#F3EFE6 4px 8px)",
              border: "1px solid #dcd4c2",
            }}
          />
          Tanggal diblokir
        </span>
        <span>
          <i style={{ width: 3, background: "var(--gold)" }} />
          Hari ini
        </span>
        <span className="kd-hint">Klik bar untuk melihat rincian dan bagi hasil.</span>
      </div>

      <div className="kd-ag">
        <p className="kd-agm first-letter:uppercase">{monthLabel}</p>
        {agenda.length === 0 && <p className="kd-empty">Tidak ada reservasi bulan ini.</p>}
        {agenda.map((r) => {
          const now = r.checkIn <= today && r.checkOut > today
          return (
            <div key={r.id} className="kd-agc">
              <div className="t">
                <span>{shortName(r.propertyName)}</span>
                <span className="kd-num">{money(r, r.grossPayoutIdr)}</span>
              </div>
              <div className="s">
                <span>
                  {now ? `Sampai ${fmt(r.checkOut)} · sedang menginap` : `${fmt(r.checkIn)} → ${fmt(r.checkOut)} · ${r.nights} malam`}
                </span>
                <span>{channelLabel(r.channel)}</span>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
