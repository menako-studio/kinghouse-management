"use client"

import { useEffect, useRef, type ReactNode } from "react"
import "@/components/villas/villa-catalog.css"
import "./content.css"

/**
 * A row of chips that slides sideways on tablet and phone (the CSS turns it into one line there).
 * The right edge fades until the row is scrolled to its end, and a mouse can drag the row because
 * the scrollbar is hidden; touch scrolls natively.
 */
export function SlideRow({ as = "div", className, label, children }: { as?: "div" | "ul"; className: string; label?: string; children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null)
  const row = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const w = wrap.current
    const u = row.current
    if (!w || !u) return
    const update = () => {
      w.dataset.end = String(u.scrollWidth <= u.clientWidth + 4 || u.scrollLeft + u.clientWidth >= u.scrollWidth - 4)
    }
    update()
    u.addEventListener("scroll", update, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(u)

    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button || u.scrollWidth <= u.clientWidth) return
      const x = e.clientX
      const left = u.scrollLeft
      let moved = false
      const move = (ev: PointerEvent) => {
        const dx = ev.clientX - x
        if (!moved && Math.abs(dx) > 4) {
          moved = true
          u.classList.add("drag")
        }
        if (moved) u.scrollLeft = left - dx
      }
      const stopClick = (ev: Event) => {
        ev.stopPropagation()
        ev.preventDefault()
      }
      const up = () => {
        window.removeEventListener("pointermove", move)
        window.removeEventListener("pointerup", up)
        u.classList.remove("drag")
        if (moved) {
          // The click that ends a drag must not pick the chip under the pointer.
          u.addEventListener("click", stopClick, { capture: true, once: true })
          setTimeout(() => u.removeEventListener("click", stopClick, true), 0)
        }
      }
      window.addEventListener("pointermove", move)
      window.addEventListener("pointerup", up)
    }
    u.addEventListener("pointerdown", down)
    return () => {
      u.removeEventListener("scroll", update)
      u.removeEventListener("pointerdown", down)
      ro.disconnect()
    }
  }, [])

  const Row = as as "div"
  return (
    <div ref={wrap} className="ct-cw">
      <Row ref={row} className={className} role={as === "div" ? "group" : undefined} aria-label={label}>
        {children}
      </Row>
    </div>
  )
}
