import Image from "next/image"
import { CURATED_VILLAS } from "@/lib/data"
import { contentTranslator } from "@/lib/i18n/content"
import type { SiteLocale } from "@/lib/i18n/site"
import { HeroVideo } from "./hero-video"
import { HeroCopy } from "./hero-copy"
import { HeroDock } from "./hero-dock"
import { BrandLoader } from "@/components/ui/brand-loader"

// The featured villa behind the hero image: its name and URL come from the listing data so they cannot drift.
// Rendered on the server, so the full villa dataset never ships to the browser for this.
const FEATURED_VILLA = CURATED_VILLAS.find((v) => v.slug === "versatile-house-jagakarsa") ?? CURATED_VILLAS[0]
const FEATURED_VILLA_HREF = `/locations/${FEATURED_VILLA.areaSlug}/villas/${FEATURED_VILLA.slug}`

const POSTER_IMAGE = "/properties/versatile-house/new/VersatileHouse_01_Pool_Hero.webp"

// One overlay instead of stacked ones: a flat dim (replaces the CSS brightness filters, which forced extra
// compositing on the image and the video), a side shade behind the left-aligned headline, a top shade for the
// navbar and a bottom shade for the dock.
const OVERLAY =
  "linear-gradient(90deg, rgba(25,23,20,0.82) 0%, rgba(25,23,20,0.55) 42%, rgba(25,23,20,0.1) 78%), linear-gradient(180deg, rgba(25,23,20,0.55), transparent 22%), linear-gradient(0deg, rgba(25,23,20,0.7), transparent 38%), rgba(25,23,20,0.14)"

/**
 * Home hero. Static server component (poster image = LCP, overlay, layout); only the language-dependent text,
 * the background video and the control dock are small client islands.
 */
export function HeroSlider({ locale = "en" }: { locale?: SiteLocale }) {
  const tx = contentTranslator(locale)
  return (
    <section className="relative w-full overflow-hidden bg-black select-none">
      {/* 1. Optimized hero image (LCP element), server-rendered. The video fades in over it and never replaces it. */}
      <div className="absolute inset-0 z-0">
        {/* Shown from the first paint on slow networks; the poster paints over it as soon as it arrives. */}
        <BrandLoader className="justify-start pt-[15svh] max-md:[&>span]:hidden md:items-end md:justify-center md:pt-0 md:pr-[9%]" />
        <Image
          src={POSTER_IMAGE}
          alt={tx("Versatile House Jagakarsa — private pool villa managed by Kinghouse Management")}
          fill
          preload
          fetchPriority="high"
          sizes="100vw"
          className="object-cover [animation:none] [background:none]"
        />
      </div>

      {/* 2. Background video (client island, deferred; see shouldAutostartVideo) */}
      <HeroVideo />

      {/* 3. Single legibility overlay */}
      <div className="pointer-events-none absolute inset-0 z-10" style={{ background: OVERLAY }} />

      {/* 4. Content. svh keeps the hero inside the visible viewport on phones (the URL bar no longer pushes it
          off-screen); the content sets the height, so a tall headline grows the hero instead of being clipped. */}
      <div className="relative z-20 mx-auto flex min-h-[max(34rem,100svh)] max-w-7xl flex-col justify-between px-5 pt-20 pb-[15rem] sm:min-h-[84svh] sm:px-10 sm:pt-28 md:min-h-[100svh] lg:px-12 lg:pt-32 lg:pb-28">
        <HeroCopy />
        <HeroDock villaName={FEATURED_VILLA.name} villaHref={FEATURED_VILLA_HREF} />
      </div>
    </section>
  )
}
