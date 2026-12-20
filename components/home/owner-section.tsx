import Image from "next/image"
import NextLink from "next/link"
import { ArrowRight } from "lucide-react"
import { contentTranslator } from "@/lib/i18n/content"
import { localizePath, type SiteLocale } from "@/lib/i18n/site"
import { Reveal } from "./reveal"
import { LinkArrow, SectionHeading } from "./home-ui"

const LEVELS = [
  {
    title: "Housekeeping on demand",
    text: "Turnovers, linen and restocking between guests, booked per visit.",
    fee: "On request",
  },
  {
    title: "Co-hosting",
    text: "Listing, pricing and guest messages handled. You keep the cleaning.",
    fee: "On request",
  },
  {
    title: "Full management",
    text: "Everything from the first photo to the last checkout, with monthly reporting.",
    fee: "15–18% villas · 23% apartments",
  },
] as const

const CASE_STUDY = "/blog/kisah-sukses-jagakarsa-occupancy-82-persen"

/**
 * Owner door, first block under the hero. Padding at the top makes room for the booking bar that
 * straddles the hero seam (half of the bar's height hangs into this section).
 */
export function OwnerSection({ locale }: { locale: SiteLocale }) {
  const tx = contentTranslator(locale)
  const to = (path: string) => localizePath(path, locale)

  return (
    <section id="owners" className="bg-brand-charcoal pt-[15rem] pb-24 text-white lg:pt-36 lg:pb-32">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 grid-cols-[minmax(0,1fr)] sm:px-12 lg:grid-cols-[5fr_7fr] lg:gap-[5.5rem]">
        <Reveal>
          <SectionHeading className="mb-7">{tx("Hand over as much of the work as you like.")}</SectionHeading>
          <p className="max-w-[62ch] text-white/80">
            {tx("One team on the ground in Jagakarsa, Tangerang, Cikarang and Ciwidey. Pick the level that fits, change it later.")}
          </p>

          <figure className="group relative mt-9 aspect-[5/4] overflow-hidden rounded-[18px] bg-brand-charcoal-dark lg:mt-12">
            <Image
              src="/properties/versatile-house/new/VersatileHouse_02_Living_Hall.jpg"
              alt={tx("Living hall at Versatile House, Jagakarsa")}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-charcoal-dark/90 to-transparent px-7 pb-6 pt-24 text-sm leading-snug">
              {tx("Case study: a family home in Jagakarsa went from 28% to 82% occupancy in 90 days.")}
              <span className="mt-2 block">
                <LinkArrow href={to(CASE_STUDY)}>{tx("Read the case study")}</LinkArrow>
              </span>
            </figcaption>
          </figure>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="border-t border-white/[0.18]">
            {LEVELS.map((level) => (
              <NextLink
                key={level.title}
                href={to("/owner-services#layanan")}
                className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 border-b border-white/[0.18] py-8 sm:grid-cols-[minmax(0,1fr)_auto_auto] lg:py-9"
              >
                <div className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-3">
                  <h3 className="mb-2 font-serif text-[2rem] font-medium leading-none sm:text-[2.375rem]">{tx(level.title)}</h3>
                  <p className="max-w-[44ch] text-base text-white/75">{tx(level.text)}</p>
                </div>
                <span className="col-start-1 row-start-2 justify-self-start whitespace-nowrap rounded-full border border-brand-gold-light/45 px-3.5 py-1.5 text-sm font-semibold text-brand-gold-light sm:col-start-2 sm:row-start-1">
                  {tx(level.fee)}
                </span>
                <span className="col-start-2 row-start-1 grid h-11 w-11 place-items-center rounded-full border border-white/30 text-brand-gold-light transition-colors duration-300 group-hover:bg-brand-gold-light group-hover:text-brand-charcoal sm:col-start-3">
                  <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
              </NextLink>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <NextLink
              href="#contact"
              className="inline-flex min-h-14 items-center gap-2.5 rounded-full bg-brand-gold-light px-7 text-[0.9375rem] font-semibold text-brand-charcoal transition-[background-color,transform] duration-300 hover:bg-[#E9D3A2] active:scale-[0.98]"
            >
              {tx("Talk to us about my property")}
              <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
            </NextLink>
            <span className="text-[0.9375rem] text-white/70">{tx("Reply within 1 business hour")}</span>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
