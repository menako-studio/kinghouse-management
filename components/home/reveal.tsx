"use client"

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react"

/**
 * Fades a block in once, the first time it scrolls into view. Content is fully visible in the server HTML
 * and without JavaScript: only blocks that start below the fold are hidden after mount, and never when the
 * visitor prefers reduced motion. The styles live in globals.css under [data-reveal].
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode
  className?: string
  /** Seconds. Keep it under 0.15 so a row of cards still reads as one movement. */
  delay?: number
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return
    el.dataset.reveal = "out"
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        el.dataset.reveal = "in"
        io.disconnect()
      },
      { rootMargin: "0px 0px -8% 0px" }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const style: CSSProperties | undefined = delay ? { transitionDelay: `${delay}s` } : undefined
  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  )
}
