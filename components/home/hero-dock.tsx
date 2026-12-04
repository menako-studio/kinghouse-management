"use client"

import { useSyncExternalStore } from "react"
import Link from "@/components/ui/localized-link"
import { Play, Pause, ArrowUpRight, ChevronDown, Building2, Film } from "lucide-react"
import { useLocalization } from "@/lib/context/localization-context"
import { heroMedia, MOBILE_QUERY, type SceneMode } from "./hero-media-store"

/** Bottom dock of the hero: video controls, scene switcher and the featured villa link. */
export function HeroDock({ villaName, villaHref }: { villaName: string; villaHref: string }) {
  const { t, tc } = useLocalization()
  const { scene, variant, playing } = useSyncExternalStore(heroMedia.subscribe, heroMedia.getState, heroMedia.getServerState)

  const togglePlayPause = () => {
    if (playing) {
      heroMedia.set({ intent: "pause" })
      return
    }
    // An explicit Play tap always works, even where the autostart rule said no.
    heroMedia.set({
      intent: "play",
      ...(variant ? {} : { variant: window.matchMedia(MOBILE_QUERY).matches ? "mobile" : "desktop" }),
    })
  }

  const changeScene = (next: SceneMode) => {
    if (next === scene) return
    heroMedia.set({ scene: next, loaded: false })
  }

  const sceneButton = (mode: SceneMode, Icon: typeof Film, label: string) => (
    <button
      type="button"
      onClick={() => changeScene(mode)}
      aria-pressed={scene === mode}
      className={`flex min-h-11 items-center gap-1.5 px-3.5 rounded-full text-xs font-medium tracking-wide transition-all duration-300 ${
        scene === mode ? "bg-[#8F6F2E] text-white shadow-sm font-semibold" : "text-white/90 hover:text-white"
      }`}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      <span>{label}</span>
    </button>
  )

  return (
    <div className="border-t border-white/20 pt-4 sm:pt-6 mt-4 sm:mt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4 text-white pb-2 sm:pb-0">
      <div className="flex items-center flex-wrap gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={togglePlayPause}
          className="flex items-center justify-center h-11 w-11 rounded-full border border-white/25 bg-black/40 hover:bg-white/20 text-white backdrop-blur-md transition-all duration-200"
          aria-label={tc(playing ? "Pause background video" : "Play background video")}
          title={tc(playing ? "Pause video" : "Play video")}
        >
          {playing ? (
            <Pause className="h-4 w-4 text-white" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4 text-white fill-white ml-0.5" aria-hidden="true" />
          )}
        </button>

        <div className="inline-flex rounded-full border border-white/20 bg-black/50 p-0.5 backdrop-blur-md">
          {sceneButton("lifestyle", Film, t("lifestyle"))}
          {sceneButton("architecture", Building2, t("architecture"))}
        </div>
      </div>

      <div className="hidden lg:flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/70">
        <span>{t("scrollToDiscover")}</span>
        <ChevronDown className="h-3.5 w-3.5 text-[#DFC58E] animate-bounce" aria-hidden="true" />
      </div>

      {/* Featured villa (hidden on phones: the hero already carries both calls to action) */}
      <div className="hidden w-full items-center justify-between gap-4 sm:flex md:w-auto">
        <div className="flex flex-col text-left md:text-right">
          <Link
            href={villaHref}
            className="group flex items-center gap-1.5 font-serif text-sm text-white hover:text-[#DFC58E] transition-colors"
          >
            <span>{villaName}</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-70 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
          </Link>
          <span className="text-xs text-white/70 uppercase tracking-wider font-light">
            Jagakarsa, Jakarta Selatan &bull; {tc("12 Guests")} &bull; {tc("5BR Private Pool")}
          </span>
        </div>
      </div>
    </div>
  )
}
