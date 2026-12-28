"use client"

import { useState, useEffect } from "react"
import { CheckCircle2, ChevronLeft, ChevronRight, Plus, Download, Search, RefreshCw, Trash2, Pencil } from "lucide-react"
import { CURATED_VILLAS } from "@/lib/data"
import { Reservation, ChannelType, FeeTier } from "@/lib/erp/types"
import { calculateReservationPayout, hasRecordedAmount } from "@/lib/erp/calculations"
import { exportReservationsToCsv, downloadCsvFile } from "@/lib/erp/export"
import { formatCurrency } from "@/lib/utils"
import { useNotifications } from "@/components/dashboard/notification-context"
import { BookingsGanttChart, channelLabel, fmt, jakartaToday } from "@/components/dashboard/bookings-gantt-chart"
import { Dialog } from "@/components/dashboard/dialog"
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

// OTAs whose calendars sync here, with the /api/erp/ical-sync flag that says a villa has a link.
const OTAS = [
  { channel: "Airbnb", flag: "hasAirbnbIcalConfigured" },
  { channel: "Booking.com", flag: "hasBookingIcalConfigured" },
  { channel: "Agoda", flag: "hasAgodaIcalConfigured" },
] as const
type OtaName = (typeof OTAS)[number]["channel"]

const digits = (v: string) => v.replace(/\D/g, "")
/** Text-input display of a rupiah amount: "Rp 4.500.000". */
const rpInput = (n: number) => (n ? `Rp ${n.toLocaleString("id-ID")}` : "")

const LOAD_ERROR = "Data reservasi tidak bisa dimuat. Muat ulang halaman, atau masuk lagi bila sesi habis."

