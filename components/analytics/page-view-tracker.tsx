"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { isCmsPath, trackPageView } from "@/lib/analytics"

/**
 * Sends one GA4 page_view per route change (the initial gtag config has
 * send_page_view disabled, so this component is the only source).
 * Filters written to the query string are not a new page.
 */
export function PageViewTracker() {
  const pathname = usePathname()
  const lastSent = useRef<string | null>(null)

  useEffect(() => {
    if (!pathname || isCmsPath(pathname)) return
    // One page_view per page. React strict mode and re-renders must not double-send.
    if (lastSent.current === pathname) return

    // Next.js updates document.title after the route commits. Wait two frames so
    // the page_view carries the NEW page's title, not the previous page's.
    let raf2 = 0
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        lastSent.current = pathname
        trackPageView(pathname + window.location.search, document.title)
      })
    })
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
    }
  }, [pathname])

  return null
}
