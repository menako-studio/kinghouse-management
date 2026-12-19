"use client"

import { useEffect, useRef } from "react"
import { X } from "lucide-react"

/** CMS dialog: title, optional subtitle, close button, body and footer. Escape and a click outside close it. */
export function Dialog({
  id,
  wide,
  title,
  sub,
  onClose,
  children,
  footer,
}: {
  id: string
  /** 680px instead of 560px, for forms with three fields per row. */
  wide?: boolean
  title: string
  sub?: string
  onClose: () => void
  children: React.ReactNode
  footer: React.ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })
  useEffect(() => {
    ref.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
  return (
    <div className="kd-dlg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} tabIndex={-1} className={wide ? "kd-dlg-c wide" : "kd-dlg-c"} role="dialog" aria-modal="true" aria-labelledby={id}>
        <header>
          <div>
            <h2 id={id}>{title}</h2>
            {sub && <p>{sub}</p>}
          </div>
          <button type="button" className="kd-ib" onClick={onClose} aria-label="Tutup">
            <X className="kd-i" aria-hidden="true" />
          </button>
        </header>
        <div className="kd-dlg-b">{children}</div>
        <div className="kd-dlg-f">{footer}</div>
      </div>
    </div>
  )
}
