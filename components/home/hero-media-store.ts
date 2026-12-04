// Tiny external store shared by the hero's two client islands (the <video> layer and the control dock),
// so the rest of the hero can stay a server component. Read through useSyncExternalStore.

export type SceneMode = "lifestyle" | "architecture"
export type VideoVariant = "mobile" | "desktop"

export interface HeroMediaState {
  scene: SceneMode
  /** `null` until a rendition is chosen: the video is not in the DOM before that. */
  variant: VideoVariant | null
  /** What the visitor (or the autostart rule) wants. The <video> follows it. */
  intent: "play" | "pause"
  /** The <video> is actually playing right now. */
  playing: boolean
  /** The first frame of the current scene has decoded, so the video can fade in over the poster. */
  loaded: boolean
}

const INITIAL: HeroMediaState = { scene: "lifestyle", variant: null, intent: "pause", playing: false, loaded: false }

let state = INITIAL
const listeners = new Set<() => void>()

export const heroMedia = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  getState: () => state,
  getServerState: () => INITIAL,
  set(patch: Partial<HeroMediaState>) {
    state = { ...state, ...patch }
    listeners.forEach((listener) => listener())
  },
}

// Web-optimized renditions (H.264, 24fps, faststart, no audio track).
// Mobile files are pre-cropped to a portrait ratio so phones never download pixels they can't display.
export const SCENE_SOURCES: Record<SceneMode, Record<VideoVariant, string>> = {
  lifestyle: {
    desktop: "/properties/versatile-house/web/lifestyle-desktop.mp4",
    mobile: "/properties/versatile-house/web/lifestyle-mobile.mp4",
  },
  architecture: {
    desktop: "/properties/versatile-house/web/architecture-desktop.mp4",
    mobile: "/properties/versatile-house/web/architecture-mobile.mp4",
  },
}

export const MOBILE_QUERY = "(max-width: 767px)"

type NavigatorSignals = Navigator & {
  deviceMemory?: number
  connection?: { saveData?: boolean; effectiveType?: string }
}

/**
 * Autostart rule for the background video. The poster image is always the first thing shown; the video only
 * starts on its own when ALL of these hold:
 *   - the screen is not a phone/small tablet (<768px). On mobile the video starts only when the visitor taps Play:
 *     scroll or touch is not consent to stream a 1 MB+ file over a cellular connection;
 *   - the visitor has not asked for reduced motion;
 *   - Data Saver is off and, where the browser reports it, the connection is 4g;
 *   - the device is not low-end: when reported, deviceMemory > 4 (GB) and hardwareConcurrency > 4.
 * A signal the browser does not report (Safari has no Network Information or deviceMemory) does not block the
 * start; only a signal that reports "weak" does. An explicit Play tap always works, whatever the signals say.
 */
export function shouldAutostartVideo(): boolean {
  if (typeof window === "undefined") return false
  const nav = navigator as NavigatorSignals
  if (window.matchMedia(MOBILE_QUERY).matches) return false
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false
  if (nav.deviceMemory !== undefined && nav.deviceMemory <= 4) return false
  if (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 4) return false
  const connection = nav.connection
  if (connection) {
    if (connection.saveData) return false
    if (connection.effectiveType !== undefined && connection.effectiveType !== "4g") return false
  }
  return true
}
