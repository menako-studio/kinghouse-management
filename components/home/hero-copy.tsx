"use client"

import Link from "@/components/ui/localized-link"
import { Compass, Building2 } from "lucide-react"
import { useLocalization } from "@/lib/context/localization-context"

/** Language-dependent hero text: badge, headline, subhead and the two calls to action. */
export function HeroCopy() {
  const { t, tc } = useLocalization()

  return (
    <>
      <div>
        <a
          href="https://www.airbnb.com/users/profile/1470743715397835749"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-brand-gold-light/50 bg-black/45 px-4 text-sm font-semibold text-brand-gold-light backdrop-blur-md transition-colors hover:bg-black/70"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
          {tc("Official Airbnb Superhost")}
          <span className="whitespace-nowrap font-normal text-white/85">
            ★ 4.5<span className="hidden sm:inline"> · {tc("10 Reviews")}</span>
          </span>
        </a>
      </div>

      <div className="my-auto max-w-4xl space-y-4 pt-4 sm:space-y-7 sm:pt-6">
        <h1 className="font-serif text-[2.15rem] font-normal leading-[1.08] tracking-tight text-white drop-shadow-md sm:text-6xl md:text-7xl lg:text-[5.25rem]">
          {t("curatedVillasTitle")} <br />
          <span className="italic font-light text-[#EFEBE4]">{t("managedToPerfection")}</span>
        </h1>

        <p className="max-w-xl text-base leading-relaxed text-white/90 drop-shadow sm:text-xl">{t("heroDescription")}</p>

        <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center sm:gap-4 sm:pt-2">
          <Link
            href="/villas"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-8 text-base font-semibold text-[#19191B] shadow-[0_10px_30px_rgba(0,0,0,0.4)] transition-colors hover:bg-canvas sm:min-h-14"
          >
            <Compass className="h-5 w-5 text-bronze" aria-hidden="true" />
            {t("exploreVillasB2C")}
          </Link>
          <Link
            href="/owner-services"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/40 bg-black/35 px-8 text-base font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/15 sm:min-h-14"
          >
            <Building2 className="h-5 w-5 text-brand-gold-light" aria-hidden="true" />
            {t("partnerWithUsB2B")}
          </Link>
        </div>
      </div>
    </>
  )
}
