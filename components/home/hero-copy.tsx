"use client"

import Link from "@/components/ui/localized-link"
import { ArrowRight } from "lucide-react"
import { useLocalization } from "@/lib/context/localization-context"
import { AIRBNB_PROFILE } from "@/lib/home/airbnb-profile"

/** Language-dependent hero text: Superhost badge, owner-first headline, subhead and the two calls to action. */
export function HeroCopy() {
  const { tc } = useLocalization()

  return (
    <>
      <div>
        <a
          href={AIRBNB_PROFILE.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-white/40 bg-brand-charcoal-dark/40 px-4 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-brand-charcoal-dark/70"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
          <span>
            {tc("Airbnb Superhost")} · ★ {AIRBNB_PROFILE.rating}
            <span className="hidden sm:inline"> · {tc("{count} reviews", { count: AIRBNB_PROFILE.reviewCount })}</span>
          </span>
        </a>
      </div>

      <div className="my-auto max-w-4xl pt-4 sm:pt-6">
        <h1 className="max-w-[11ch] font-serif text-[3.4rem] font-medium leading-[1.02] tracking-tight text-white [text-shadow:0_2px_40px_rgba(0,0,0,0.25)] sm:text-7xl lg:text-[6.5rem]">
          {tc("Your villa,")} <em className="block font-normal">{tc("run like a hotel.")}</em>
        </h1>

        <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-white/90 sm:mt-7 sm:text-xl">
          {tc("We list, host and clean your property on Airbnb across Jakarta and Bandung. You get the bookings, not the work.")}
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:items-center sm:gap-3.5">
          <Link
            href="/owner-services"
            className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full bg-brand-bone px-7 text-[0.9375rem] font-semibold text-brand-charcoal transition-[background-color,transform] duration-300 hover:bg-white active:scale-[0.98]"
          >
            {tc("Manage my property")}
            <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
          </Link>
          <Link
            href="/villas"
            className="inline-flex min-h-14 items-center justify-center rounded-full border border-white/55 px-7 text-[0.9375rem] font-semibold text-white transition-[background-color,border-color,transform] duration-300 hover:border-white hover:bg-white/10 active:scale-[0.98]"
          >
            {tc("Find a stay")}
          </Link>
        </div>
      </div>
    </>
  )
}
