import Image from "next/image"
import NextLink from "next/link"
import { ArrowRight } from "lucide-react"
import { contentTranslator } from "@/lib/i18n/content"
import { localizePath, type SiteLocale } from "@/lib/i18n/site"
import { Reveal } from "./reveal"
import { SectionHeading } from "./home-ui"

const CHIPS = ["Up to 50 guests seated", "Akad & garden weddings", "Brand and photo shoots"] as const

export function EventsSplit({ locale }: { locale: SiteLocale }) {
  const tx = contentTranslator(locale)

  return (
    <section id="events" className="grid bg-brand-bone lg:min-h-[640px] lg:grid-cols-[1.1fr_1fr]">
      <div className="group relative min-h-[380px] overflow-hidden">
        <Image
          src="/properties/versatile-house/events/wedding-ceremony-lawn-pool.jpg"
          alt={tx("Garden wedding ceremony beside the pool at Versatile House")}
          fill
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
        />
      </div>
      <Reveal className="flex flex-col justify-center gap-6 px-6 py-14 sm:px-12 lg:py-24 lg:pl-20 lg:pr-[4.5rem]">
        <SectionHeading className="text-brand-charcoal lg:text-[clamp(2.5rem,4cqw,3.75rem)]">{tx("Weddings, gatherings and shoots on a private lawn.")}</SectionHeading>
        <p className="max-w-[56ch] text-brand-warm-stone">
          {tx("Book the whole of Versatile House: a 500 m² garden, ceremony pool and chandelier dining hall in Jagakarsa. No vendor corkage fee.")}
        </p>
        <ul className="flex flex-wrap gap-2.5">
          {CHIPS.map((chip) => (
            <li key={chip} className="rounded-full border border-brand-sandstone px-3.5 py-1.5 text-sm text-brand-charcoal">
              {tx(chip)}
            </li>
          ))}
        </ul>
        <div>
          <NextLink
            href={localizePath("/events", locale)}
            className="inline-flex min-h-14 items-center gap-2.5 rounded-full bg-brand-charcoal px-7 text-[0.9375rem] font-semibold text-white transition-[background-color,transform] duration-300 hover:bg-brand-brass active:scale-[0.98]"
          >
            {tx("Plan an event")}
            <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
          </NextLink>
        </div>
      </Reveal>
    </section>
  )
}
