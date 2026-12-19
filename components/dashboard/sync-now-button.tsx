"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { RefreshCw } from "lucide-react"

/** Pulls every configured iCal feed again, then re-renders the server page with the fresh data. */
export function SyncNowButton() {
  const router = useRouter()
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle")

  const sync = async () => {
    setState("busy")
    try {
      const res = await fetch("/api/erp/ical-sync?action=sync-all")
      const data = await res.json().catch(() => ({}))
      setState(res.ok && data.success ? "idle" : "failed")
      router.refresh()
    } catch {
      setState("failed")
    }
  }

  return (
    <button type="button" className="kd-btn kd-btn-line" style={{ width: "100%" }} onClick={sync} disabled={state === "busy"}>
      <RefreshCw className={`kd-i ${state === "busy" ? "animate-spin" : ""}`} aria-hidden="true" />
      <span aria-live="polite">
        {state === "busy" ? "Menyinkronkan..." : state === "failed" ? "Gagal, coba lagi" : "Sinkronkan sekarang"}
      </span>
    </button>
  )
}
