import Link from "next/link"
import Image from "next/image"
import { ArrowUpRight, Plus } from "lucide-react"
import { CURATED_VILLAS } from "@/lib/data"
import { SyncNowButton } from "@/components/dashboard/sync-now-button"
import { CountUp } from "@/components/dashboard/count-up"
import type { Reservation } from "@/lib/erp/types"
import { formatCurrency } from "@/lib/utils"
import { hasRecordedAmount } from "@/lib/erp/calculations"
import { loadDashboardReservations, computeDashboardMetrics } from "@/lib/erp/dashboard-data"
import { getVillaIcalFeeds } from "@/lib/ical/feeds"

export const dynamic = "force-dynamic"

export default async function DashboardOverviewPage() {
  const totalReviews = CURATED_VILLAS.reduce((acc, v) => acc + v.reviewsCount, 0)
  const villasWithRating = CURATED_VILLAS.filter((v) => v.rating > 0)
  const averageRating = (
    villasWithRating.reduce((acc, v) => acc + v.rating, 0) / (villasWithRating.length || 1)
  )
    .toFixed(2)
    .replace(".", ",")

  // Retrieve actual reservations (Supabase → in-memory store → live Airbnb iCal pull)
  const dashboardData = await loadDashboardReservations()
  const { reservations, sync } = dashboardData
  const metrics = computeDashboardMetrics(reservations, CURATED_VILLAS.length)

  const displayRevenue = formatCurrency(metrics.grossRevenueIdr, "IDR")

  const feedErrors = sync?.results.filter((r) => r.error) ?? []
  const feedWarnings = sync?.results.filter((r) => r.warning) ?? []
  const airbnbFeeds = sync?.results.filter((r) => r.channel === "Airbnb") ?? []
  const airbnbHealthy = sync ? airbnbFeeds.some((r) => !r.error) : reservations.some((r) => r.channel === "Airbnb")
  const directBookings = reservations.filter((r) => r.channel === "Direct WhatsApp" || r.channel === "Walk-in").length
  const syncedAtLabel = sync
    ? new Date(sync.syncedAt).toLocaleString("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null
  // Calendar dates are plain YYYY-MM-DD strings, so compare them against today's date in Jakarta.
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" })
  const todayLabel = new Date().toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
  const live = reservations.filter((r) => r.status !== "Blocked" && r.status !== "Cancelled")
  const staying = live.filter((r) => r.checkIn <= today && r.checkOut > today)
  const upcoming = live
    .filter((r) => r.checkIn > today)
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn))
    .slice(0, 5)
  const channelFeeds = (channel: string) => sync?.results.filter((r) => r.channel === channel) ?? []
  const channelRows = [
    {
      name: "Airbnb",
      state: airbnbHealthy ? "ok" : "err",
      detail: `${reservations.filter((r) => r.channel === "Airbnb" && r.status !== "Blocked").length} booking${syncedAtLabel ? ` · terakhir ${syncedAtLabel}` : ""}`,
    },
    { name: "WhatsApp (langsung)", state: "ok", detail: `${directBookings} booking` },
    ...["Booking.com", "Agoda"].map((name) => {
      const connected = CURATED_VILLAS.some((v) => getVillaIcalFeeds(v.slug).some((f) => f.channel === name))
      if (!connected) return { name, state: "off", detail: "Belum dihubungkan" }
      // No sync in this server instance yet means nothing has failed.
      const healthy = channelFeeds(name).every((f) => !f.error)
      return { name, state: healthy ? "ok" : "err", detail: healthy ? "Tersambung" : "Gagal dibaca" }
    }),
  ]

  const showDiagnostics =
    reservations.length === 0 || feedErrors.length > 0 || feedWarnings.length > 0 || Boolean(dashboardData.supabaseError)

  return (
    <div className="kd-page">
      <div className="kd-ph">
        <div>
          <h1>Ringkasan</h1>
          <p className="first-letter:uppercase">{todayLabel}</p>
        </div>
        <div className="kd-ph-a">
          <a
            href="https://www.airbnb.com/users/profile/1470743715397835749"
            target="_blank"
            rel="noopener noreferrer"
            className="kd-btn kd-btn-line"
          >
            Profil Airbnb
            <ArrowUpRight className="kd-i" aria-hidden="true" />
            <span className="sr-only"> (tab baru)</span>
          </a>
          <Link href="/dashboard/bookings?tambah=1" className="kd-btn kd-btn-dark">
            <Plus className="kd-i" aria-hidden="true" />
            Tambah reservasi
          </Link>
        </div>
      </div>

      <dl className="kd-panel kd-kpis">
        <div className="kd-kpi">
          <dt>Pendapatan terkonfirmasi</dt>
          <dd className="kd-v"><CountUp value={displayRevenue} /></dd>
          <dd className="kd-m">{metrics.confirmedCount} booking · hanya nominal yang dicatat staf</dd>
        </div>
        <div className="kd-kpi">
          <dt>Okupansi 30 hari ke depan</dt>
          <dd className="kd-v"><CountUp value={`${metrics.occupancyPercent}%`} /></dd>
          <dd className="kd-m">
            {metrics.windowNightsBooked} dari {metrics.windowAvailableNights} malam terisi
          </dd>
          <dd className="kd-bar" aria-hidden="true">
            <i style={{ width: `${Math.min(100, metrics.occupancyPercent)}%` }} />
          </dd>
        </div>
        <div className="kd-kpi">
          <dt>Rating tamu Airbnb</dt>
          <dd className="kd-v"><CountUp value={String(averageRating)} /></dd>
          <dd className="kd-m">
            {totalReviews} ulasan · {villasWithRating.length} listing
          </dd>
        </div>
        <div className="kd-kpi">
          <dt>Tamu menginap</dt>
          <dd className="kd-v"><CountUp value={String(metrics.totalGuests)} /></dd>
          <dd className="kd-m">
            {metrics.upcomingCount} reservasi akan datang · {CURATED_VILLAS.length} unit aktif
          </dd>
        </div>
      </dl>

      {showDiagnostics && (
        <section className="kd-alert" role="status">
          <h2>
            {reservations.length === 0
              ? "Belum ada data reservasi yang berhasil dimuat"
              : "Sebagian sumber data bermasalah"}
          </h2>
          <ul>
            {!dashboardData.supabaseConfigured && (
              <li>
                Supabase belum dikonfigurasi (NEXT_PUBLIC_SUPABASE_URL &amp; SUPABASE_SERVICE_ROLE_KEY). Data hanya
                disimpan sementara di memori server.
              </li>
            )}
            {dashboardData.supabaseError && (
              <li>
                Supabase: {dashboardData.supabaseError}. Pastikan SUPABASE_SERVICE_ROLE_KEY sudah diisi di environment
                Vercel (kunci anon tidak punya akses ke tabel reservations).
              </li>
            )}
            {!sync && reservations.length === 0 && <li>Sinkronisasi iCal belum berjalan.</li>}
            {sync && sync.results.length === 0 && <li>Tidak ada URL iCal Airbnb, Booking.com atau Agoda yang terkonfigurasi.</li>}
            {feedErrors.map((r, i) => (
              <li key={`err-${i}`}>
                <span className="font-semibold">{r.propertyName}</span> ({r.channel}): {r.error}
              </li>
            ))}
            {feedWarnings.map((r, i) => (
              <li key={`warn-${i}`}>
                <span className="font-semibold">{r.propertyName}</span>: {r.warning}
              </li>
            ))}
            {sync && feedErrors.length === 0 && reservations.length === 0 && (
              <li>Semua feed iCal berhasil dibaca, tetapi belum ada booking di kalender Airbnb.</li>
            )}
          </ul>
        </section>
      )}

      <div className="kd-two">
        <section className="kd-panel" aria-labelledby="h-arrivals">
          <header>
            <h2 id="h-arrivals">Kedatangan berikutnya</h2>
            <Link href="/dashboard/bookings" className="kd-lnk">
              Buka kalender
            </Link>
          </header>
          {staying.map((r) => (
            <p key={r.id} className="kd-now">
              <span className="kd-dot" aria-hidden="true" />
              <span>
                <b>Sedang menginap:</b> {shortName(r)}, sampai {fmtDate(r.checkOut, true)}
              </span>
            </p>
          ))}
          <div style={{ paddingTop: staying.length ? 8 : 0 }}>
            {upcoming.length === 0 ? (
              <p className="kd-empty">Belum ada kedatangan yang terjadwal.</p>
            ) : (
              upcoming.map((r) => {
                const villa = findVilla(r)
                const d = new Date(`${r.checkIn}T00:00:00`)
                return (
                  <Link key={r.id} href="/dashboard/bookings" className="kd-arr">
                    <span className="kd-dt">
                      <b>{d.getDate()}</b>
                      <span>{d.toLocaleDateString("id-ID", { month: "short" })}</span>
                    </span>
                    {villa ? (
                      <Image className="kd-th" src={villa.heroImage} alt="" width={40} height={40} sizes="40px" />
                    ) : (
                      <span className="kd-th" />
                    )}
                    <span style={{ minWidth: 0 }}>
                      <strong>{shortName(r)}</strong>
                      <em>
                        {r.nights} malam · {r.guests} tamu · {channelLabel(r.channel)}
                      </em>
                    </span>
                    <span className="kd-amt">
                      {hasRecordedAmount(r) ? formatCurrency(r.grossPayoutIdr, "IDR") : "Belum diisi"}
                      <em>sampai {fmtDate(r.checkOut)}</em>
                    </span>
                  </Link>
                )
              })
            )}
          </div>
        </section>

        <section className="kd-panel" aria-labelledby="h-sync">
          <header>
            <h2 id="h-sync">Sinkronisasi kalender</h2>
            <span className={`kd-tag ${airbnbHealthy ? "ok" : "warn"}`}>{airbnbHealthy ? "Aktif" : "Bermasalah"}</span>
          </header>
          {channelRows.map((c) => (
            <div key={c.name} className="kd-ch">
              <span className={`kd-dot ${c.state === "ok" ? "" : c.state}`} aria-hidden="true" />
              <span style={{ minWidth: 0 }}>
                <strong>{c.name}</strong>
                <em>{c.detail}</em>
              </span>
            </div>
          ))}
          <div className="kd-ch-f">
            <SyncNowButton />
          </div>
        </section>
      </div>

      <section className="kd-panel" aria-labelledby="h-props">
        <header>
          <div>
            <h2 id="h-props">Properti</h2>
            <p>{CURATED_VILLAS.length} unit aktif</p>
          </div>
          <Link href="/dashboard/properties" className="kd-lnk">
            Lihat semua
          </Link>
        </header>
        <div className="kd-tw" role="region" aria-label="Tabel properti" tabIndex={0}>
          <table className="kd-tbl">
            <thead>
              <tr>
                <th scope="col">Properti</th>
                <th scope="col">Tarif per malam</th>
                <th scope="col">Kapasitas</th>
                <th scope="col">Rating Airbnb</th>
                <th scope="col" className="r">
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {CURATED_VILLAS.map((villa) => (
                <tr key={villa.id}>
                  <td>
                    <div className="kd-pn">
                      <Image src={villa.heroImage} alt="" width={56} height={42} sizes="56px" />
                      <div style={{ minWidth: 0 }}>
                        <strong>{villa.name}</strong>
                        <em>{villa.location}</em>
                      </div>
                    </div>
                  </td>
                  <td data-l="Tarif per malam" className="kd-num" style={{ fontWeight: 600 }}>
                    {villa.priceOnRequest ? "Belum ditentukan" : formatCurrency(villa.price.idr, "IDR")}
                  </td>
                  <td data-l="Kapasitas">{villa.capacity.guests} tamu</td>
                  <td data-l="Rating">
                    {villa.rating > 0 ? (
                      <span className="kd-stars">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="m12 2.8 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.6l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.8Z" />
                        </svg>
                        {villa.rating.toFixed(2).replace(".", ",")} <span>({villa.reviewsCount} ulasan)</span>
                      </span>
                    ) : (
                      <span className="kd-tag">Listing baru</span>
                    )}
                  </td>
                  <td className="r">
                    <Link href="/dashboard/properties" className="kd-lnk">
                      Kelola<span className="sr-only"> {villa.name}</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

function findVilla(r: Reservation) {
  return CURATED_VILLAS.find((v) => v.slug === r.propertySlug || v.id === r.propertyId)
}

// The first part of a listing title ("Sky House • Hotel-Style Bed …" → "Sky House") reads better in a list.
function shortName(r: Reservation) {
  return (findVilla(r)?.name ?? r.propertyName).split(/ • | With /)[0]
}

function fmtDate(iso: string, withYear = false) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
  })
}

function channelLabel(channel: string) {
  return channel === "Direct WhatsApp" ? "WhatsApp" : channel
}
