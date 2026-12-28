const FALLBACK = "/dashboard"
const BASE = "http://site.invalid"

/**
 * Where to go after login: a path on this site, or the dashboard. Parsed with URL, the way the
 * browser will read it, because string checks miss "/<tab>/evil.example" (browsers drop the tab).
 */
export function safeCallbackPath(raw: string | null): string {
  if (!raw?.startsWith("/")) return FALLBACK
  try {
    const url = new URL(raw, BASE)
    if (url.origin !== BASE || url.pathname.startsWith("//")) return FALLBACK
    return url.pathname + url.search + url.hash
  } catch {
    return FALLBACK
  }
}
