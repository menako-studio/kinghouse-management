"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { useLocalization } from "@/lib/context/localization-context"
import "./date-range-picker.css"

const pad = (n: number) => String(n).padStart(2, "0")
const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
function fromIso(iso?: string): Date | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(y, m - 1, d)
}
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1)
const nightsOf = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 86_400_000)

const POPOVER_WIDTH = 332
const POPOVER_HEIGHT = 440

/**
 * Vertical placement for a calendar popover (position: fixed) next to its trigger, keeping clear of the
 * sticky site header. When it fits neither below nor above, the page scrolls so it can open below.
 */
export function roomForPopover(rect: DOMRect, height: number): React.CSSProperties {
  const gap = 10
  const headerBottom = Math.max(0, document.querySelector(".kh-hd")?.getBoundingClientRect().bottom ?? 0)
  const below = window.innerHeight - rect.bottom - gap
  const above = rect.top - headerBottom - gap
  if (below >= height) return { top: rect.bottom + gap }
  if (above >= height) return { bottom: window.innerHeight - rect.top + gap }
  // Instant, not smooth: this also runs from the scroll listener, and stacked smooth scrolls overshoot.
  const delta = Math.min(height - below, above)
  if (delta > 1) window.scrollBy({ top: delta, behavior: "instant" })
  return { top: rect.bottom - Math.max(delta, 0) + gap }
}

export interface DateRangePickerProps {
  /** ISO `YYYY-MM-DD`, or "". */
  start: string
  end: string
  /** `end` is "" while only the check-in is chosen. */
  onChange: (start: string, end: string) => void
  /** Earliest selectable day (ISO). Defaults to today. */
  min?: string
  /** "line": one underlined field. "split": Check-in and Check-out side by side (booking card). */
  variant?: "line" | "split"
  startLabel?: string
  endLabel?: string
  placeholder?: string
  className?: string
  "aria-labelledby"?: string
  "aria-label"?: string
}

/**
 * Brand range calendar: one popover to pick check-in then check-out, with the
 * range tinted between the two days and a running night count. Replaces the
 * native date input; keyboard: arrows, PageUp/PageDown, Home/End, Enter, Esc.
 */
