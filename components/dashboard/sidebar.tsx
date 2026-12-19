"use client"

import { useLayoutEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import {
  LayoutGrid,
  CalendarDays,
  Home,
  Tag,
  FileText,
  Search,
  BarChart3,
  Settings,
  ArrowUpRight,
  X,
} from "lucide-react"
import { AdminUser } from "@/lib/auth"
import { LogoutButton } from "@/components/dashboard/logout-button"

const NAV_GROUPS = [
  {
    label: "Operasional",
    items: [
      { href: "/dashboard", label: "Ringkasan", icon: LayoutGrid },
      { href: "/dashboard/bookings", label: "Kalender booking", icon: CalendarDays },
      { href: "/dashboard/properties", label: "Daftar properti", icon: Home },
      { href: "/dashboard/pricing", label: "Harga dan promo", icon: Tag },
    ],
  },
  {
    label: "Pertumbuhan",
    items: [
      { href: "/dashboard/blog", label: "Artikel blog", icon: FileText },
      { href: "/dashboard/seo", label: "Status Google", icon: Search },
      { href: "/dashboard/analytics", label: "Statistik dan laporan", icon: BarChart3 },
    ],
  },
  { label: "Akun", items: [{ href: "/dashboard/settings", label: "Pengaturan", icon: Settings }] },
]

export const DASHBOARD_PAGES = NAV_GROUPS.flatMap((g) => g.items)

export function DashboardSidebar({
  adminUser,
  onClose,
}: {
  adminUser?: AdminUser | null
  onClose: () => void
}) {
  const pathname = usePathname()
  const navRef = useRef<HTMLElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)

  // Slide the dark pill behind the current page's link.
  useLayoutEffect(() => {
    const nav = navRef.current
    const pill = pillRef.current
    const active = nav?.querySelector<HTMLElement>("[aria-current=page]")
    if (!nav || !pill) return
    if (!active) return void nav.removeAttribute("data-pill")
    const first = !nav.hasAttribute("data-pill")
    if (first) pill.style.transition = "none"
    pill.style.height = `${active.offsetHeight}px`
    pill.style.transform = `translateY(${active.offsetTop}px)`
    nav.setAttribute("data-pill", "")
    if (first) requestAnimationFrame(() => (pill.style.transition = ""))
  }, [pathname])

  return (
    <aside id="dashboard-menu" className="kd-side" aria-label="Menu dashboard">
      <div className="kd-side-top">
        <Link href="/dashboard" aria-label="Kinghouse Management, ke Ringkasan">
          <Image src="/brand/logo-secondary-charcoal.svg" alt="" width={160} height={64} priority />
        </Link>
        <button type="button" className="kd-close" onClick={onClose} aria-label="Tutup menu">
          <X className="kd-i" aria-hidden="true" />
        </button>
      </div>

      <nav ref={navRef} className="kd-nav" aria-label="Dashboard">
        <span ref={pillRef} className="kd-pill" aria-hidden="true" />
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="kd-grp">{group.label}</p>
            {group.items.map((item) => {
              const Icon = item.icon
              const active = item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href)
              return (
                <Link key={item.href} href={item.href} className="kd-it" aria-current={active ? "page" : undefined}>
                  <Icon className="kd-i" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      <div className="kd-side-bot">
        <a href="/" target="_blank" rel="noopener noreferrer" className="kd-it">
          <ArrowUpRight className="kd-i" aria-hidden="true" />
          <span>Buka website tamu</span>
          <span className="sr-only"> (tab baru)</span>
        </a>
        {adminUser && (
          <Link href="/dashboard/settings" className="kd-acct kd-it">
            <span className="kd-av" aria-hidden="true">KH</span>
            <span style={{ minWidth: 0 }}>
              <b>{adminUser.name}</b>
              <span>Super admin</span>
            </span>
          </Link>
        )}
        <LogoutButton className="kd-it" />
      </div>
    </aside>
  )
}
