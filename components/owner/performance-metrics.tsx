"use client"

import Image from "next/image"
import { CASE_STUDIES } from "@/lib/marketing-data"
import { summarizePayouts } from "@/lib/earnings/case-study"
import { useLocalization } from "@/lib/context/localization-context"
import { SectionHeading } from "@/components/home/home-ui"
import { Reveal } from "@/components/home/reveal"

/**
 * Owner proof section. Every money figure is computed from the Airbnb earnings
 * export (lib/earnings/airbnb-monthly.ts), so the page can never claim more than
 * Airbnb actually paid out.
 */
export function PerformanceMetrics() {
  const { formatPrice, tc, language } = useLocalization()
  const locale = language === "ID" ? "id-ID" : "en-US"
  const monthLabel = (ym: string, withYear = true) =>
    new Date(`${ym}-01T00:00:00Z`).toLocaleDateString(locale, {
      month: "short",
      year: withYear ? "numeric" : undefined,
      timeZone: "UTC",
    })
  const dateLabel = (d: string) =>
    new Date(`${d}T00:00:00Z`).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })

  const studies = CASE_STUDIES.map((cs) => ({ cs, payouts: summarizePayouts(cs.propertySlug) })).filter(
    (x): x is { cs: (typeof CASE_STUDIES)[number]; payouts: NonNullable<ReturnType<typeof summarizePayouts>> } =>
      x.payouts !== null
  )
  const exportedAt = studies[0]?.payouts.exportedAt

  return (
    <section id="case-studies" className="bg-brand-bone py-24 lg:py-[7.5rem]">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-12">
        <Reveal>
          <SectionHeading className="mb-[1.125rem]">{tc("Real numbers from properties we manage")}</SectionHeading>
          <p className="mb-14 text-brand-warm-stone">{tc("Payouts exactly as reported by Airbnb, after Airbnb's host fee.")}</p>
        </Reveal>

        <div className="grid items-stretch gap-7 lg:grid-cols-2">
          {studies.map(({ cs, payouts }, i) => {
            const first = payouts.months[0]
            const last = payouts.months[payouts.months.length - 1]
            return (
              <Reveal key={cs.id} delay={i * 0.1} className="flex">
                <article className="group/case flex w-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_20px_50px_-32px_rgba(35,31,26,0.35),0_1px_6px_rgba(35,31,26,0.04)]">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={cs.image}
                      alt={cs.propertyName}
                      fill
                      sizes="(max-width: 1024px) 100vw, 600px"
                      className="object-cover transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover/case:scale-[1.03]"
                    />
                    <span className="absolute left-[18px] top-[18px] rounded-full bg-brand-charcoal-dark/65 px-3.5 py-1 text-sm text-white">
                      {tc(cs.location)}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:px-8 sm:pb-8 sm:pt-[1.875rem]">
                    <h3 className="mb-2.5 font-serif text-[1.875rem] font-medium leading-[1.1]">{shortName(cs.propertyName)}</h3>
                    <p className="mb-6 text-base text-brand-warm-stone sm:min-h-[3.2em]">{tc(cs.summary)}</p>
                    <div className="mb-6">
                      <span className="mb-2 block text-sm text-brand-warm-stone">
                        {tc("Avg. monthly payout")} · {monthLabel(first, false)}–{monthLabel(last)}
                      </span>
                      <span className="whitespace-nowrap font-serif text-[2.5rem] font-medium leading-none sm:text-[clamp(2.5rem,3.8vw,3.5rem)]">
                        {formatPrice(payouts.averageIdr)}
                      </span>
                    </div>
                    <dl className="mt-auto grid gap-5 border-t border-border-subtle pt-[18px] text-[0.9375rem] text-brand-warm-stone sm:grid-cols-2">
                      <div>
                        <dt>
                          {tc("Best month")}, {monthLabel(payouts.best.month)}
                        </dt>
                        <dd className="whitespace-nowrap text-[1.1875rem] font-semibold text-brand-charcoal">{formatPrice(payouts.best.idr)}</dd>
                      </div>
                      <div>
                        <dt>{tc("Guest rating")}</dt>
                        <dd className="text-[1.1875rem] font-semibold text-brand-charcoal">
                          ★ {cs.rating.toFixed(2)} · {cs.reviewsCount} {tc("reviews")}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </article>
              </Reveal>
            )
          })}
        </div>

        {exportedAt && (
          <p className="mt-7 text-sm text-brand-warm-stone">
            {tc("Source: Airbnb host earnings export, {date}. Past results do not guarantee future income.", {
              date: dateLabel(exportedAt),
            })}
          </p>
        )}
      </div>
    </section>
  )
}

/** "Versatile House With Beautiful Garden Beyond" -> "Versatile House"; the long form is the Airbnb listing title. */
const shortName = (name: string) => name.split(/ [•—–-] | With /)[0]
