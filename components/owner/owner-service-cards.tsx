"use client"

import Link from "@/components/ui/localized-link"
import { ArrowRight, Check } from "lucide-react"
import { type OwnerServiceId } from "@/lib/funnel/config"
import { useLocalization } from "@/lib/context/localization-context"
import { MANAGEMENT_FEES } from "@/lib/constants"
import { SectionHeading } from "@/components/home/home-ui"
import { Reveal } from "@/components/home/reveal"
import { cn } from "@/lib/utils"
import { useOwnerService } from "./owner-service-context"

interface Level {
  id: OwnerServiceId
  name: string
  what: string
  features: string[]
  featured?: boolean
}

// The same names as the choices in the form this button scrolls to.
const SERVICE_LABEL = { "hk-on-demand": "f.svc.hk.name", "co-hosting": "f.svc.co.name", "full-management": "f.svc.full.name" } as const

const LEVELS: Level[] = [
  {
    id: "hk-on-demand",
    name: "Housekeeping on demand",
    what: "Hotel-standard turnovers when you need them. Book per visit, no contract.",
    features: [
      "Cleaning and fresh linen between guests",
      "Restocking of toiletries and supplies",
      "Photo report after every turnover",
    ],
  },
  {
    id: "co-hosting",
    name: "Co-hosting",
    what: "We run the listing and the guests. You keep control of cleaning and the property.",
    features: [
      "Photography, listing copy and Airbnb SEO",
      "Dynamic pricing and 24/7 guest messages",
      "Monthly revenue and occupancy report",
    ],
  },
  {
    id: "full-management",
    name: "Full management",
    what: "Everything, from the first photo to the last checkout. You receive the income.",
    features: ["Everything in co-hosting", "Housekeeping, linen and maintenance", "Check-in coordination and concierge"],
    featured: true,
  },
]

/** Services with their own landing page. */
const SERVICE_PAGES: Partial<Record<OwnerServiceId, string>> = {
  "hk-on-demand": "/airbnb-cleaning-jakarta",
}

/** Funnel A step 2: the three owner levels, each pre-selecting the form below. */
export function OwnerServiceCards() {
  const { t, tc } = useLocalization()
  const { setService } = useOwnerService()

  const choose = (id: OwnerServiceId) => {
    setService(id)
    document.getElementById("owner-form")?.scrollIntoView({ block: "start" })
  }

  const feeLabel = (id: OwnerServiceId) =>
    id === "full-management"
      ? tc("{min}–{max}% villas · {apt}% apartments", {
          min: MANAGEMENT_FEES.villaMinPercent,
          max: MANAGEMENT_FEES.villaMaxPercent,
          apt: MANAGEMENT_FEES.apartmentPercent,
        })
      : tc("On request")

  return (
    <section id="layanan" className="scroll-mt-24 bg-brand-bone py-24 lg:py-[7.5rem]">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-12">
        <Reveal className="mb-14 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <SectionHeading>{tc("Choose how much you hand over.")}</SectionHeading>
          <p className="max-w-[40ch] text-brand-warm-stone">
            {tc("Three levels, one team on the ground. Change level later without a new contract.")}
          </p>
        </Reveal>

        <div>
          {LEVELS.map((lv) => (
            <Reveal
              key={lv.id}
              className={cn(
                "relative grid items-center gap-5 border-t border-border-subtle py-11 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_232px] lg:gap-12",
                "last:border-b",
                lv.featured && "-mx-5 my-[18px] rounded-[22px] border-t-transparent bg-brand-brass-tint px-5 sm:-mx-12 sm:px-12 lg:mx-[-3rem]"
              )}
            >
              {lv.featured && (
                <span className="absolute -top-[13px] left-5 rounded-full bg-brand-charcoal px-3.5 py-1 text-[0.8125rem] font-semibold text-brand-gold-light sm:left-12">
                  {tc("Most chosen")}
                </span>
              )}
              <div>
                <h3 className="mb-3 font-serif text-[2.125rem] font-medium leading-none tracking-tight lg:text-[clamp(2.125rem,3.2vw,2.875rem)]">
                  {tc(lv.name)}
                </h3>
                <p className="max-w-[42ch] text-brand-warm-stone">{tc(lv.what)}</p>
                {SERVICE_PAGES[lv.id] && (
                  <Link
                    href={SERVICE_PAGES[lv.id]!}
                    className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-brass hover:underline"
                  >
                    {t("f.svc.learnMore")}
                    <span className="sr-only"> {tc(lv.name)}</span> <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
              <ul className="grid gap-2.5 text-base">
                {lv.features.map((f) => (
                  <li key={f} className="flex items-start gap-3">
                    <Check className="mt-1 h-[18px] w-[18px] shrink-0 text-brand-brass" aria-hidden="true" />
                    <span>{tc(f)}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-col items-stretch gap-3.5">
                <span
                  className={cn(
                    "self-start rounded-full px-3 py-[7px] text-[0.8125rem] font-semibold leading-snug",
                    lv.featured ? "bg-brand-charcoal text-brand-gold-light" : "bg-brand-brass-tint text-brand-brass"
                  )}
                >
                  {feeLabel(lv.id)}
                </span>
                <button
                  type="button"
                  onClick={() => choose(lv.id)}
                  className={cn(
                    "group/b inline-flex min-h-[3.25rem] w-full cursor-pointer items-center justify-between rounded-full border px-[22px] text-[0.9375rem] font-semibold transition-[background-color,color,border-color,transform] active:scale-[.98]",
                    lv.featured
                      ? "border-brand-charcoal bg-brand-charcoal text-white hover:border-brand-brass hover:bg-brand-brass"
                      : "border-brand-charcoal text-brand-charcoal hover:bg-brand-charcoal hover:text-white"
                  )}
                >
                  {tc("Choose {service}", { service: t(SERVICE_LABEL[lv.id]) })}
                  <ArrowRight
                    className="h-[18px] w-[18px] transition-transform duration-300 group-hover/b:translate-x-[3px]"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
