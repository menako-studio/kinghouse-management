import Image from "next/image"
import NextLink from "next/link"
import { ArrowRight } from "lucide-react"
import { CURATED_VILLAS } from "@/lib/data"
import { contentTranslator } from "@/lib/i18n/content"
import { localizePath, type SiteLocale } from "@/lib/i18n/site"
import { Reveal } from "./reveal"
import { SectionHeading } from "./home-ui"
import { StayPrice } from "./stay-price"

const TILES = [
  {
    title: "Jakarta Selatan",
    areaSlug: "jagakarsa",
    place: "Jagakarsa",
    image: "/properties/versatile-house/VersatileHouse_Exterior_PoolAndGarden.webp",
    alt: "Lawn, pool and house at Versatile House, Jagakarsa",
    position: "82% 50%",
    className: "sm:col-span-2 lg:col-span-1 lg:row-span-2",
  },
  {
    title: "Tangerang",
    areaSlug: "tangerang",
    place: "Alam Sutera",
    image: "/properties/sky-house/SkyHouse_IKEA_KamarUtama_Wide.jpeg",
    alt: "Hotel-style bedroom at Sky House, Tangerang",
    position: "50% 50%",
    className: "",
  },
  {
    title: "Bandung & Ciwidey",
    areaSlug: "bandung",
    place: "",
    image: "/properties/nature-ciwidey/nature-01-exterior-dusk.webp",
    alt: "Villa Nature at dusk, Ciwidey",
    position: "50% 50%",
    className: "",
  },
  {
    title: "Cikarang",
    areaSlug: "cikarang",
    place: "Orange County",
    image: "/properties/skyline-luxury/SkylineLuxury_OrangeCounty_PemandanganView.jpeg",
    alt: "View from Skyline Luxury at Orange County, Cikarang",
    position: "50% 38%",
    className: "sm:col-span-2",
  },
] as const

type Stay = (typeof CURATED_VILLAS)[number]

/** "1 villa", "3 villas", "1 apartment", "1 room": counted from the listing data so it cannot drift. */
function countLabel(stays: Stay[], tx: (text: string) => string): string {
  const kinds = new Set(stays.map((s) => (s.propertyType === "private-room" ? "room" : s.propertyType === "entire-apartment" ? "apartment" : "villa")))
  const noun = kinds.size === 1 ? [...kinds][0] : "stay"
  const plural = stays.length === 1 ? noun : `${noun}s`
  return `${stays.length} ${tx(plural)}`
}

export function Destinations({ locale }: { locale: SiteLocale }) {
  const tx = contentTranslator(locale)
  const to = (path: string) => localizePath(path, locale)

  return (
    <section id="stays" className="bg-brand-bone pt-24 pb-10 lg:pt-32">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-12">
        <Reveal className="mb-10 flex flex-col gap-4 lg:mb-[3.25rem] lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <SectionHeading className="text-brand-charcoal">{tx("Where to stay")}</SectionHeading>
          <p className="max-w-[38ch] text-brand-warm-stone">{tx("Four areas, each run by the same team. Choose a place, then the dates.")}</p>
        </Reveal>

        <div className="grid auto-rows-[240px] gap-[18px] sm:grid-cols-2 sm:auto-rows-[260px] lg:grid-cols-[1.25fr_1fr_1fr] lg:auto-rows-[300px]">
          {TILES.map((tile) => {
            const stays = CURATED_VILLAS.filter((v) => v.areaSlug === tile.areaSlug && !v.priceOnRequest)
            if (stays.length === 0) return null
            const from = Math.min(...stays.map((s) => s.price.idr))
            return (
                <NextLink
                  key={tile.title}
                  href={to(`/locations/${tile.areaSlug}`)}
                  className={`group relative isolate flex items-end overflow-hidden rounded-[18px] text-white ${tile.className}`}
                >
                  <Image
                    src={tile.image}
                    alt={tx(tile.alt)}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 40vw"
                    style={{ objectPosition: tile.position }}
                    className="-z-20 object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                  <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-charcoal-dark/80 to-transparent to-55%" />
                  <span className="flex w-full items-end justify-between gap-4 px-7 py-6">
                    <span>
                      <span className="mb-1 block font-serif text-[2rem] font-medium leading-tight sm:text-4xl">{tx(tile.title)}</span>
                      <span className="block text-sm text-white/90">
                        {[tile.place && tx(tile.place), countLabel(stays, tx)].filter(Boolean).join(" · ")} · {tx("from")} <StayPrice idr={from} />
                      </span>
                    </span>
                    <span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-white/[0.16] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                      <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                  </span>
                </NextLink>
            )
          })}
        </div>
      </div>
    </section>
  )
}
