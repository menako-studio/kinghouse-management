"use client"

import { useEffect, useId, useState } from "react"
import Link from "next/link"
import { Download, Plus, Printer, Trash2, X } from "lucide-react"
import { CURATED_VILLAS } from "@/lib/data"
import { Reservation, ExpenseRecord, ExpenseCategory } from "@/lib/erp/types"
import { generateOwnerStatement, hasRecordedAmount, isCountedBooking } from "@/lib/erp/calculations"
import { exportExpensesToCsv, downloadCsvFile, printOwnerStatement } from "@/lib/erp/export"
import { formatCurrency } from "@/lib/utils"
import { useNotifications } from "@/components/dashboard/notification-context"
import { CountUp } from "@/components/dashboard/count-up"
import { jakartaToday } from "@/components/dashboard/bookings-gantt-chart"
import { Select } from "@/components/ui/select"
import { DatePicker } from "@/components/ui/date-picker"

const shortName = (name: string) => name.split(/ • | With /)[0]
const rp = (n: number) => formatCurrency(n, "IDR")
const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })

// Values are the server's ExpenseSchema enum (lib/validations); labels are what the dashboard shows.
const CATEGORIES: { value: ExpenseCategory; label: string }[] = [
  { value: "PLN & Utilities", label: "Listrik dan air" },
  { value: "Linen & Laundry", label: "Linen dan laundry" },
  { value: "Guest Amenities", label: "Perlengkapan tamu" },
  { value: "Maintenance & Repairs", label: "Perawatan" },
  { value: "Staff & Housekeeping", label: "Staf dan kebersihan" },
  { value: "Marketing & OTAs", label: "Pemasaran" },
]
const categoryLabel = (c: string) => CATEGORIES.find((x) => x.value === c)?.label ?? c

function Dialog({ title, sub, onClose, children }: { title: string; sub?: string; onClose: () => void; children: React.ReactNode }) {
  const id = useId()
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
          <button type="button" className="kd-ib" onClick={onClose} aria-label="Tutup">
            <X className="kd-i" aria-hidden="true" />
          </button>
        </header>
        {children}
      </div>
    </div>
  )
}

