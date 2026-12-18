import { Check } from "lucide-react"
import { contentTranslator } from "@/lib/i18n/content"
import type { SiteLocale } from "@/lib/i18n/site"
import { SectionHeading } from "@/components/home/home-ui"
import { Reveal } from "@/components/home/reveal"

const ONBOARDING_STEPS = [
  {
    duration: "Day 1–3",
    title: "Audit and valuation",
    description: "We inspect the property, compare it with nearby listings and show you a projected income model.",
    deliverables: ["Property condition report", "Pricing and income projection", "Suggestions to lift the interior"],
  },
  {
    duration: "Day 4–10",
    title: "Photos and team setup",
    description: "Our crew shoots the listing while the house team is trained on Kinghouse standards.",
    deliverables: ["Editorial photography and video", "Operating procedures set up", "Smart lock and Wi-Fi installed"],
  },
  {
    duration: "Day 11–14",
    title: "Launch on Airbnb",
    description: "Your listing goes live with dynamic pricing switched on and guest care covering every message.",
    deliverables: ["Listing live on Airbnb", "24/7 guest communication", "Owner reports from the first month"],
  },
]

export function OnboardingTimeline({ locale }: { locale: SiteLocale }) {
  const tc = contentTranslator(locale)
  return (
    <section id="onboarding" className="bg-brand-bone-warm py-24 lg:py-[7.5rem]">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-12">
        <SectionHeading className="mb-14 max-w-[18ch]">{tc("Live on Airbnb in about two weeks.")}</SectionHeading>
        <ol className="grid border-t border-brand-brass/30 lg:grid-cols-3">
          {ONBOARDING_STEPS.map((step, i) => (
            <li
              key={step.title}
              className="border-b border-brand-brass/25 py-[1.875rem] last:border-b-0 lg:border-b-0 lg:py-0 lg:pb-0 lg:pl-9 lg:pr-9 lg:pt-[2.125rem] lg:first:pl-0 lg:[&:not(:first-child)]:border-l lg:[&:not(:first-child)]:border-brand-brass/25 lg:last:pr-0"
            >
              <Reveal delay={i * 0.1}>
                <p className="mb-3.5 text-sm font-semibold text-brand-brass">{tc(step.duration)}</p>
                <h3 className="mb-3.5 font-serif text-[2rem] font-medium leading-none">{tc(step.title)}</h3>
                <p className="mb-[1.125rem] text-base text-brand-warm-stone">{tc(step.description)}</p>
                <ul className="grid gap-2 text-[0.9375rem]">
                  {step.deliverables.map((d) => (
                    <li key={d} className="flex gap-2.5">
                      <Check className="mt-[5px] h-4 w-4 shrink-0 text-brand-brass" aria-hidden="true" />
                      <span>{tc(d)}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
