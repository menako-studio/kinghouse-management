import { contentTranslator } from "@/lib/i18n/content"
import type { SiteLocale } from "@/lib/i18n/site"
import { Reveal } from "./reveal"
import { SectionHeading } from "./home-ui"

const POINTS = [
  {
    title: "Pay the host rate",
    text: "Direct bookings leave out Airbnb's guest service fee of about 14%. The saving shows in your price breakdown before you commit.",
  },
  {
    title: "A person, day or night, once you are in",
    text: "Guests staying with us reach the concierge on WhatsApp at any hour. Check-in, Wi-Fi and house questions get a real answer.",
  },
  {
    title: "Answers before you decide",
    text: "Questions about dates, groups or events get a reply within one business hour, Monday to Friday, 08:00 to 18:00 WIB.",
  },
] as const

export function BookDirect({ locale }: { locale: SiteLocale }) {
  const tx = contentTranslator(locale)

  return (
    <section className="bg-brand-brass-tint py-24 lg:py-[7.5rem]">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-12">
        <Reveal>
          <SectionHeading className="mb-12 max-w-[14ch] text-brand-charcoal lg:mb-16">{tx("Book direct and skip the Airbnb fee.")}</SectionHeading>
        </Reveal>
        <div className="grid border-t border-brand-brass/35 md:grid-cols-3">
          {POINTS.map((point, i) => (
            <Reveal
              key={point.title}
              delay={i * 0.06}
              className="border-b border-brand-brass/25 py-[30px] last:border-b-0 md:border-b-0 md:border-l md:border-brand-brass/25 md:py-0 md:pb-0 md:pl-9 md:pr-9 md:pt-[34px] md:first:border-l-0 md:first:pl-0"
            >
              <h3 className="mb-3.5 font-serif text-[2rem] font-medium leading-[1.05] text-brand-charcoal lg:text-[2.125rem]">{tx(point.title)}</h3>
              <p className="max-w-[34ch] text-base text-brand-warm-stone">{tx(point.text)}</p>
            </Reveal>
          ))}
        </div>
        <p className="mt-12 text-sm text-brand-warm-stone">{tx("Prices shown in Rupiah. The 24/7 concierge is for guests who are staying with us.")}</p>
      </div>
    </section>
  )
}