export function DateRangePicker({
  start,
  end,
  onChange,
  min,
  variant = "line",
  startLabel,
  endLabel,
  placeholder,
  className,
  "aria-labelledby": labelledBy,
  "aria-label": ariaLabel,
}: DateRangePickerProps) {
  const { language } = useLocalization()
  const isId = language === "ID"
  const locale = isId ? "id-ID" : "en-GB"
  const s = fromIso(start)
  const e = fromIso(end)
  const today = React.useMemo(() => fromIso(min) ?? fromIso(toIso(new Date()))!, [min])

  const [open, setOpen] = React.useState(false)
  const [focusDate, setFocusDate] = React.useState<Date>(() => s ?? today)
  const [dir, setDir] = React.useState<"fwd" | "back" | "">("")
  const [position, setPosition] = React.useState<React.CSSProperties | null>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const popRef = React.useRef<HTMLDivElement>(null)
  const closeTimer = React.useRef(0)
  const reactId = React.useId()
  const monthId = `${reactId}-month`

  const place = React.useCallback(() => {
    const rect = rootRef.current?.getBoundingClientRect()
    if (!rect) return
    const width = Math.min(POPOVER_WIDTH, window.innerWidth - 16)
    const left = Math.min(Math.max(8, variant === "split" ? rect.right - width : rect.left), window.innerWidth - width - 8)
    setPosition({ position: "fixed", left, width, ...roomForPopover(rect, POPOVER_HEIGHT) })
  }, [variant])

  const openPicker = () => {
    setFocusDate(s ?? today)
    setDir("")
    place()
    setOpen(true)
  }
  const close = (focusTrigger = false) => {
    setOpen(false)
    if (focusTrigger) rootRef.current?.querySelector<HTMLButtonElement>("[data-trigger]")?.focus()
  }

  React.useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  React.useEffect(() => {
    if (!open) return
    const onPointer = (ev: PointerEvent) => {
      const t = ev.target as Node
      if (rootRef.current?.contains(t) || popRef.current?.contains(t)) return
      setOpen(false)
    }
    document.addEventListener("pointerdown", onPointer)
    window.addEventListener("resize", place)
    window.addEventListener("scroll", place, true)
    return () => {
      document.removeEventListener("pointerdown", onPointer)
      window.removeEventListener("resize", place)
      window.removeEventListener("scroll", place, true)
    }
  }, [open, place])

  // Keep DOM focus on the highlighted day while open, so the arrow keys keep working after a re-render.
  React.useEffect(() => {
    if (!open) return
    popRef.current?.querySelector<HTMLButtonElement>(`[data-day="${toIso(focusDate)}"]`)?.focus({ preventScroll: true })
  }, [open, focusDate])

  const disabledDay = (d: Date) => d < today
  const clamp = (d: Date) => (d < today ? today : d)

  const pick = (d: Date) => {
    const iso = toIso(d)
    if (!s || e || d <= s) {
      onChange(iso, "")
      setFocusDate(d)
    } else {
      onChange(start, iso)
      closeTimer.current = window.setTimeout(() => close(true), 380)
    }
  }

  const onGridKey = (ev: React.KeyboardEvent) => {
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focusDate, -1),
      ArrowRight: () => addDays(focusDate, 1),
      ArrowUp: () => addDays(focusDate, -7),
      ArrowDown: () => addDays(focusDate, 7),
      PageUp: () => new Date(focusDate.getFullYear(), focusDate.getMonth() - 1, focusDate.getDate()),
      PageDown: () => new Date(focusDate.getFullYear(), focusDate.getMonth() + 1, focusDate.getDate()),
      Home: () => addDays(focusDate, -((focusDate.getDay() + 6) % 7)),
      End: () => addDays(focusDate, 6 - ((focusDate.getDay() + 6) % 7)),
    }
    if (moves[ev.key]) {
      ev.preventDefault()
      setFocusDate(clamp(moves[ev.key]()))
    } else if (ev.key === "Escape") {
      ev.preventDefault()
      close(true)
    }
  }

  const monthStart = new Date(focusDate.getFullYear(), focusDate.getMonth(), 1)
  const gridStart = addDays(monthStart, -((monthStart.getDay() + 6) % 7))
  const days = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i))
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    addDays(new Date(2024, 0, 1), i).toLocaleDateString(locale, { weekday: "short" })
  )
  const prevDisabled = monthStart <= new Date(today.getFullYear(), today.getMonth(), 1)

  const short = (d: Date) => d.toLocaleDateString(locale, { day: "numeric", month: "short" })
  const long = (d: Date) => d.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" })
  const empty = placeholder ?? (isId ? "Pilih tanggal" : "Select dates")
  const lineLabel = s ? (e ? `${short(s)} → ${short(e)}` : `${short(s)} → …`) : empty
  const footer = s && e ? `${nightsOf(s, e)} ${isId ? "malam" : nightsOf(s, e) === 1 ? "night" : "nights"}` : s ? (isId ? "Pilih check-out" : "Pick check-out") : isId ? "Pilih check-in" : "Pick check-in"
  const addDate = isId ? "Tambah tanggal" : "Add date"

  const triggerProps = {
    "data-trigger": true,
    "aria-haspopup": "dialog" as const,
    "aria-expanded": open,
    onClick: () => (open ? close() : openPicker()),
    onKeyDown: (ev: React.KeyboardEvent) => {
      if (!open && ev.key === "ArrowDown") {
        ev.preventDefault()
        openPicker()
      }
    },
  }

  return (
    <div ref={rootRef} className={cn("drp", variant === "split" && "drp-split", className)}>
      {variant === "split" ? (
        <div className="drp-two">
          <div className="drp-fld">
            <span className="drp-k" id={`${reactId}-s`}>{startLabel ?? (isId ? "Check-in" : "Check-in")}</span>
            <button type="button" {...triggerProps} aria-labelledby={`${reactId}-s ${reactId}-sv`} className="drp-btn">
              <span id={`${reactId}-sv`}>{s ? long(s) : addDate}</span>
              <Calendar aria-hidden="true" />
            </button>
          </div>
          <div className="drp-fld">
            <span className="drp-k" id={`${reactId}-e`}>{endLabel ?? (isId ? "Check-out" : "Check-out")}</span>
            <button type="button" {...triggerProps} aria-labelledby={`${reactId}-e ${reactId}-ev`} className="drp-btn">
              <span id={`${reactId}-ev`}>{e ? long(e) : addDate}</span>
              <Calendar aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          {...triggerProps}
          aria-label={ariaLabel ? `${ariaLabel}: ${lineLabel}` : undefined}
          aria-labelledby={ariaLabel || !labelledBy ? undefined : `${labelledBy} ${reactId}-v`}
          className="drp-btn drp-line"
        >
          <span id={`${reactId}-v`} className={cn(!s && "drp-empty")}>{lineLabel}</span>
          <Calendar aria-hidden="true" />
        </button>
      )}

      {open &&
        position &&
        createPortal(
          <div
            ref={popRef}
            role="dialog"
            aria-modal="false"
            aria-label={isId ? "Pilih tanggal" : "Choose dates"}
            style={position}
            className="drp-pop"
          >
            <div className="drp-h">
              <button
                type="button"
                className="drp-n"
                disabled={prevDisabled}
                aria-label={isId ? "Bulan sebelumnya" : "Previous month"}
                onClick={() => {
                  setDir("back")
                  setFocusDate(clamp(addMonths(monthStart, -1)))
                }}
              >
                <ChevronLeft aria-hidden="true" />
              </button>
              <b id={monthId} aria-live="polite">
                {monthStart.toLocaleDateString(locale, { month: "long", year: "numeric" })}
              </b>
              <button
                type="button"
                className="drp-n"
                aria-label={isId ? "Bulan berikutnya" : "Next month"}
                onClick={() => {
                  setDir("fwd")
                  setFocusDate(addMonths(monthStart, 1))
                }}
              >
                <ChevronRight aria-hidden="true" />
              </button>
            </div>

            <div className="drp-w" aria-hidden="true">
              {weekdays.map((w) => (
                <span key={w}>{w}</span>
              ))}
            </div>
            <div key={monthId + monthStart.getTime()} role="grid" aria-labelledby={monthId} onKeyDown={onGridKey} className={cn("drp-g", dir)}>
              {Array.from({ length: 6 }, (_, wk) => wk).filter((wk) => days.slice(wk * 7, wk * 7 + 7).some((d) => d.getMonth() === monthStart.getMonth())).map((wk) => (
                <div key={wk} role="row" className="drp-r">
              {days.slice(wk * 7, wk * 7 + 7).map((d) => {
                const iso = toIso(d)
                const inMonth = d.getMonth() === monthStart.getMonth()
                const off = disabledDay(d)
                const isS = s !== null && d.getTime() === s.getTime()
                const isE = e !== null && d.getTime() === e.getTime()
                const mid = s !== null && e !== null && d > s && d < e
                return inMonth ? (
                  <button
                    key={iso}
                    type="button"
                    role="gridcell"
                    data-day={iso}
                    tabIndex={iso === toIso(focusDate) ? 0 : -1}
                    disabled={off}
                    aria-selected={isS || isE}
                    aria-label={d.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                    onClick={() => pick(d)}
                    className={cn("drp-d", isS && "s", isE && "e", mid && "mid", iso === toIso(today) && "td")}
                  >
                    {d.getDate()}
                  </button>
                ) : (
                  <i key={iso} aria-hidden="true" />
                )
              })}
                </div>
              ))}
            </div>

            <div className="drp-f">
              <span role="status">{footer}</span>
              <button
                type="button"
                className="drp-c"
                onClick={() => {
                  onChange("", "")
                  setFocusDate(today)
                }}
              >
                {isId ? "Hapus" : "Clear"}
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}
