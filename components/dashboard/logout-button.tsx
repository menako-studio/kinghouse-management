"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"

export function LogoutButton({ className }: { className: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  const logout = async () => {
    if (busy) return
    setBusy(true)
    try {
      await fetch("/api/auth/logout", { method: "POST" })
    } finally {
      router.push("/login")
      router.refresh()
    }
  }

  return (
    <button type="button" onClick={logout} disabled={busy} className={className}>
      <LogOut className="kd-i" aria-hidden="true" />
      <span>{busy ? "Sedang keluar..." : "Keluar"}</span>
    </button>
  )
}
