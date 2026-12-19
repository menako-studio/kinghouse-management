"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react"
import {
  CheckCircle2,
  AlertCircle,
  Info,
  AlertTriangle,
  X,
} from "lucide-react"

export type AlertCategory = "blog" | "booking" | "expense" | "seo" | "system" | "sync"
export type ToastType = "success" | "info" | "warning" | "error"

export interface SystemAlert {
  id: string
  title: string
  message: string
  category: AlertCategory
  timestamp: string
  isRead: boolean
  actionUrl?: string
}

export interface ToastItem {
  id: string
  title: string
  message?: string
  type: ToastType
}

interface NotificationContextType {
  alerts: SystemAlert[]
  unreadCount: number
  addAlert: (alert: {
    title: string
    message: string
    category: AlertCategory
    actionUrl?: string
  }) => void
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  clearAlert: (id: string) => void
  clearAllAlerts: () => void
  showToast: (title: string, message?: string, type?: ToastType) => void
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

const STORAGE_KEY = "kinghouse_system_alerts_v1"

// Placeholder alerts an earlier build seeded into localStorage; drop them on load.
const RETIRED_SEED_IDS = new Set(["alert-1", "alert-2", "alert-3"])

/** "Baru saja", "5 menit lalu", "2 jam lalu", "3 hari lalu". */
export function formatTimeAgo(dateString: string): string {
  const minutes = Math.floor((Date.now() - new Date(dateString).getTime()) / 60000)
  if (minutes < 1) return "Baru saja"
  if (minutes < 60) return `${minutes} menit lalu`
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} jam lalu`
  return `${Math.floor(minutes / (60 * 24))} hari lalu`
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [alerts, setAlerts] = useState<SystemAlert[]>([])
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [isHydrated, setIsHydrated] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setAlerts(parsed.filter((a: SystemAlert) => !RETIRED_SEED_IDS.has(a.id)))
        }
      }
    } catch {
      // ignore JSON error
    }
    setIsHydrated(true)
  }, [])

  // Sync to localStorage whenever alerts change
  useEffect(() => {
    if (isHydrated) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(alerts))
      } catch {
        // ignore storage quota error
      }
    }
  }, [alerts, isHydrated])

  const unreadCount = alerts.filter((a) => !a.isRead).length

  const showToast = (title: string, message?: string, type: ToastType = "success") => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`
    const newToast: ToastItem = { id, title, message, type }
    setToasts((prev) => [...prev, newToast])

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4500)
  }

  const addAlert = ({
    title,
    message,
    category,
    actionUrl,
  }: {
    title: string
    message: string
    category: AlertCategory
    actionUrl?: string
  }) => {
    const now = new Date().toISOString()
    const newAlert: SystemAlert = {
      id: `alert-${Date.now()}`,
      title,
      message,
      category,
      timestamp: now,
      isRead: false,
      actionUrl,
    }

    setAlerts((prev) => [newAlert, ...prev])
  }

  const markAsRead = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, isRead: true } : a)))
  }

  const markAllAsRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, isRead: true })))
    showToast("Semua pemberitahuan ditandai dibaca", undefined, "info")
  }

  const clearAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id))
  }

  const clearAllAlerts = () => {
    setAlerts([])
    showToast("Semua pemberitahuan dihapus", undefined, "info")
  }

  return (
    <NotificationContext.Provider
      value={{
        alerts,
        unreadCount,
        addAlert,
        markAsRead,
        markAllAsRead,
        clearAlert,
        clearAllAlerts,
        showToast,
      }}
    >
      {children}
      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error("useNotifications must be used within a NotificationProvider")
  }
  return context
}

const TOAST_ICON = { success: CheckCircle2, info: Info, warning: AlertTriangle, error: AlertCircle }

// Floating toasts. Rendered outside .kd-root, so .kd-toasts carries the colour tokens (dash.css).
function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[]
  onDismiss: (id: string) => void
}) {
  // Always mounted: a live region has to exist before its first message to be announced.
  return (
    <div aria-live="polite" className="kd-toasts">
      {toasts.map((toast) => {
        const Icon = TOAST_ICON[toast.type]
        return (
          <div key={toast.id} role={toast.type === "error" ? "alert" : "status"} className={`kd-toast ${toast.type}`}>
            <span className="ti" aria-hidden="true">
              <Icon />
            </span>
            <div>
              <b>{toast.title}</b>
              {toast.message && <p>{toast.message}</p>}
            </div>
            <button type="button" className="kd-ib" onClick={() => onDismiss(toast.id)} aria-label="Tutup pesan">
              <X className="kd-i" aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
