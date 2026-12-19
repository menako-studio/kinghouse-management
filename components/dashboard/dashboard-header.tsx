"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { Bell, X, Menu } from "lucide-react"
import { DASHBOARD_PAGES } from "@/components/dashboard/sidebar"
import { useNotifications, formatTimeAgo, AlertCategory } from "@/components/dashboard/notification-context"

const CATEGORY_TAG: Record<AlertCategory, { label: string; tone: string }> = {
  booking: { label: "Booking", tone: "ok" },
  sync: { label: "Sinkronisasi", tone: "" },
  blog: { label: "Blog", tone: "" },
  expense: { label: "Biaya", tone: "" },
  seo: { label: "Google", tone: "" },
  system: { label: "Sistem", tone: "" },
}

interface DashboardHeaderProps {
  menuOpen: boolean
  onMenu: () => void
}

export function DashboardHeader({ menuOpen, onMenu }: DashboardHeaderProps) {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const { alerts, unreadCount, markAsRead, markAllAsRead, clearAlert, clearAllAlerts } = useNotifications()
  const notifRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const router = useRouter()

  // Close the notification panel on outside click or Escape
  useEffect(() => {
    if (!isNotificationsOpen) return
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false)
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return
      setIsNotificationsOpen(false)
      notifRef.current?.querySelector<HTMLElement>("button")?.focus()
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleKey)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKey)
    }
  }, [isNotificationsOpen])

  const pageLabel =
    [...DASHBOARD_PAGES].reverse().find((p) => (p.href === "/dashboard" ? pathname === p.href : pathname.startsWith(p.href)))
      ?.label ?? "Dashboard"

  return (
    <>
      <header className="kd-top">
        <button
          type="button"
          className="kd-burger"
          onClick={onMenu}
          aria-label="Buka menu"
          aria-controls="dashboard-menu"
          aria-expanded={menuOpen}
        >
          <Menu className="kd-i" aria-hidden="true" />
        </button>
        <Link href="/dashboard" className="kd-logo-m" aria-label="Kinghouse Management, ke Ringkasan">
          <Image src="/brand/logo-secondary-charcoal.svg" alt="" width={100} height={40} />
        </Link>
        <span className="kd-crumb">{pageLabel}</span>

        <div className="kd-tr">
          <div className="kd-np-w" ref={notifRef}>
            <button
              type="button"
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className="kd-ib"
              aria-label={unreadCount > 0 ? `Pemberitahuan, ${unreadCount} belum dibaca` : "Pemberitahuan"}
              aria-expanded={isNotificationsOpen}
              aria-controls="kd-np"
            >
              <Bell className="kd-i" aria-hidden="true" />
              {/* keyed by the newest alert so the dot pings when one arrives */}
              {unreadCount > 0 && <span key={alerts[0]?.id} className="kd-badge ping" />}
            </button>

            {isNotificationsOpen && (
              <div className="kd-np" id="kd-np" role="dialog" aria-labelledby="kd-np-h">
                <header>
                  <h2 id="kd-np-h">
                    Pemberitahuan
                    {unreadCount > 0 && <span className="kd-tag warn">{unreadCount} baru</span>}
                  </h2>
                  {unreadCount > 0 && (
                    <button type="button" className="kd-lnk" onClick={markAllAsRead}>
                      Tandai semua dibaca
                    </button>
                  )}
                </header>

                {alerts.length > 0 ? (
                  <>
                    <ul className="kd-np-l">
                      {alerts.map((alert) => {
                        const tag = CATEGORY_TAG[alert.category] ?? CATEGORY_TAG.system
                        return (
                          <li key={alert.id} className={`kd-np-it in${alert.isRead ? "" : " new"}`}>
                            <button
                              type="button"
                              onClick={() => {
                                markAsRead(alert.id)
                                if (alert.actionUrl) {
                                  setIsNotificationsOpen(false)
                                  router.push(alert.actionUrl)
                                }
                              }}
                            >
                              <b>{alert.title}</b>
                              <p>{alert.message}</p>
                              <span className="kd-np-meta">
                                <span className={`kd-tag ${tag.tone}`}>{tag.label}</span>
                                <span>{formatTimeAgo(alert.timestamp)}</span>
                              </span>
                            </button>
                            <button
                              type="button"
                              className="kd-ib"
                              onClick={() => clearAlert(alert.id)}
                              aria-label={`Hapus pemberitahuan: ${alert.title}`}
                            >
                              <X className="kd-i" aria-hidden="true" />
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                    <div className="kd-np-f">
                      <span>Tersimpan di browser ini</span>
                      <button type="button" className="kd-lnk" onClick={clearAllAlerts}>
                        Hapus semua
                      </button>
                    </div>
                  </>
                ) : (
                  <p className="kd-np-empty">
                    <b>Belum ada pemberitahuan</b>
                    Booking baru, sinkronisasi yang gagal, dan artikel yang terbit akan muncul di sini.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

    </>
  )
}
