"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { AdminUser } from "@/lib/auth"
import { DashboardSidebar } from "@/components/dashboard/sidebar"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import "./dash.css"

export function DashboardShell({ adminUser, children }: { adminUser: AdminUser; children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()

  // Close the mobile drawer on navigation (state adjusted during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setMenuOpen(false)
  }

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false)
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    document.querySelector<HTMLElement>("#dashboard-menu .kd-close")?.focus()
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
      document.querySelector<HTMLElement>(".kd-burger")?.focus()
    }
  }, [menuOpen])

  return (
    <div lang="id" className="kd-root cms-dashboard-root font-sans" data-menu={menuOpen ? "open" : "closed"}>
      <a href="#kd-main" className="skip-link">
        Langsung ke konten
      </a>
      <DashboardSidebar adminUser={adminUser} onClose={() => setMenuOpen(false)} />
      <div className="kd-bd" aria-hidden="true" onClick={() => setMenuOpen(false)} />
      <div className="kd-main">
        <DashboardHeader menuOpen={menuOpen} onMenu={() => setMenuOpen(true)} />
        <main id="kd-main" tabIndex={-1} className="kd-content">{children}</main>
      </div>
    </div>
  )
}
