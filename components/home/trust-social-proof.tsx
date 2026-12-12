"use client"

import Image from "next/image"
import { ArrowUpRight, Sparkles } from "lucide-react"
import { TRUST_PARTNERS } from "@/lib/marketing-data"
import { useLocalization } from "@/lib/context/localization-context"

export function TrustSocialProof() {
  const { t, tc } = useLocalization()

  return (
    <section className="bg-[#FAFAFA] border-y border-[#EBEBEB] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-12 space-y-16">
        {/* Partner Badges & Trust Banner */}
        <div className="flex flex-col items-center text-center space-y-6">
          <span className="text-xs uppercase tracking-[0.25em] font-semibold text-[#717171]">
            {t("globalDistributionHeader")}
          </span>

          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-14 pt-2">
            {TRUST_PARTNERS.filter((partner) => partner.live).map((partner) => (
              <div
                key={partner.name}
                className="flex items-center space-x-2 text-[#222222] font-medium text-sm tracking-tight"
              >
                <div className="h-2 w-2 rounded-full bg-[#A69C8E]" aria-hidden="true" />
                <span className="font-serif text-lg font-normal tracking-normal">{partner.name}</span>
                <span className="text-xs text-[#5C5347] uppercase px-2 py-0.5 rounded-full border border-[#EBEBEB] bg-white">
                  {t(partner.badgeKey)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Official Airbnb Superhost Live Verification Spotlight */}
        <div className="mx-auto max-w-4xl rounded-3xl bg-gradient-to-br from-[#222225] via-[#2A292E] to-[#1E1C1A] text-white p-6 sm:p-8 lg:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.12)] border border-[#3E3A35] relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 h-64 w-64 rounded-full bg-[#DFC58E]/5 blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="space-y-4 max-w-xl">
              <div className="inline-flex items-center space-x-2 rounded-full bg-[#DFC58E]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#DFC58E] border border-[#DFC58E]/30">
                <Sparkles className="h-3 w-3" />
                <span>{t("superhostBadge")}</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-white font-normal leading-tight">
                {t("superhostTitle")}
              </h3>
              <p className="text-xs sm:text-sm text-white/75 font-light leading-relaxed">
                {t("superhostDescription")}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-white/70">
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-medium text-white">{t("superhostActiveHost")}</span>
                </div>
              </div>
            </div>

            {/* Airbnb Superhost Profile Card */}
            <a
              href="https://www.airbnb.com/users/profile/1470743715397835749?previous_page_name=PdpHomeMarketplace"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block w-full md:w-[320px] lg:w-[340px] shrink-0 overflow-hidden rounded-2xl bg-white shadow-2xl transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_20px_40px_rgba(0,0,0,0.35)] border border-white/20 cursor-pointer"
              title={tc("Airbnb Superhost — Kinghouse Management")}
            >
              <div className="p-3 bg-white flex items-center justify-center">
                <Image
                  src="/brand/airbnb-superhost-profile-card.png"
                  alt={tc("Airbnb Superhost — Kinghouse Management")}
                  width={725}
                  height={507}
                  className="w-full h-auto rounded-xl object-contain shadow-xs"
                  loading="lazy"
                />
              </div>

              <div className="bg-[#FAF8F5] px-4 py-3 border-t border-[#EBEBEB] flex items-center justify-between text-xs text-[#222222] font-semibold group-hover:bg-[#F2ECE1] transition-colors">
                <span className="flex items-center space-x-2 text-[#717171]">
                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="text-xs font-medium text-[#222222]">{t("superhostActiveHost")}</span>
                </span>
                <span className="text-xs font-semibold text-[#75694B] flex items-center space-x-1 group-hover:underline">
                  <span>{t("viewOnAirbnb")}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
