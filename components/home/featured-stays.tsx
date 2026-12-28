import Image from "next/image"
import NextLink from "next/link"
import { ArrowRight } from "lucide-react"
import { CURATED_VILLAS } from "@/lib/data"
import { contentTranslator } from "@/lib/i18n/content"
import { localizePath, type SiteLocale } from "@/lib/i18n/site"
import { Reveal } from "./reveal"
import { LinkArrow, SectionHeading } from "./home-ui"
import { StayPrice } from "./stay-price"

// One flagship per region, each with the photo that sells it best: the pool for the Jagakarsa estate and the
// Santorini villa, the pool at dusk for Villa Putih. Tags are editorial, so they live here, not in the listing data.
const FEATURED = [
  {
    id: "villa-1",
    name: "Versatile House",
    image: "/properties/versatile-house/new/VersatileHouse_01_Pool_Hero.webp",
    position: "50% 60%",
    alt: "Private pool and tropical garden at Versatile House",
    location: "Jagakarsa, Jakarta Selatan",
    tags: ["Private pool", "2–6 bedrooms", "Up to 12 guests", "Event-ready"],
    perNight: "/ night",
  },
  {
    id: "villa-5",
    name: "Santorini Private Pool",
    image: "/properties/santorini-private-pool/santorini-01-pool-hero.webp",
    position: "50% 50%",
    alt: "Mosaic pool at Santorini Private Pool, Bandung",
    location: "Bandung, Jawa Barat",
    tags: ["Mosaic pool", "3 bedrooms", "Up to 7 guests", "Breakfast included"],
    perNight: "/ night, all in",
  },
  {
    id: "villa-7",
    name: "Villa Putih Ciwidey",
    image: "/properties/putih-ciwidey/putih-01-pool-dusk.webp",
    position: "50% 50%",
    alt: "Villa Putih pool at dusk, Ciwidey",
    location: "Ciwidey, Bandung",
    tags: ["Pool-front", "Billiards", "2 bedrooms", "Up to 12 guests"],
    perNight: "/ night",
  },
] as const

export function FeaturedStays({ locale }: { locale: SiteLocale }) {
  const tx = contentTranslator(locale)
  const to = (path: string) => localizePath(path, locale)

  return (
    <section className="bg-brand-bone pt-14 pb-24 lg:pb-32">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-12">
        <Reveal className="mb-10 flex items-end justify-between gap-6 lg:mb-[3.25rem]">
          <SectionHeading className="text-brand-charcoal">{tx("Featured stays")}</SectionHeading>
          <LinkArrow href={to("/villas")} className="text-brand-charcoal">
            {tx("All stays")}
          </LinkArrow>
        </Reveal>

        <div className="grid gap-x-7 gap-y-14 md:grid-cols-3">
          {FEATURED.map((item, i) => {
            const villa = CURATED_VILLAS.find((v) => v.id === item.id)
            if (!villa) return null
            const href = to(`/locations/${villa.areaSlug}/villas/${villa.slug}`)
            return (
              <Reveal key={item.id} delay={i * 0.06} className="flex">
                <article className="group flex w-full flex-col gap-[18px]">
                  <NextLink href={href} className="relative block aspect-[4/3] overflow-hidden rounded-2xl bg-brand-bone-warm">
                    <Image
                      src={item.image}
                      alt={tx(item.alt)}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      style={{ objectPosition: item.position }}
                      className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                    />
                  </NextLink>
                  <div>
                    <h3 className="font-serif text-[1.875rem] font-medium leading-[1.1] text-brand-charcoal">
                      <NextLink href={href}>{item.name}</NextLink>
                    </h3>
                    <p className="mt-1 text-[0.9375rem] text-brand-warm-stone">
                      {tx(item.location)}
                      {villa.rating > 0 && (
                        <>
                          {" · "}★ {villa.rating} ({tx("{count} Airbnb ratings", { count: villa.reviewsCount })})
                        </>
                      )}
                    </p>
                  </div>
                  <ul className="flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <li key={tag} className="rounded-full border border-hairline bg-white px-3 py-1 text-sm text-brand-warm-stone">
                        {tx(tag)}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-t border-hairline pt-4 text-[0.9375rem] text-brand-warm-stone">
                    <span>
                      <b className="text-[1.375rem] font-semibold text-brand-charcoal">
                        <StayPrice idr={villa.price.idr} />
                      </b>{" "}
                      {tx(item.perNight)}
                    </span>
                    <NextLink
                      href={href}
                      className="inline-flex min-h-11 items-center gap-2 border-b border-brand-charcoal pb-[3px] font-semibold text-brand-charcoal"
                    >
                      {tx("Book direct")}
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                    </NextLink>
                  </div>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
