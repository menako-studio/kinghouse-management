"use client"

import { useEffect, useRef } from "react"

// First number in an id-ID string: "Rp 74.019.000", "4,88", "17%".
const NUM = /\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/

/** Renders `value` and counts its number up from zero whenever it changes. */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const text = ref.current?.firstChild
    const m = value.match(NUM)
    if (!text || !m || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const decimals = m[0].split(",")[1]?.length ?? 0
    const target = Number(m[0].replace(/\./g, "").replace(",", "."))
    const fmt = (n: number) =>
      n.toLocaleString("id-ID", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 700)
      const eased = 1 - Math.pow(1 - t, 3)
      // Same text node React owns, so a later re-render still lands on it.
      text.nodeValue = t < 1 ? value.replace(m[0], fmt(target * eased)) : value
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      text.nodeValue = value
    }
  }, [value])

  return <span ref={ref}>{value}</span>
}
