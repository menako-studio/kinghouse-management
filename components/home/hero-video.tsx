"use client"

import { useEffect, useRef, useSyncExternalStore } from "react"
import { heroMedia, SCENE_SOURCES, shouldAutostartVideo, MOBILE_QUERY } from "./hero-media-store"

/**
 * Background video layer. Renders nothing until a rendition is chosen, so the server HTML and the first paint
 * carry only the poster image (the LCP element). See shouldAutostartVideo for when it starts by itself.
 */
export function HeroVideo() {
  const { scene, variant, intent, loaded } = useSyncExternalStore(heroMedia.subscribe, heroMedia.getState, heroMedia.getServerState)
  const videoRef = useRef<HTMLVideoElement>(null)
  const src = variant ? SCENE_SOURCES[scene][variant] : null

  // Desktop autostart: after the window load event plus idle time, never competing with the LCP image.
  useEffect(() => {
    if (!shouldAutostartVideo()) return
    let cancelled = false
    let idleHandle: number | undefined
    let timeoutHandle: ReturnType<typeof setTimeout> | undefined
    const start = () => {
      if (cancelled || heroMedia.getState().variant) return
      heroMedia.set({ variant: window.matchMedia(MOBILE_QUERY).matches ? "mobile" : "desktop", intent: "play" })
    }
    const schedule = () => {
      if ("requestIdleCallback" in window) idleHandle = window.requestIdleCallback(start, { timeout: 3000 })
      else timeoutHandle = setTimeout(start, 1500)
    }
    if (document.readyState === "complete") schedule()
    else window.addEventListener("load", schedule, { once: true })
    return () => {
      cancelled = true
      window.removeEventListener("load", schedule)
      if (idleHandle !== undefined) window.cancelIdleCallback(idleHandle)
      if (timeoutHandle) clearTimeout(timeoutHandle)
    }
  }, [])

  // Follow the visitor's intent (and restart after a scene switch remounts the element).
  useEffect(() => {
    const video = videoRef.current
    if (!video || !src) return
    if (intent === "play") video.play().catch(() => heroMedia.set({ intent: "pause" }))
    else video.pause()
  }, [src, intent])

  if (!src) return null

  return (
    <video
      ref={videoRef}
      key={src}
      loop
      muted
      playsInline
      preload="metadata"
      aria-hidden="true"
      onLoadedData={() => heroMedia.set({ loaded: true })}
      onPlay={() => heroMedia.set({ playing: true })}
      onPause={() => heroMedia.set({ playing: false })}
      className={`absolute inset-0 z-0 h-full w-full object-cover transition-opacity duration-700 ${
        loaded ? "opacity-100" : "opacity-0"
      }`}
    >
      <source src={src} type="video/mp4" />
    </video>
  )
}
