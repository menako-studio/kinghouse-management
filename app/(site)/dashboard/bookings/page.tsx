"use client"

import { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { useMounted } from "@/lib/hooks/use-mounted"
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Download,
  Search,
  RefreshCw,
  Sparkles,
  X,
  Trash2,
} from "lucide-react"
import { CURATED_VILLAS } from "@/lib/data"
import { Reservation, ChannelType, FeeTier } from "@/lib/erp/types"
import { calculateReservationPayout } from "@/lib/erp/calculations"
import { exportReservationsToCsv, downloadCsvFile } from "@/lib/erp/export"
import { formatCurrency } from "@/lib/utils"
import { useNotifications } from "@/components/dashboard/notification-context"
import { BookingsGanttChart, channelLabel, fmt, jakartaToday } from "@/components/dashboard/bookings-gantt-chart"
import { Select } from "@/components/ui/select"
import { DatePicker } from "@/components/ui/date-picker"

// Generates a short, human-readable reservation id for manually added bookings.
// Kept at module scope so the random call is not treated as impure render logic.
function generateReservationId() {
  return `RES-${Math.floor(8925 + Math.random() * 1000)}`
}

const STATUS_LABEL: Record<string, string> = {
  Confirmed: "Terkonfirmasi",
  "Checked-in Ready": "Siap check-in",
  "Active Stay": "Sedang menginap",
  Completed: "Selesai",
  Cancelled: "Dibatalkan",
  Blocked: "Diblokir",
}

