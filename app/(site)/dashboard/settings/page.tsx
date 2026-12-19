import Link from "next/link"
import { getAdminSession } from "@/lib/auth-server"
import { SESSION_MAX_AGE } from "@/lib/auth"
import { LogoutButton } from "@/components/dashboard/logout-button"

export default async function DashboardSettingsPage() {
  const user = await getAdminSession()
  const name = user?.name ?? "Admin"
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="kd-page">
      <div className="kd-ph">
        <div>
          <h1>Pengaturan</h1>
          <p>Akun yang sedang dipakai dan keamanan sesi masuk.</p>
        </div>
      </div>

      <div className="kd-set">
        <section className="kd-panel" aria-labelledby="set-akun">
          <header>
            <h2 id="set-akun">Akun</h2>
          </header>
          <div className="kd-prof">
            <span className="kd-av" aria-hidden="true">{initials}</span>
            <div>
              <b>{name}</b>
              <span className="kd-sub">Super admin</span>
            </div>
          </div>
          <dl className="kd-defs">
            <dt>
              <label htmlFor="set-name">Nama</label>
            </dt>
            <dd>
              <input id="set-name" className="kd-inp ro" readOnly value={name} />
            </dd>
            <dt>
              <label htmlFor="set-email">Email</label>
            </dt>
            <dd>
              <input id="set-email" className="kd-inp ro" readOnly value={user?.email ?? ""} />
            </dd>
            <dt>
              <label htmlFor="set-role">Peran</label>
            </dt>
            <dd>
              <input id="set-role" className="kd-inp ro" readOnly value="Super admin, akses penuh" />
            </dd>
          </dl>
          <div className="kd-pb">
            <p className="kd-note">
              Nama, email, dan kata sandi diatur di konfigurasi server. Hubungi developer untuk mengubahnya.
            </p>
          </div>
        </section>

        <section className="kd-panel" aria-labelledby="set-aman">
          <header>
            <h2 id="set-aman">Keamanan</h2>
          </header>
          <dl className="kd-defs">
            <dt>Lama sesi</dt>
            <dd>{SESSION_MAX_AGE / 3600} jam, lalu perlu masuk lagi</dd>
            <dt>Koneksi</dt>
            <dd>Terenkripsi (HTTPS)</dd>
          </dl>
          <div className="kd-pb">
            <LogoutButton className="kd-btn kd-btn-line" />
          </div>
        </section>

        <section className="kd-panel" aria-labelledby="set-ical">
          <header>
            <h2 id="set-ical">Kalender iCal</h2>
          </header>
          <div className="kd-pb">
            <p>
              Tiap villa punya tautan kalender sendiri untuk Airbnb.{" "}
              <Link className="kd-lnk" href="/dashboard/properties">
                Buka Daftar properti
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