export default function DashboardBookingsPage() {
  const { addAlert, showToast } = useNotifications()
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
  const [amountRes, setAmountRes] = useState<Reservation | null>(null)
  const [amtGross, setAmtGross] = useState(0)
  const [amtClean, setAmtClean] = useState(0)
  const [amtTier, setAmtTier] = useState<FeeTier>("standard")
  const [amtError, setAmtError] = useState<string | null>(null)
  const [amtBusy, setAmtBusy] = useState(false)
  const [syncStatus, setSyncStatus] = useState<string>("Up to date")
  const [isSyncing, setIsSyncing] = useState(false)
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null)
  const [inboundSyncUrl, setInboundSyncUrl] = useState("")
  const [syncVillaSlug, setSyncVillaSlug] = useState(CURATED_VILLAS[0].slug)
  const [inboundChannel, setInboundChannel] = useState<OtaName>("Airbnb")
  /** Villas connected per OTA; null until the server has answered. */
  const [connected, setConnected] = useState<Record<OtaName, number> | null>(null)

  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    const loadReservations = async () => {
      try {
        let res = await fetch("/api/erp/reservations")
        let data = await res.json()
        if (!res.ok) return setLoadError(LOAD_ERROR)
        if (data.success && Array.isArray(data.reservations) && data.reservations.length > 0) {
          setReservations(data.reservations)
        } else {
          // Auto-sync the OTA iCal feeds if local store is empty
          await fetch("/api/erp/ical-sync?action=sync-all")
          res = await fetch("/api/erp/reservations")
          data = await res.json()
          if (!res.ok) return setLoadError(LOAD_ERROR)
          if (data.success && Array.isArray(data.reservations)) {
            setReservations(data.reservations)
          }
        }
      } catch (err) {
        setLoadError(LOAD_ERROR)
        console.warn("Failed to load reservations from API:", err)
      }
    }
    loadReservations()

    fetch("/api/erp/ical-sync")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then(({ activeFeeds }: { activeFeeds: Record<string, unknown>[] }) =>
        setConnected(
          Object.fromEntries(OTAS.map((o) => [o.channel, activeFeeds.filter((f) => f[o.flag]).length])) as Record<OtaName, number>
        )
      )
      .catch((err) => console.warn("Failed to load calendar connections:", err))
  }, [])

  // Form State for Manual Booking
  const [formPropertyId, setFormPropertyId] = useState(CURATED_VILLAS[0].id)
  const [formGuestName, setFormGuestName] = useState("")
  const [formGuestPhone, setFormGuestPhone] = useState("")
  const [formChannel, setFormChannel] = useState<ChannelType>("Direct WhatsApp")
  const [formCheckIn, setFormCheckIn] = useState(jakartaToday)
  const [formCheckOut, setFormCheckOut] = useState(() => new Date(Date.parse(`${jakartaToday()}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10))
  const [formGuests, setFormGuests] = useState(2)
  const [formGrossPayout, setFormGrossPayout] = useState(0)
  const [formCleaningFee, setFormCleaningFee] = useState(0)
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

    showToast("Reservasi Berhasil Ditambahkan!", `${newRes.guestName} · ${newRes.propertyName}`, "success")

    // Reset Form
    setFormGuestName("")
    setFormGuestPhone("")
    setFormNotes("")
  }

  const openAmount = (r: Reservation) => {
    setAmountRes(r)
    setAmtGross(hasRecordedAmount(r) ? r.grossPayoutIdr : 0)
    setAmtClean(hasRecordedAmount(r) ? r.cleaningFeeIdr : 0)
    setAmtTier(r.feeTier)
    setAmtError(null)
  }

  const amtCalc = calculateReservationPayout(amtGross, amtClean, amtTier)

  const handleSaveAmount = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!amountRes) return
    setAmtBusy(true)
    setAmtError(null)
    try {
      const res = await fetch("/api/erp/reservations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: amountRes.id, grossPayoutIdr: amtGross, cleaningFeeIdr: amtClean, feeTier: amtTier }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || "Nominal gagal disimpan. Coba lagi.")
      setReservations((list) => list.map((r) => (r.id === amountRes.id ? data.reservation : r)))
      setAmountRes(null)
      showToast("Nominal tersimpan", `${amountRes.guestName} · ${formatCurrency(amtGross, "IDR")}`, "success")
    } catch (err) {
      setAmtError(err instanceof Error ? err.message : "Nominal gagal disimpan. Coba lagi.")
    } finally {
      setAmtBusy(false)
    }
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

  const connectedOtas = OTAS.filter((o) => connected?.[o.channel]).map((o) => o.channel)
  const otaNames = connectedOtas.length > 0 ? new Intl.ListFormat("id-ID").format(connectedOtas) : "OTA"

  const handleForceSync = async () => {
    setIsSyncing(true)
    try {
      // 1. Trigger live batch sync across all configured OTA iCal feeds
      const syncRes = await fetch("/api/erp/ical-sync?action=sync-all")
      const syncData = await syncRes.json().catch(() => ({}))

      // 2. Refresh reservations from server
      const res = await fetch("/api/erp/reservations")
      const data = await res.json()
      setLoadError(res.ok ? null : LOAD_ERROR)
      if (data.success && Array.isArray(data.reservations)) {
        setReservations(data.reservations)
      }
      const failedFeeds: Array<{ propertyName: string; channel: string; error?: string }> = Array.isArray(syncData.details)
        ? syncData.details.filter((d: { error?: string }) => d.error)
        : []
      if (!syncRes.ok || !syncData.success) {
        const reason = failedFeeds[0]
          ? `${failedFeeds[0].propertyName} (${failedFeeds[0].channel}): ${failedFeeds[0].error}`
          : syncData.error || `HTTP ${syncRes.status}`
        setSyncStatus("Sinkronisasi gagal")
        addAlert({ title: "Sinkronisasi kalender gagal", message: reason, category: "sync" })
        showToast("Sinkronisasi Gagal", reason, "error")
        return
      }
      const importedText = syncData.totalImported ? ` (${syncData.totalImported} jadwal aktif)` : ""
      if (failedFeeds.length > 0) {
        showToast(
          "Sebagian Feed Gagal",
          failedFeeds.map((f) => `${f.propertyName} (${f.channel}): ${f.error}`).join(" · "),
          "error"
        )
      }
      setSyncStatus(`Baru saja disinkronkan dari ${otaNames}${importedText}`)
      addAlert({
        title: "Sinkronisasi kalender berhasil",
        message: `Jadwal dari ${otaNames} sudah diperbarui${importedText}.`,
        category: "sync",
      })
      showToast("Sinkronisasi Live Sukses!", `Jadwal dari ${otaNames} sudah diperbarui${importedText}.`, "success")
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
          channel: inboundChannel,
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

  // An empty calendar does not say whether the OTA has no bookings or is not connected.
  const selectedOta = OTAS.find((o) => o.channel === selectedChannel)?.channel
  const channelIsEmpty = selectedChannel !== "all" && !reservations.some((r) => r.channel === selectedChannel)
  const emptyNote = !channelIsEmpty
    ? null
    : !selectedOta
      ? `Belum ada booking dari ${channelLabel(selectedChannel)}.`
      : connected &&
        (connected[selectedOta] > 0
          ? `${selectedOta} tersambung di ${connected[selectedOta]} villa. Belum ada booking di kalendernya.`
          : `${selectedOta} belum dihubungkan.`)

  return (
    <div className="kd-page">
      <div className="kd-ph">
        <div>
          <h1>Kalender booking</h1>
          <p>Booking dari Airbnb, Booking.com, Agoda, dan WhatsApp dalam satu kalender.</p>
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

      {loadError && <p className="kd-note warn" role="alert">{loadError}</p>}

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
            ...OTAS.map((o) => [o.channel, o.channel]),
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
          {syncStatus === "Up to date" ? `Kalender ${otaNames} tersinkron otomatis` : syncStatus}
        </span>
        <button type="button" className="kd-lnk" onClick={handleForceSync} disabled={isSyncing}>
          <RefreshCw className={`kd-i ${isSyncing ? "animate-spin" : ""}`} aria-hidden="true" />
          {isSyncing ? "Menyinkronkan..." : "Sinkronkan sekarang"}
        </button>
        <button type="button" className="kd-lnk" onClick={() => setIsSyncModalOpen(true)}>
          Impor link kalender
        </button>
      </p>

      {emptyNote && <p className="kd-note" role="status">{emptyNote}</p>}

      {viewMode === "gantt" ? (
        <BookingsGanttChart reservations={filteredReservations} year={viewMonth.year} month={viewMonth.month} onEditAmount={openAmount} />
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
                      {blocked ? "–" : hasRecordedAmount(res) ? formatCurrency(res.grossPayoutIdr, "IDR") : (
                        <button type="button" className="kd-lnk" onClick={() => openAmount(res)}>
                          Isi nominal
                        </button>
                      )}
                    </td>
                    <td data-l="Bagi hasil pemilik" className="kd-num" style={{ fontWeight: 600 }}>
                      {blocked || !hasRecordedAmount(res) ? "–" : formatCurrency(res.netOwnerPayoutIdr, "IDR")}
                    </td>
                    <td data-l="Status">
                      <span className={`kd-tag ${blocked ? "" : "ok"}`}>{STATUS_LABEL[res.status] ?? res.status}</span>
                    </td>
                    <td className="r">
                      {!blocked && hasRecordedAmount(res) && (
                        <button
                          type="button"
                          onClick={() => openAmount(res)}
                          className="kd-ib"
                          aria-label={`Ubah nominal reservasi ${res.id}`}
                        >
                          <Pencil className="kd-i" aria-hidden="true" />
                        </button>
                      )}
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

      {isSyncModalOpen && (
        <Dialog
          id="dlg-ical"
          title="Impor jadwal dari OTA"
          sub="Tanggal yang sudah dipesan di Airbnb, Agoda, atau Booking.com ikut terblokir di sini."
          onClose={() => setIsSyncModalOpen(false)}
          footer={
            <>
              <button type="button" className="kd-btn kd-btn-line" onClick={() => setIsSyncModalOpen(false)}>
                Batal
              </button>
              <button type="submit" form="f-ical" className="kd-btn kd-btn-dark" disabled={isSyncing}>
                {isSyncing ? "Mengimpor…" : "Impor jadwal"}
              </button>
            </>
          }
        >
          <form id="f-ical" onSubmit={handleCustomIcalSync} className="kd-stack">
            <div className="kd-fld">
              <label htmlFor="ical-villa">Properti</label>
              <Select id="ical-villa" className="kd-inp" value={syncVillaSlug} onValueChange={setSyncVillaSlug}>
                {CURATED_VILLAS.map((villa) => (
                  <option key={villa.slug} value={villa.slug}>
                    {villa.name} ({villa.area})
                  </option>
                ))}
              </Select>
            </div>
            <div className="kd-fld">
              <label htmlFor="ical-channel">Asal kalender</label>
              <Select id="ical-channel" className="kd-inp" value={inboundChannel} onValueChange={(v) => setInboundChannel(v as OtaName)}>
                {OTAS.map((o) => (
                  <option key={o.channel} value={o.channel}>
                    {o.channel}
                  </option>
                ))}
              </Select>
            </div>
            <div className="kd-fld">
              <label htmlFor="ical-url">Link kalender (.ics)</label>
              <input
                id="ical-url"
                type="url"
                required
                autoComplete="off"
                className="kd-inp"
                style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 14 }}
                placeholder="https://…"
                value={inboundSyncUrl}
                onChange={(e) => setInboundSyncUrl(e.target.value)}
              />
              {inboundChannel === "Airbnb" && (
                <p className="kd-hint">
                  Di Airbnb: Pricing and availability › Calendar sync › Export calendar, lalu salin link-nya.
                </p>
              )}
            </div>
          </form>
        </Dialog>
      )}

      {isModalOpen && (
        <Dialog
          id="dlg-add"
          wide
          title="Tambah reservasi"
          sub="Untuk pesanan lewat WhatsApp atau tamu yang datang langsung. Komisi dan bagian pemilik dihitung otomatis."
          onClose={() => setIsModalOpen(false)}
          footer={
            <>
              <button type="button" className="kd-btn kd-btn-line" onClick={() => setIsModalOpen(false)}>
                Batal
              </button>
              <button type="submit" form="f-add" className="kd-btn kd-btn-dark">
                Simpan reservasi
              </button>
            </>
          }
        >
          <form id="f-add" onSubmit={handleManualAdd} className="kd-stack">
            <div className="kd-fld">
              <label htmlFor="add-villa">Properti</label>
              <Select id="add-villa" className="kd-inp" value={formPropertyId} onValueChange={setFormPropertyId}>
                {CURATED_VILLAS.map((villa) => (
                  <option key={villa.id} value={villa.id}>
                    {villa.name} ({villa.area})
                  </option>
                ))}
              </Select>
            </div>

            <div className="kd-grid2">
              <div className="kd-fld">
                <label htmlFor="add-name">Nama tamu</label>
                <input
                  id="add-name"
                  className="kd-inp"
                  required
                  autoComplete="off"
                  placeholder="Misalnya: Bpk. Hendra Gunawan"
                  value={formGuestName}
                  onChange={(e) => setFormGuestName(e.target.value)}
                />
              </div>
              <div className="kd-fld">
                <label htmlFor="add-phone">
                  Nomor WhatsApp <small>(boleh kosong)</small>
                </label>
                <input
                  id="add-phone"
                  type="tel"
                  className="kd-inp kd-num"
                  autoComplete="off"
                  placeholder="0812 3456 7890"
                  value={formGuestPhone}
                  onChange={(e) => setFormGuestPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="kd-grid3">
              <div className="kd-fld">
                <label htmlFor="add-in">Check-in</label>
                <DatePicker id="add-in" required className="kd-inp" value={formCheckIn} onValueChange={setFormCheckIn} />
              </div>
              <div className="kd-fld">
                <label htmlFor="add-out">Check-out</label>
                <DatePicker id="add-out" required className="kd-inp" value={formCheckOut} onValueChange={setFormCheckOut} />
              </div>
              <div className="kd-fld">
                <label htmlFor="add-channel">Dipesan lewat</label>
                <Select
                  id="add-channel"
                  className="kd-inp"
                  value={formChannel}
                  onValueChange={(v) => setFormChannel(v as ChannelType)}
                >
                  <option value="Direct WhatsApp">Direct WhatsApp</option>
                  <option value="Airbnb">Airbnb (manual)</option>
                  <option value="Booking.com">Booking.com</option>
                  <option value="Agoda">Agoda</option>
                  <option value="Walk-in">Walk-in</option>
                </Select>
              </div>
            </div>

            <div className="kd-grid3">
              <div className="kd-fld">
                <label htmlFor="add-gross">Total sewa</label>
                <input
                  id="add-gross"
                  className="kd-inp kd-num"
                  required
                  placeholder="Rp 0"
                  inputMode="numeric"
                  autoComplete="off"
                  value={rpInput(formGrossPayout)}
                  onChange={(e) => setFormGrossPayout(Number(digits(e.target.value)))}
                />
              </div>
              <div className="kd-fld">
                <label htmlFor="add-clean">Biaya kebersihan</label>
                <input
                  id="add-clean"
                  className="kd-inp kd-num"
                  inputMode="numeric"
                  autoComplete="off"
                  value={rpInput(formCleaningFee)}
                  onChange={(e) => setFormCleaningFee(Number(digits(e.target.value)))}
                />
              </div>
              <div className="kd-fld">
                <label htmlFor="add-tier">Paket fee</label>
                <Select id="add-tier" className="kd-inp" value={formFeeTier} onValueChange={(v) => setFormFeeTier(v as FeeTier)}>
                  <option value="standard">Standard 15%</option>
                  <option value="premium">Premium 20%</option>
                </Select>
              </div>
            </div>

            <div className="kd-slim">
              <p className="font-semibold" style={{ marginBottom: 10 }}>
                {nightsCount} malam
              </p>
              <dl className="kd-fac">
                <dt>Total sewa</dt>
                <dd>{formatCurrency(formGrossPayout, "IDR")}</dd>
                <dt>Biaya kebersihan</dt>
                <dd>− {formatCurrency(formCleaningFee, "IDR")}</dd>
                <dt>
                  Komisi Kinghouse ({payoutCalc.managementFeePercent}% dari{" "}
                  {formatCurrency(Math.max(0, formGrossPayout - formCleaningFee), "IDR")})
                </dt>
                <dd>− {formatCurrency(payoutCalc.managementFeeIdr, "IDR")}</dd>
                <dt className="tot">Bagian pemilik</dt>
                <dd className="tot">{formatCurrency(payoutCalc.netOwnerPayoutIdr, "IDR")}</dd>
              </dl>
            </div>

            <div className="kd-fld">
              <label htmlFor="add-notes">
                Catatan <small>(boleh kosong)</small>
              </label>
              <input
                id="add-notes"
                className="kd-inp"
                autoComplete="off"
                placeholder="Misalnya: butuh extra bed, check-in jam 13.00"
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
              />
            </div>
          </form>
        </Dialog>
      )}

      {amountRes && (
        <Dialog
          id="dlg-amt"
          title="Isi nominal reservasi"
          sub={`${amountRes.guestName} · ${amountRes.propertyName} · ${amountRes.nights} malam`}
          onClose={() => setAmountRes(null)}
          footer={
            <>
              <button type="button" className="kd-btn kd-btn-line" onClick={() => setAmountRes(null)}>
                Batal
              </button>
              <button type="submit" form="f-amt" className="kd-btn kd-btn-dark" disabled={amtBusy}>
                Simpan nominal
              </button>
            </>
          }
        >
          <form id="f-amt" onSubmit={handleSaveAmount} className="kd-stack">
            <div className="kd-grid3">
              <div className="kd-fld">
                <label htmlFor="amt-gross">Total sewa yang diterima</label>
                <input
                  id="amt-gross"
                  className="kd-inp kd-num"
                  required
                  inputMode="numeric"
                  autoComplete="off"
                  value={rpInput(amtGross)}
                  onChange={(e) => setAmtGross(Number(digits(e.target.value)))}
                />
              </div>
              <div className="kd-fld">
                <label htmlFor="amt-clean">Biaya kebersihan</label>
                <input
                  id="amt-clean"
                  className="kd-inp kd-num"
                  inputMode="numeric"
                  autoComplete="off"
                  value={rpInput(amtClean)}
                  onChange={(e) => setAmtClean(Number(digits(e.target.value)))}
                />
              </div>
              <div className="kd-fld">
                <label htmlFor="amt-tier">Paket fee</label>
                <Select id="amt-tier" className="kd-inp" value={amtTier} onValueChange={(v) => setAmtTier(v as FeeTier)}>
                  <option value="standard">Standard 15%</option>
                  <option value="premium">Premium 20%</option>
                </Select>
              </div>
            </div>
            <div className="kd-slim">
              <dl className="kd-fac">
                <dt>Komisi Kinghouse ({amtCalc.managementFeePercent}%)</dt>
                <dd>− {formatCurrency(amtCalc.managementFeeIdr, "IDR")}</dd>
                <dt className="tot">Bagian pemilik</dt>
                <dd className="tot">{formatCurrency(amtCalc.netOwnerPayoutIdr, "IDR")}</dd>
              </dl>
            </div>
            {amtError && <p className="kd-note warn" role="alert">{amtError}</p>}
          </form>
        </Dialog>
      )}

      {deleteConfirmRes && (
        <Dialog
          id="dlg-del"
          title={`Hapus reservasi #${deleteConfirmRes.id}?`}
          sub={`${deleteConfirmRes.guestName} · ${deleteConfirmRes.propertyName}`}
          onClose={() => setDeleteConfirmRes(null)}
          footer={
            <>
              <button type="button" className="kd-btn kd-btn-line" onClick={() => setDeleteConfirmRes(null)}>
                Kembali
              </button>
              <button type="button" className="kd-btn kd-btn-dark" onClick={() => handleDeleteBooking(deleteConfirmRes.id)}>
                Hapus reservasi
              </button>
            </>
          }
        >
          <p className="kd-sub">Reservasi dihapus dari daftar dan kalender booking. Ini tidak bisa dibatalkan.</p>
        </Dialog>
      )}
    </div>
  )
}