export default function DashboardAnalyticsPage() {
  const { addAlert, showToast } = useNotifications()
  const uid = useId()
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  const [villaId, setVillaId] = useState<string>("all")
  const [formOpen, setFormOpen] = useState(false)
  const [toDelete, setToDelete] = useState<ExpenseRecord | null>(null)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Expense form
  const [expPropertyId, setExpPropertyId] = useState(CURATED_VILLAS[0].id)
  const [expCategory, setExpCategory] = useState<ExpenseCategory>("PLN & Utilities")
  const [expAmount, setExpAmount] = useState("")
  const [expDate, setExpDate] = useState(jakartaToday)
  const [expDescription, setExpDescription] = useState("")
  const [expVendor, setExpVendor] = useState("")

  useEffect(() => {
    const load = async (url: string, key: "expenses" | "reservations") => {
      const res = await fetch(url)
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !Array.isArray(data[key])) throw new Error(data.error || `Gagal memuat ${key}`)
      return data[key]
    }
    load("/api/erp/expenses", "expenses")
      .then(setExpenses)
      .catch(() => setLoadError("Catatan biaya tidak bisa dimuat. Muat ulang halaman, atau masuk lagi bila sesi habis."))
    load("/api/erp/reservations", "reservations")
      .then(setReservations)
      .catch(() => setLoadError("Data reservasi tidak bisa dimuat. Muat ulang halaman, atau masuk lagi bila sesi habis."))
  }, [])

  const villa = CURATED_VILLAS.find((v) => v.id === villaId)
  const matches = (r: { propertyId: string; propertySlug: string }) =>
    villaId === "all" || r.propertyId === villaId || r.propertySlug === villa?.slug
  const activeReservations = reservations.filter(isCountedBooking).filter(matches)
  const activeExpenses = expenses.filter(matches)

  // Only reservations whose amounts were entered by staff count as money; iCal ones are date-only.
  const recorded = activeReservations.filter(hasRecordedAmount)
  const icalOnly = activeReservations.length - recorded.length
  const gross = recorded.reduce((s, r) => s + r.grossPayoutIdr, 0)
  const fees = recorded.reduce((s, r) => s + r.cleaningFeeIdr + r.managementFeeIdr, 0)
  const nights = recorded.reduce((s, r) => s + r.nights, 0)
  const totalExpenses = activeExpenses.reduce((s, e) => s + e.amountIdr, 0)
  const net = gross - fees - totalExpenses

  const amountIdr = Number(expAmount.replace(/\D/g, "")) || 0

  const openForm = () => {
    if (villa) setExpPropertyId(villa.id)
    setFormError(null)
    setFormOpen(true)
  }

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault()
    const target = CURATED_VILLAS.find((v) => v.id === expPropertyId) ?? CURATED_VILLAS[0]
    if (amountIdr <= 0) return setFormError("Isi nominal biaya lebih dari Rp 0.")
    if (expDescription.trim().length < 3) return setFormError("Rincian minimal 3 karakter.")
    setBusy(true)
    setFormError(null)
    try {
      const res = await fetch("/api/erp/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: target.id,
          propertyName: target.name,
          category: expCategory,
          description: expDescription.trim(),
          amountIdr,
          date: expDate,
          recordedBy: "Admin dashboard",
          vendorName: expVendor.trim() || undefined,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.expense) throw new Error(data.error || "Biaya gagal disimpan. Coba lagi.")
      setExpenses((list) => [data.expense as ExpenseRecord, ...list])
      setFormOpen(false)
      setExpAmount("")
      setExpDescription("")
      setExpVendor("")
      addAlert({
        title: `Biaya dicatat: ${rp(amountIdr)}`,
        message: `${categoryLabel(expCategory)} untuk ${shortName(target.name)}.`,
        category: "expense",
        actionUrl: "/dashboard/analytics",
      })
      showToast("Biaya tersimpan", `${rp(amountIdr)} · ${shortName(target.name)}`, "success")
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Biaya gagal disimpan. Coba lagi.")
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async (exp: ExpenseRecord) => {
    setBusy(true)
    try {
      const res = await fetch(`/api/erp/expenses?id=${encodeURIComponent(exp.id)}`, { method: "DELETE" })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || "Biaya gagal dihapus. Coba lagi.")
      setExpenses((list) => list.filter((e) => e.id !== exp.id))
      setToDelete(null)
      showToast("Biaya dihapus", `${exp.description} · ${rp(exp.amountIdr)}`, "info")
    } catch (err) {
      showToast("Gagal menghapus", err instanceof Error ? err.message : "Coba lagi.", "error")
    } finally {
      setBusy(false)
    }
  }

  const handleCsv = () => {
    downloadCsvFile(exportExpensesToCsv(activeExpenses), `kinghouse-biaya-${jakartaToday()}.csv`)
  }

  const handlePrint = () => {
    if (!villa) return
    printOwnerStatement(
      generateOwnerStatement(
        villa.id,
        villa.name,
        villa.area,
        "Pemilik Properti Mitra",
        new Date().toLocaleDateString("id-ID", { month: "long", year: "numeric", timeZone: "Asia/Jakarta" }),
        recorded,
        activeExpenses,
        "standard",
        30
      )
    )
  }

  return (
    <div className="kd-page">
      <div className="kd-ph">
        <div>
          <h1>Statistik dan laporan</h1>
          <p>Pendapatan, biaya operasional dan bagi hasil, dihitung hanya dari nominal yang dicatat staf. Booking dari Airbnb/Agoda lewat iCal belum punya nominal: isi nominalnya di Kalender booking. Untuk booking transfer langsung, pakai Catat pendapatan.</p>
        </div>
        <div className="kd-ph-a">
          <button
            type="button"
            className="kd-btn kd-btn-line disabled:cursor-not-allowed"
            onClick={handlePrint}
            disabled={!villa}
            aria-describedby={villa ? undefined : `${uid}-ph`}
          >
            <Printer className="kd-i" aria-hidden="true" /> Cetak laporan pemilik
          </button>
          <Link href="/dashboard/bookings?tambah=1" className="kd-btn kd-btn-line">
            <Plus className="kd-i" aria-hidden="true" /> Catat pendapatan
          </Link>
          <button type="button" className="kd-btn kd-btn-dark" onClick={openForm}>
            <Plus className="kd-i" aria-hidden="true" /> Catat biaya
          </button>
        </div>
      </div>

      {loadError && <p className="kd-note warn" role="alert">{loadError}</p>}

      <div className="kd-stack" style={{ gap: 8 }}>
        <div className="kd-chips" role="group" aria-label="Filter villa">
          <button type="button" className="kd-chip" aria-pressed={villaId === "all"} onClick={() => setVillaId("all")}>
            Semua villa
          </button>
          {CURATED_VILLAS.map((v) => (
            <button
              key={v.id}
              type="button"
              className="kd-chip"
              aria-pressed={villaId === v.id}
              onClick={() => setVillaId(v.id)}
            >
              {shortName(v.name)}
            </button>
          ))}
        </div>
        {!villa && (
          <p id={`${uid}-ph`} className="kd-hint">
            Pilih satu villa dulu untuk mencetak laporan pemilik.
          </p>
        )}
      </div>

      <dl className="kd-panel kd-kpis money">
        <div className="kd-kpi">
          <dt>Pendapatan bruto</dt>
          <dd className="kd-v"><CountUp value={rp(gross)} /></dd>
          <dd className="kd-m">
            {recorded.length} reservasi dicatat · {nights} malam
            {icalOnly > 0 && (
              <>
                {" · "}
                <Link href="/dashboard/bookings" className="kd-lnk">
                  Isi nominal {icalOnly} reservasi iCal
                </Link>
              </>
            )}
          </dd>
        </div>
        <div className="kd-kpi">
          <dt>Komisi dan kebersihan</dt>
          <dd className="kd-v"><CountUp value={rp(fees)} /></dd>
          <dd className="kd-m">Sesuai tarif dan biaya bersih yang dicatat per reservasi</dd>
        </div>
        <div className="kd-kpi">
          <dt>Biaya operasional</dt>
          <dd className="kd-v"><CountUp value={rp(totalExpenses)} /></dd>
          <dd className="kd-m">{activeExpenses.length} catatan biaya</dd>
        </div>
        <div className="kd-kpi dark">
          <dt>Bersih untuk pemilik</dt>
          <dd className="kd-v"><CountUp value={rp(net)} /></dd>
          <dd className="kd-m">Bruto dikurangi komisi, kebersihan dan biaya</dd>
        </div>
      </dl>

      <section className="kd-panel" aria-labelledby={`${uid}-exp`}>
        <header>
          <div>
            <h2 id={`${uid}-exp`}>Biaya operasional</h2>
            <p>Semua catatan · {villa ? shortName(villa.name) : "semua villa"}</p>
          </div>
          {activeExpenses.length > 0 && (
            <button type="button" className="kd-btn kd-btn-line kd-btn-s kd-hide-m" onClick={handleCsv}>
              <Download className="kd-i" aria-hidden="true" /> Unduh CSV
            </button>
          )}
        </header>
        {activeExpenses.length === 0 ? (
          <p className="kd-empty">Belum ada biaya yang dicatat{villa ? " untuk villa ini" : ""}.</p>
        ) : (
          <table className="kd-tbl">
            <thead>
              <tr>
                <th scope="col">Tanggal</th>
                <th scope="col">Properti</th>
                <th scope="col">Kategori</th>
                <th scope="col">Rincian</th>
                <th scope="col" className="r">Nominal</th>
                <th scope="col" className="r">
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {activeExpenses.map((exp) => (
                <tr key={exp.id}>
                  <td data-l="Tanggal" className="kd-num">{fmtDate(exp.date)}</td>
                  <td data-l="Properti">{shortName(exp.propertyName)}</td>
                  <td data-l="Kategori">
                    <span className="kd-tag">{categoryLabel(exp.category)}</span>
                  </td>
                  <td>
                    {exp.description}
                    {exp.vendorName && (
                      <em style={{ display: "block", fontStyle: "normal", fontSize: 14, color: "var(--stone)" }}>
                        {exp.vendorName}
                      </em>
                    )}
                  </td>
                  <td data-l="Nominal" className="kd-num r" style={{ fontWeight: 600 }}>
                    {rp(exp.amountIdr)}
                  </td>
                  <td className="r">
                    <button
                      type="button"
                      className="kd-ib"
                      onClick={() => setToDelete(exp)}
                      aria-label={`Hapus biaya ${exp.description}`}
                    >
                      <Trash2 className="kd-i" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {formOpen && (
        <Dialog
          title="Catat biaya"
          sub="Biaya ini mengurangi bagi hasil pemilik villa yang dipilih."
          onClose={() => !busy && setFormOpen(false)}
        >
          <form onSubmit={handleAddExpense}>
            <div className="kd-dlg-b">
              <div className="kd-grid2">
                <div className="kd-fld">
                  <label htmlFor={`${uid}-p`}>Properti</label>
                  <Select id={`${uid}-p`} className="kd-inp" value={expPropertyId} onChange={(e) => setExpPropertyId(e.target.value)}>
                    {CURATED_VILLAS.map((v) => (
                      <option key={v.id} value={v.id}>
                        {shortName(v.name)}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="kd-fld">
                  <label htmlFor={`${uid}-c`}>Kategori</label>
                  <Select
                    id={`${uid}-c`}
                    className="kd-inp"
                    value={expCategory}
                    onChange={(e) => setExpCategory(e.target.value as ExpenseCategory)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="kd-grid2">
                <div className="kd-fld">
                  <label htmlFor={`${uid}-n`}>Nominal</label>
                  <input
                    id={`${uid}-n`}
                    className="kd-inp kd-num"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="Rp 250.000"
                    value={amountIdr ? `Rp ${amountIdr.toLocaleString("id-ID")}` : ""}
                    onChange={(e) => setExpAmount(e.target.value)}
                    autoFocus
                  />
                </div>
                <div className="kd-fld">
                  <label htmlFor={`${uid}-d`}>Tanggal</label>
                  <DatePicker id={`${uid}-d`} className="kd-inp" required value={expDate} onChange={(e) => setExpDate(e.target.value)} />
                </div>
              </div>
              <div className="kd-fld">
                <label htmlFor={`${uid}-r`}>Rincian</label>
                <input
                  id={`${uid}-r`}
                  className="kd-inp"
                  placeholder="Misalnya: laundry sprei setelah check-out"
                  value={expDescription}
                  onChange={(e) => setExpDescription(e.target.value)}
                />
              </div>
              <div className="kd-fld">
                <label htmlFor={`${uid}-v`}>
                  Vendor <small>(boleh kosong)</small>
                </label>
                <input
                  id={`${uid}-v`}
                  className="kd-inp"
                  placeholder="Nama toko atau penyedia jasa"
                  value={expVendor}
                  onChange={(e) => setExpVendor(e.target.value)}
                />
              </div>
              {formError && <p className="kd-note warn" role="alert">{formError}</p>}
            </div>
            <div className="kd-dlg-f">
              <button type="button" className="kd-btn kd-btn-line" onClick={() => setFormOpen(false)} disabled={busy}>
                Batal
              </button>
              <button type="submit" className="kd-btn kd-btn-dark" disabled={busy}>
                {busy ? "Menyimpan…" : "Simpan biaya"}
              </button>
            </div>
          </form>
        </Dialog>
      )}

      {toDelete && (
        <Dialog title="Hapus biaya ini?" onClose={() => !busy && setToDelete(null)}>
          <div className="kd-dlg-b">
            <p>
              {toDelete.description} · {shortName(toDelete.propertyName)} · <b>{rp(toDelete.amountIdr)}</b>. Catatan yang
              dihapus tidak bisa dikembalikan.
            </p>
          </div>
          <div className="kd-dlg-f">
            <button type="button" className="kd-btn kd-btn-line" onClick={() => setToDelete(null)} disabled={busy} autoFocus>
              Batal
            </button>
            <button type="button" className="kd-btn kd-btn-dark" onClick={() => handleDelete(toDelete)} disabled={busy}>
              {busy ? "Menghapus…" : "Hapus biaya"}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