export default function DashboardBookingsPage() {
  const { addAlert, showToast } = useNotifications()
  const mounted = useMounted()
  const [viewMode, setViewMode] = useState<"gantt" | "table">("gantt")
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedChannel, setSelectedChannel] = useState<string>("all")
  // "Tambah reservasi" on the overview links here with ?tambah=1 to open the form straight away.
  const [isModalOpen, setIsModalOpen] = useState(
    () => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("tambah")
  )
  const [viewMonth, setViewMonth] = useState(() => {
    const t = jakartaToday()
    return { year: +t.slice(0, 4), month: +t.slice(5, 7) - 1 }
  })
  const shiftMonth = (delta: number) =>
    setViewMonth(({ year, month }) => {
      const d = new Date(Date.UTC(year, month + delta, 1))
      return { year: d.getUTCFullYear(), month: d.getUTCMonth() }
    })
  const monthLabel = new Date(Date.UTC(viewMonth.year, viewMonth.month, 1)).toLocaleDateString("id-ID", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  })
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false)
  const [deleteConfirmRes, setDeleteConfirmRes] = useState<Reservation | null>(null)
  const [syncStatus, setSyncStatus] = useState<string>("Up to date")
  const [isSyncing, setIsSyncing] = useState(false)
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null)
  const [inboundSyncUrl, setInboundSyncUrl] = useState("")
  const [syncVillaSlug, setSyncVillaSlug] = useState(CURATED_VILLAS[0].slug)

  useEffect(() => {
    const loadReservations = async () => {
      try {
        let res = await fetch("/api/erp/reservations")
        let data = await res.json()
        if (data.success && Array.isArray(data.reservations) && data.reservations.length > 0) {
          setReservations(data.reservations)
        } else {
          // Auto-sync real Airbnb iCal feeds if local store is empty
          await fetch("/api/erp/ical-sync?action=sync-all")
          res = await fetch("/api/erp/reservations")
          data = await res.json()
          if (data.success && Array.isArray(data.reservations)) {
            setReservations(data.reservations)
          }
        }
      } catch (err) {
        console.warn("Failed to load reservations from API:", err)
      }
    }
    loadReservations()
  }, [])

  // Form State for Manual Booking
  const [formPropertyId, setFormPropertyId] = useState(CURATED_VILLAS[0].id)
  const [formGuestName, setFormGuestName] = useState("")
  const [formGuestPhone, setFormGuestPhone] = useState("")
  const [formChannel, setFormChannel] = useState<ChannelType>("Direct WhatsApp")
  const [formCheckIn, setFormCheckIn] = useState("2026-09-01")
  const [formCheckOut, setFormCheckOut] = useState("2026-09-03")
  const [formGuests, setFormGuests] = useState(2)
  const [formGrossPayout, setFormGrossPayout] = useState(1500000)
  const [formCleaningFee, setFormCleaningFee] = useState(150000)
  const [formFeeTier, setFormFeeTier] = useState<FeeTier>("standard")
  const [formNotes, setFormNotes] = useState("")

  // Dynamic calculations for the modal
  const nightsCount = Math.max(
    1,
    Math.round(
      (new Date(formCheckOut).getTime() - new Date(formCheckIn).getTime()) / (1000 * 60 * 60 * 24)
    ) || 1
  )

  const payoutCalc = calculateReservationPayout(formGrossPayout, formCleaningFee, formFeeTier)

  const handleManualAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    const selectedVilla = CURATED_VILLAS.find((v) => v.id === formPropertyId) || CURATED_VILLAS[0]

    const newRes: Reservation = {
      id: generateReservationId(),
      propertyId: selectedVilla.id,
      propertySlug: selectedVilla.slug,
      propertyName: selectedVilla.name,
      guestName: formGuestName || "Tamu Direct",
      guestPhone: formGuestPhone,
      channel: formChannel,
      checkIn: formCheckIn,
      checkOut: formCheckOut,
      nights: nightsCount,
      guests: formGuests,
      grossPayoutIdr: formGrossPayout,
      cleaningFeeIdr: formCleaningFee,
      feeTier: formFeeTier,
      managementFeePercent: payoutCalc.managementFeePercent,
      managementFeeIdr: payoutCalc.managementFeeIdr,
      netOwnerPayoutIdr: payoutCalc.netOwnerPayoutIdr,
      status: "Confirmed",
      notes: formNotes,
      createdAt: new Date().toISOString(),
    }

    setReservations([newRes, ...reservations])
    setIsModalOpen(false)

    try {
      await fetch("/api/erp/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: newRes.propertyId,
          propertyName: newRes.propertyName,
          guestName: newRes.guestName,
          guestPhone: newRes.guestPhone,
          channel: newRes.channel,
          checkIn: newRes.checkIn,
          checkOut: newRes.checkOut,
          nights: newRes.nights,
          guests: newRes.guests,
          grossPayoutIdr: newRes.grossPayoutIdr,
          cleaningFeeIdr: newRes.cleaningFeeIdr,
          feeTier: newRes.feeTier,
          status: newRes.status,
          notes: newRes.notes,
        }),
      })
    } catch (err) {
      console.warn("API Add Reservation error:", err)
    }

    addAlert({
      title: `Reservasi Baru: ${newRes.guestName} (${newRes.nights} Malam)`,
      message: `Booking di ${newRes.propertyName} via ${newRes.channel}. Payout: ${formatCurrency(newRes.grossPayoutIdr, "IDR")}.`,
      category: "booking",
      actionUrl: "/dashboard/bookings",
    })

    showToast("Reservasi Berhasil Ditambahkan!", `${newRes.guestName} &bull; ${newRes.propertyName}`, "success")

    // Reset Form
    setFormGuestName("")
    setFormGuestPhone("")
    setFormNotes("")
  }

  const handleDeleteBooking = async (id: string) => {
    const target = reservations.find((r) => r.id === id)
    setReservations(reservations.filter((r) => r.id !== id))
    setDeleteConfirmRes(null)

    try {
      await fetch(`/api/erp/reservations?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      })
    } catch (err) {
      console.warn("API Delete Reservation error:", err)
    }

    if (target) {
      addAlert({
        title: `Reservasi Dibatalkan: ${target.guestName}`,
        message: `Nomor booking ${target.id} (${target.propertyName}) telah dibatalkan.`,
        category: "booking",
      })
      showToast("Reservasi Dibatalkan", `Booking #${target.id} berhasil dihapus.`, "info")
    }
  }

  const handleForceSync = async () => {
    setIsSyncing(true)
    try {
      // 1. Trigger live batch sync across all configured OTA iCal feeds
      const syncRes = await fetch("/api/erp/ical-sync?action=sync-all")
      const syncData = await syncRes.json().catch(() => ({}))

      // 2. Refresh reservations from server
      const res = await fetch("/api/erp/reservations")
      const data = await res.json()
      if (data.success && Array.isArray(data.reservations)) {
        setReservations(data.reservations)
      }
      const failedFeeds: Array<{ propertyName: string; error?: string }> = Array.isArray(syncData.details)
        ? syncData.details.filter((d: { error?: string }) => d.error)
        : []
      if (!syncRes.ok || !syncData.success) {
        const reason = failedFeeds[0]
          ? `${failedFeeds[0].propertyName}: ${failedFeeds[0].error}`
          : syncData.error || `HTTP ${syncRes.status}`
        setSyncStatus("Sinkronisasi gagal")
        addAlert({ title: "Sinkronisasi Airbnb Gagal", message: reason, category: "sync" })
        showToast("Sinkronisasi Gagal", reason, "error")
        return
      }
      const importedText = syncData.totalImported ? ` (${syncData.totalImported} jadwal aktif)` : ""
      if (failedFeeds.length > 0) {
        showToast(
          "Sebagian Feed Gagal",
          failedFeeds.map((f) => `${f.propertyName}: ${f.error}`).join(" · "),
          "error"
        )
      }
      setSyncStatus(`Baru saja disinkronkan langsung dari Airbnb${importedText}`)
      addAlert({
        title: "Sinkronisasi Airbnb Live Berhasil",
        message: `Kalender unit Airbnb berhasil disinkronkan${importedText}.`,
        category: "sync",
      })
      showToast("Sinkronisasi Live Sukses!", `Jadwal Airbnb & WhatsApp telah diperbarui${importedText}.`, "success")
    } catch {
      showToast("Sinkronisasi Selesai", "Status kalender up to date.", "info")
    } finally {
      setIsSyncing(false)
    }
  }

  const handleCustomIcalSync = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inboundSyncUrl.trim()) return

    setIsSyncing(true)
    try {
      const res = await fetch("/api/erp/ical-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertySlug: syncVillaSlug,
          icalUrl: inboundSyncUrl.trim(),
          channel: "Airbnb",
        }),
      })

      const result = await res.json()
      if (result.success) {
        if (Array.isArray(result.reservations) && result.reservations.length > 0) {
          setReservations((prev) => [...result.reservations, ...prev])
        }
        setIsSyncModalOpen(false)
        setInboundSyncUrl("")
        showToast("Feed iCal Berhasil Diimpor!", result.message, "success")
        addAlert({
          title: `iCal Imported: ${result.importedCount} Bookings`,
          message: `Feed kalender eksternal berhasil disinkronkan ke kalender ERP.`,
          category: "sync",
        })
      } else {
        showToast("Gagal Mengimpor iCal", result.error || "Format tidak valid.", "error")
      }
    } catch {
      showToast("Error", "Gagal menghubungi endpoint sinkronisasi.", "error")
    } finally {
      setIsSyncing(false)
    }
  }

  const handleExportCsv = () => {
    const csvData = exportReservationsToCsv(reservations)
    const today = new Date().toISOString().split("T")[0]
    downloadCsvFile(csvData, `Kinghouse-Reservations-${today}.csv`)
    showToast("File CSV Berhasil Diunduh", "Buka di Excel atau Google Sheets untuk laporan keuangan.", "success")
  }

  // Filtered reservations
  const filteredReservations = reservations.filter((r) => {
    const matchesSearch =
      r.guestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.propertyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.id.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesChannel = selectedChannel === "all" || r.channel.toLowerCase() === selectedChannel.toLowerCase()

    return matchesSearch && matchesChannel
  })

  return (
    <div className="kd-page">
      <div className="kd-ph">
        <div>
          <h1>Kalender booking</h1>
          <p>Booking dari Airbnb dan WhatsApp, satu kalender.</p>
        </div>
        <div className="kd-ph-a">
          <button type="button" onClick={handleExportCsv} className="kd-btn kd-btn-line kd-hide-m">
            <Download className="kd-i" aria-hidden="true" />
            Unduh CSV
          </button>
          <button type="button" onClick={() => setIsModalOpen(true)} className="kd-btn kd-btn-dark">
            <Plus className="kd-i" aria-hidden="true" />
            Tambah reservasi
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <p className="kd-now" role="status" style={{ margin: 0 }}>
          <CheckCircle2 className="kd-i" aria-hidden="true" />
          {feedbackMsg}
        </p>
      )}

      <div className="kd-tool">
        <div className="kd-tool-l">
          <div className="kd-seg" role="group" aria-label="Tampilan">
            <button type="button" aria-pressed={viewMode === "gantt"} onClick={() => setViewMode("gantt")}>
              Kalender
            </button>
            <button type="button" aria-pressed={viewMode === "table"} onClick={() => setViewMode("table")}>
              Tabel
            </button>
          </div>
          {viewMode === "gantt" ? (
            <div className="kd-mo">
              <button type="button" className="kd-ib" onClick={() => shiftMonth(-1)} aria-label="Bulan sebelumnya">
                <ChevronLeft className="kd-i" aria-hidden="true" />
              </button>
              <b aria-live="polite" className="first-letter:uppercase">
                {monthLabel}
              </b>
              <button type="button" className="kd-ib" onClick={() => shiftMonth(1)} aria-label="Bulan berikutnya">
                <ChevronRight className="kd-i" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <label className="kd-search">
              <Search className="kd-i" aria-hidden="true" />
              <span className="sr-only">Cari reservasi</span>
              <input
                type="search"
                placeholder="Cari tamu, nomor booking, atau properti"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </label>
          )}
        </div>
        <div className="kd-tool-r" role="group" aria-label="Saluran">
          {[
            ["all", "Semua"],
            ["Airbnb", "Airbnb"],
            ["Direct WhatsApp", "WhatsApp"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              className="kd-chip"
              aria-pressed={selectedChannel === value}
              onClick={() => setSelectedChannel(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <p className="kd-syncline">
        <span className={`kd-dot ${syncStatus === "Sinkronisasi gagal" ? "err" : ""}`} aria-hidden="true" />
        <span>
          {syncStatus === "Up to date" ? "Kalender Airbnb tersinkron otomatis" : syncStatus}
        </span>
        <button type="button" className="kd-lnk" onClick={handleForceSync} disabled={isSyncing}>
          <RefreshCw className={`kd-i ${isSyncing ? "animate-spin" : ""}`} aria-hidden="true" />
          {isSyncing ? "Menyinkronkan..." : "Sinkronkan sekarang"}
        </button>
        <button type="button" className="kd-lnk" onClick={() => setIsSyncModalOpen(true)}>
          Impor URL Airbnb
        </button>
      </p>

      {viewMode === "gantt" ? (
        <BookingsGanttChart reservations={filteredReservations} year={viewMonth.year} month={viewMonth.month} />
      ) : (
        <section className="kd-panel" aria-labelledby="h-res">
          <header>
            <h2 id="h-res">Reservasi ({filteredReservations.length})</h2>
          </header>
          <table className="kd-tbl">
            <thead>
              <tr>
                <th scope="col">Properti</th>
                <th scope="col">Tanggal</th>
                <th scope="col">Saluran</th>
                <th scope="col">Pendapatan bruto</th>
                <th scope="col">Bagi hasil pemilik</th>
                <th scope="col">Status</th>
                <th scope="col" className="r">
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredReservations.map((res) => {
                const blocked = res.status === "Blocked"
                return (
                  <tr key={res.id}>
                    <td>
                      <div className="kd-pn">
                        <div style={{ minWidth: 0 }}>
                          <strong>{res.propertyName}</strong>
                          <em>
                            {blocked ? "Tanggal ditutup" : res.guestName} · {res.id}
                          </em>
                        </div>
                      </div>
                    </td>
                    <td data-l="Tanggal" className="kd-num" style={{ whiteSpace: "nowrap" }}>
                      {fmt(res.checkIn, true)} → {fmt(res.checkOut, true)}
                      <em style={{ display: "block", fontStyle: "normal", fontSize: 14, color: "var(--stone)" }}>
                        {res.nights} malam{blocked ? "" : ` · ${res.guests} tamu`}
                      </em>
                    </td>
                    <td data-l="Saluran">{channelLabel(res.channel)}</td>
                    <td data-l="Pendapatan bruto" className="kd-num">
                      {blocked ? "–" : formatCurrency(res.grossPayoutIdr, "IDR")}
                    </td>
                    <td data-l="Bagi hasil pemilik" className="kd-num" style={{ fontWeight: 600 }}>
                      {blocked ? "–" : formatCurrency(res.netOwnerPayoutIdr, "IDR")}
                    </td>
                    <td data-l="Status">
                      <span className={`kd-tag ${blocked ? "" : "ok"}`}>{STATUS_LABEL[res.status] ?? res.status}</span>
                    </td>
                    <td className="r">
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmRes(res)}
                        className="kd-ib"
                        aria-label={`Hapus reservasi ${res.id}`}
                      >
                        <Trash2 className="kd-i" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>
      )}

      {/* Inbound iCal Sync Modal (Full-Screen Portal) */}
      {mounted &&
        isSyncModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsSyncModalOpen(false)
            }}
          >
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-[0_25px_70px_rgba(0,0,0,0.35)] border border-border-subtle">
              <div className="flex items-center justify-between pb-4 border-b border-border-subtle">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xl text-ink font-semibold">Impor Feed iCal Airbnb / OTA</h3>
                    <p className="text-xs text-mute">Tarik jadwal booking eksternal untuk auto-block tanggal</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSyncModalOpen(false)}
                  className="h-8 w-8 rounded-full bg-canvas flex items-center justify-center text-mute hover:text-ink transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCustomIcalSync} className="space-y-4 pt-4 text-xs">
                <div>
                  <label className="block font-semibold text-[#555] uppercase tracking-wider mb-1">
                    Pilih Properti Tujuan
                  </label>
                  <Select
                    value={syncVillaSlug}
                    onChange={(e) => setSyncVillaSlug(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-canvas border border-border-subtle font-semibold text-ink focus:outline-none focus:border-brand-gold"
                  >
                    {CURATED_VILLAS.map((villa) => (
                      <option key={villa.slug} value={villa.slug}>
                        {villa.name} ({villa.area})
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label className="block font-semibold text-[#555] uppercase tracking-wider mb-1">
                    URL Export iCal (.ics) dari Airbnb / Agoda / Booking.com *
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://www.airbnb.com/calendar/ical/1234567.ics?s=abcdef"
                    value={inboundSyncUrl}
                    onChange={(e) => setInboundSyncUrl(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-canvas border border-border-subtle font-mono text-xs text-ink focus:outline-none focus:border-brand-gold"
                  />
                  <p className="text-xs text-mute mt-1.5 leading-relaxed">
                    Salin URL dari menu <em>Airbnb Host Dashboard &rarr; Pricing and availability &rarr; Calendar sync &rarr; Export calendar</em>.
                  </p>
                </div>

                <div className="pt-3 flex items-center justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsSyncModalOpen(false)}
                    className="px-5 py-2.5 rounded-2xl border border-border-subtle text-mute hover:text-ink hover:bg-canvas transition-all cursor-pointer font-semibold"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSyncing}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-ink text-white font-semibold hover:bg-[#2B2A30] transition-all shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin text-brand-gold" : ""}`} />
                    <span>{isSyncing ? "Mengimpor..." : "Mulai Sinkronisasi"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Manual Booking Modal (Full-Screen Portal) */}
      {mounted &&
        isModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsModalOpen(false)
            }}
          >
            <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-[0_25px_70px_rgba(0,0,0,0.35)] border border-border-subtle max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-border-subtle">
                <div>
                  <h3 className="text-2xl text-ink font-semibold">Tambah Reservasi Manual / Direct</h3>
                  <p className="text-xs text-mute mt-0.5">
                    Entri booking WhatsApp atau walk-in. Sistem otomatis menghitung komisi dan bagi hasil pemilik.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="h-8 w-8 rounded-full bg-canvas flex items-center justify-center text-mute hover:text-ink transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleManualAdd} className="space-y-4 pt-4 text-xs">
                <div>
                  <label className="block font-semibold text-[#555] uppercase tracking-wider mb-1">
                    Pilih Properti Villa
                  </label>
                  <Select
                    value={formPropertyId}
                    onChange={(e) => setFormPropertyId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-canvas border border-border-subtle font-semibold text-ink focus:outline-none focus:border-brand-gold"
                  >
                    {CURATED_VILLAS.map((villa) => (
                      <option key={villa.id} value={villa.id}>
                        {villa.name} ({villa.area})
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-[#555] uppercase tracking-wider mb-1">
                      Nama Tamu Pemesan *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Bpk. Hendra Gunawan"
                      value={formGuestName}
                      onChange={(e) => setFormGuestName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-canvas border border-border-subtle font-medium text-ink focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#555] uppercase tracking-wider mb-1">
                      Nomor WhatsApp Tamu
                    </label>
                    <input
                      type="tel"
                      placeholder="08123456789"
                      value={formGuestPhone}
                      onChange={(e) => setFormGuestPhone(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-canvas border border-border-subtle font-medium text-ink focus:outline-none focus:border-brand-gold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold text-[#555] uppercase tracking-wider mb-1">
                      Tanggal Check-In
                    </label>
                    <DatePicker
                      required
                      value={formCheckIn}
                      onChange={(e) => setFormCheckIn(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-2xl bg-canvas border border-border-subtle font-medium text-ink focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#555] uppercase tracking-wider mb-1">
                      Tanggal Check-Out
                    </label>
                    <DatePicker
                      required
                      value={formCheckOut}
                      onChange={(e) => setFormCheckOut(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-2xl bg-canvas border border-border-subtle font-medium text-ink focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#555] uppercase tracking-wider mb-1">
                      Channel Booking
                    </label>
                    <Select
                      value={formChannel}
                      onChange={(e) => setFormChannel(e.target.value as ChannelType)}
                      className="w-full px-3 py-2.5 rounded-2xl bg-canvas border border-border-subtle font-medium text-ink focus:outline-none focus:border-brand-gold"
                    >
                      <option value="Direct WhatsApp">Direct WhatsApp</option>
                      <option value="Airbnb">Airbnb (Manual)</option>
                      <option value="Booking.com">Booking.com</option>
                      <option value="Agoda">Agoda</option>
                      <option value="Walk-in">Walk-in</option>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold text-[#555] uppercase tracking-wider mb-1">
                      Total Nilai Sewa (Rp) *
                    </label>
                    <input
                      type="number"
                      required
                      min={100000}
                      step={50000}
                      value={formGrossPayout}
                      onChange={(e) => setFormGrossPayout(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-2xl bg-canvas border border-border-subtle font-semibold text-ink focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#555] uppercase tracking-wider mb-1">
                      Cleaning Fee (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={10000}
                      value={formCleaningFee}
                      onChange={(e) => setFormCleaningFee(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-2xl bg-canvas border border-border-subtle font-medium text-ink focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#555] uppercase tracking-wider mb-1">
                      Tier Fee Kinghouse
                    </label>
                    <Select
                      value={formFeeTier}
                      onChange={(e) => setFormFeeTier(e.target.value as FeeTier)}
                      className="w-full px-3 py-2.5 rounded-2xl bg-canvas border border-border-subtle font-medium text-ink focus:outline-none focus:border-brand-gold"
                    >
                      <option value="standard">15% Standard</option>
                      <option value="premium">20% Premium</option>
                    </Select>
                  </div>
                </div>

                {/* Automatic Calculation Preview Box for Non-Tech Users */}
                <div className="p-4 rounded-2xl bg-canvas border border-border-subtle space-y-2">
                  <div className="flex items-center space-x-1.5 font-semibold text-ink">
                    <Sparkles className="h-3.5 w-3.5 text-brand-gold" />
                    <span>Kalkulasi Otomatis Sistem ERP:</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs pt-1">
                    <div>
                      <span className="text-mute block">Lama Menginap:</span>
                      <strong className="text-ink">{nightsCount} Malam</strong>
                    </div>
                    <div>
                      <span className="text-mute block">Komisi Mgmt ({payoutCalc.managementFeePercent}%):</span>
                      <strong className="text-amber-700">{formatCurrency(payoutCalc.managementFeeIdr, "IDR")}</strong>
                    </div>
                    <div>
                      <span className="text-mute block">Bagi Hasil Pemilik:</span>
                      <strong className="text-emerald-700">{formatCurrency(payoutCalc.netOwnerPayoutIdr, "IDR")}</strong>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#555] uppercase tracking-wider mb-1">
                    Catatan Tambahan (Opsional)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Tamu butuh extra bed dan early check-in jam 13:00"
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-canvas border border-border-subtle font-medium text-ink focus:outline-none focus:border-brand-gold"
                  />
                </div>

                <div className="pt-3 flex items-center justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 rounded-2xl border border-border-subtle text-mute hover:text-ink hover:bg-canvas transition-all cursor-pointer font-semibold"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-2xl bg-ink text-white font-semibold hover:bg-[#2B2A30] transition-all shadow-xs cursor-pointer"
                  >
                    Simpan Reservasi
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Delete Confirmation Modal (Full-Screen Portal) */}
      {mounted &&
        deleteConfirmRes &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setDeleteConfirmRes(null)
            }}
          >
            <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-[0_25px_70px_rgba(0,0,0,0.35)] border border-rose-100 space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
                <Trash2 className="h-6 w-6" />
              </div>

              <div className="text-center space-y-1.5">
                <h3 className="text-xl text-ink font-semibold">Batalkan / Hapus Reservasi?</h3>
                <p className="text-xs text-mute leading-relaxed">
                  Anda yakin ingin menghapus reservasi <strong className="text-ink">#{deleteConfirmRes.id}</strong> atas nama <strong className="text-ink">{deleteConfirmRes.guestName}</strong> ({deleteConfirmRes.propertyName})?
                </p>
              </div>

              <div className="pt-3 flex items-center justify-center space-x-3">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmRes(null)}
                  className="flex-1 py-2.5 rounded-2xl border border-border-subtle text-mute hover:text-ink hover:bg-canvas text-xs font-semibold transition-all cursor-pointer"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteBooking(deleteConfirmRes.id)}
                  className="flex-1 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-all shadow-xs cursor-pointer"
                >
                  Hapus Reservasi
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}

