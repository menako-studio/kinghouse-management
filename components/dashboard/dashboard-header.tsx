"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { Bell, X, Menu } from "lucide-react"
import { DASHBOARD_PAGES } from "@/components/dashboard/sidebar"
import { useNotifications, AlertCategory } from "@/components/dashboard/notification-context"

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

  // Close the notification panel on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const pageLabel =
    [...DASHBOARD_PAGES].reverse().find((p) => (p.href === "/dashboard" ? pathname === p.href : pathname.startsWith(p.href)))
      ?.label ?? "Dashboard"

  const getCategoryBadge = (cat: AlertCategory) => {
    switch (cat) {
      case "blog":
        return <span className="text-[11px] font-bold uppercase bg-[#FAF6EE] text-nakula-khaki-dark px-1.5 py-0.5 rounded-md border border-[#E8DFC8]">Blog</span>
      case "booking":
        return <span className="text-[11px] font-bold uppercase bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded-md border border-emerald-200">Booking</span>
      case "expense":
        return <span className="text-[11px] font-bold uppercase bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded-md border border-rose-200">POS</span>
      case "seo":
        return <span className="text-[11px] font-bold uppercase bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded-md border border-blue-200">SEO</span>
      case "sync":
        return <span className="text-[11px] font-bold uppercase bg-amber-50 text-amber-800 px-1.5 py-0.5 rounded-md border border-amber-200">iCal</span>
      default:
        return <span className="text-[11px] font-bold uppercase bg-canvas text-mute px-1.5 py-0.5 rounded-md border border-border-subtle">System</span>
    }
  }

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
          {/* Notifications Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setIsNotificationsOpen(!isNotificationsOpen)
              }}
              className="kd-ib"
              aria-label={unreadCount > 0 ? `Pemberitahuan, ${unreadCount} belum dibaca` : "Pemberitahuan"}
              aria-expanded={isNotificationsOpen}
            >
              <Bell className="kd-i" aria-hidden="true" />
              {unreadCount > 0 && <span className="kd-badge" />}
            </button>

            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-3xl bg-white border border-border-subtle shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-4 z-50 animate-sana-fade-in">
                <div className="flex items-center justify-between pb-3 border-b border-canvas">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-semibold text-ink">
                      Pemberitahuan Sistem
                    </span>
                    {unreadCount > 0 ? (
                      <span className="text-[11px] bg-brand-gold/15 text-bronze px-2 py-0.5 rounded-full font-bold">
                        {unreadCount} Baru
                      </span>
                    ) : (
                      <span className="text-[11px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold border border-emerald-200">
                        Sudah Dibaca
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllAsRead}
                        className="text-xs font-semibold text-nakula-khaki-dark hover:text-ink cursor-pointer"
                      >
                        Tandai Dibaca
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsNotificationsOpen(false)}
                      className="text-xs text-mute hover:text-ink cursor-pointer p-1"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-canvas text-xs max-h-72 overflow-y-auto">
                  {alerts.length > 0 ? (
                    alerts.map((alert) => (
                      <div
                        key={alert.id}
                        onClick={() => {
                          markAsRead(alert.id)
                          if (alert.actionUrl) {
                            setIsNotificationsOpen(false)
                            router.push(alert.actionUrl)
                          }
                        }}
                        className={`py-3 rounded-2xl px-2.5 transition-colors cursor-pointer group relative ${
                          alert.isRead ? "hover:bg-canvas opacity-75" : "bg-canvas/80 hover:bg-[#F3EFE6]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center space-x-1.5">
                            {!alert.isRead && (
                              <span className="h-1.5 w-1.5 rounded-full bg-brand-gold flex-shrink-0" />
                            )}
                            <span className="font-semibold text-ink line-clamp-1">
                              {alert.title}
                            </span>
                          </div>
                          <div className="flex items-center space-x-1.5 flex-shrink-0">
                            {getCategoryBadge(alert.category)}
                            <span className="text-[11px] text-nakula-khaki-dark font-mono">{alert.timeAgo}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                clearAlert(alert.id)
                              }}
                              className="opacity-0 group-hover:opacity-100 p-1 text-mute hover:text-rose-600 rounded transition-opacity cursor-pointer"
                              title="Hapus Notifikasi"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-mute mt-1 leading-relaxed">
                          {alert.message}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center space-y-1">
                      <p className="text-xs font-semibold text-ink">Tidak Ada Notifikasi</p>
                      <p className="text-xs text-mute">Semua sistem beroperasi normal tanpa kendala.</p>
                    </div>
                  )}
                </div>

                {alerts.length > 0 && (
                  <div className="pt-2 border-t border-canvas flex items-center justify-between text-xs">
                    <span className="text-mute font-mono">{alerts.length} Total Alerts</span>
                    <button
                      type="button"
                      onClick={clearAllAlerts}
                      className="text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
                    >
                      Hapus Semua
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </header>

    </>
  )
}
