"use client"

import { Check, Minus } from "lucide-react"
import { MANAGEMENT_TIERS } from "@/lib/marketing-data"
import { MANAGEMENT_FEES } from "@/lib/constants"
import { useLocalization } from "@/lib/context/localization-context"
import { SectionHeading } from "@/components/home/home-ui"
import { Reveal } from "@/components/home/reveal"
import { cn } from "@/lib/utils"

const { apartmentPercent, villaMinPercent, villaMaxPercent, villaMinBedrooms } = MANAGEMENT_FEES
const [coHosting, full] = MANAGEMENT_TIERS

/** Fees and what each level includes, as one comparison table (rows come from MANAGEMENT_TIERS). */
export function TieredPricingTable() {
  const { tc } = useLocalization()

  return (
    <section id="pricing" className="scroll-mt-20 bg-brand-bone-warm py-24 lg:py-[7.5rem]">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-12">
        <Reveal>
          <SectionHeading className="mx-auto mb-[1.125rem] text-center">{tc("No fixed costs. We earn when you earn.")}</SectionHeading>
          <p className="mx-auto mb-14 max-w-[52ch] text-center text-brand-warm-stone">
            {tc("Our fee is a share of rental revenue, with no fixed monthly cost.")}
          </p>

          <div className="overflow-x-auto" role="region" aria-label={tc("What each level includes")} tabIndex={0}>
            <table className="w-full border-collapse text-base sm:text-[1.0625rem]">
              <caption className="sr-only">{tc("What each level includes")}</caption>
              <thead>
                <tr>
                  <th scope="col" className="w-[38%] p-0 sm:w-[46%]">
                    <span className="sr-only">{tc("Feature")}</span>
                  </th>
                  <th scope="col" className="px-1.5 pb-5 align-bottom font-serif text-lg min-[380px]:text-xl font-medium leading-[1.05] sm:px-5 sm:pb-7 sm:text-[2.125rem]">
                    {coHosting.name}
                    <small className="mt-2.5 block font-sans text-sm font-semibold text-brand-brass">{tc("On request")}</small>
                  </th>
                  <th
                    scope="col"
                    className="rounded-t-[22px] bg-brand-brass-tint px-1.5 pb-5 pt-5 align-bottom font-serif text-lg min-[380px]:text-xl font-medium leading-[1.05] sm:px-5 sm:pb-7 sm:pt-7 sm:text-[2.125rem]"
                  >
                    {full.name}
                    <small className="mt-2.5 block font-sans text-sm font-semibold text-brand-brass">
                      {tc("{min}–{max}% villas · {apt}% apartments", { min: villaMinPercent, max: villaMaxPercent, apt: apartmentPercent })}
                    </small>
                  </th>
                </tr>
              </thead>
              <tbody>
                {full.features.map((feature, i) => {
                  const last = i === full.features.length - 1
                  return (
                    <tr key={feature.title}>
                      <th scope="row" className="border-b border-border-subtle px-1 py-4 text-left align-top font-normal sm:px-5">
                        {tc(feature.title)}
                      </th>
                      <td className="border-b border-border-subtle px-2 py-4 text-center align-top">
                        <Mark yes={coHosting.features[i]?.included ?? false} label={tc("Included")} no={tc("Not included")} />
                      </td>
                      <td className={cn("border-b border-border-subtle bg-brand-brass-tint px-2 py-4 text-center align-top", last && "rounded-b-[22px] border-b-0")}>
                        <Mark yes={feature.included} label={tc("Included")} no={tc("Not included")} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-7 text-[0.9375rem] text-brand-warm-stone">
            {tc("Villas and homes with {beds}+ bedrooms: {min}–{max}%, agreed per property. Apartments: {apt}%. Housekeeping on demand is quoted per visit.", {
              beds: villaMinBedrooms,
              min: villaMinPercent,
              max: villaMaxPercent,
              apt: apartmentPercent,
            })}
          </p>
        </Reveal>
      </div>
    </section>
  )
}

function Mark({ yes, label, no }: { yes: boolean; label: string; no: string }) {
  return yes ? (
    <Check className="mx-auto h-5 w-5 text-brand-brass" strokeWidth={2.2} aria-label={label} role="img" />
  ) : (
    <Minus className="mx-auto h-5 w-5 text-[#8b8271]" strokeWidth={2.2} aria-label={no} role="img" />
  )
}
