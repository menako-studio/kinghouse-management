import { cn } from "@/lib/utils"

/**
 * Kinghouse brandmark (same strokes as /brand/icon-*.svg) that draws itself in a loop.
 * Pure CSS and server-rendered, so it is on screen from the first paint, before any JS or image arrives.
 * Use it as a placeholder behind a slow image (the image simply paints over it) or as a route loading state.
 */
export function BrandLoader({
  tone = "light",
  fullscreen = false,
  className,
}: {
  /** "light" = bone mark for dark/photo backgrounds, "dark" = charcoal mark for light backgrounds. */
  tone?: "light" | "dark"
  fullscreen?: boolean
  className?: string
}) {
  const dark = tone === "dark"
  return (
    <div
      {...(fullscreen ? { role: "status", "aria-label": "Loading Kinghouse Management" } : { "aria-hidden": true })}
      className={cn(
        "flex flex-col items-center justify-center gap-5",
        fullscreen ? "min-h-[70svh] w-full" : "absolute inset-0",
        dark ? "text-brand-charcoal" : "text-brand-bone",
        className
      )}
    >
      <svg viewBox="0 0 100 120" className="kh-mark h-20 w-auto sm:h-24" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="square" aria-hidden="true">
        <path pathLength="1" d="M38 30V10H62V30H38ZM50 30V92M50 74H58M50 92H66" />
      </svg>
      <span className="kh-mark-word font-serif text-[0.7rem] font-medium uppercase tracking-[0.42em] sm:text-xs">Kinghouse Management</span>
    </div>
  )
}
