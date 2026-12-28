import { OwnerCtaAnchor } from "@/components/analytics/tracked-anchor"
import Image from "next/image"
import Link from "@/components/ui/localized-link"
import { ArrowRight } from "lucide-react"
import { SectionHeading } from "@/components/home/home-ui"
import { ownerReading } from "@/lib/blog/event-reading"
import { PropertyRevenueCalculator } from "@/components/owner/property-revenue-calculator"
import { TieredPricingTable } from "@/components/owner/tiered-pricing-table"
import { PerformanceMetrics } from "@/components/owner/performance-metrics"
import { OnboardingTimeline } from "@/components/owner/onboarding-timeline"
import { OwnerServiceProvider } from "@/components/owner/owner-service-context"
import { OwnerServiceCards } from "@/components/owner/owner-service-cards"
import { OwnerLeadForm } from "@/components/owner/owner-lead-form"
import { SITE_CONFIG, MANAGEMENT_FEES } from "@/lib/constants"
import { AIRBNB_PROFILE } from "@/lib/home/airbnb-profile"
import { CASE_STUDIES } from "@/lib/marketing-data"
import { summarizePayouts } from "@/lib/earnings/case-study"
import { contentTranslator } from "@/lib/i18n/content"
import { type SiteLocale } from "@/lib/i18n/site"
import { serializeJsonLd } from "@/lib/security/json-ld"

const ownerServicesSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Short-Stay Villa & Airbnb Asset Management",
  serviceType: "Property Management & Co-Hosting",
  provider: {
    "@type": "Organization",
    name: "Kinghouse Management",
    legalName: "PT Kreasi Usman Gosse",
    url: SITE_CONFIG.baseUrl,
  },
  areaServed: ["Jakarta Selatan", "Tangerang", "Tangerang Selatan", "Jakarta Barat", "Cikarang"],
  description:
    "End-to-end short-stay and villa management service including editorial photography, algorithmic dynamic pricing, 24/7 guest care, hotel-grade housekeeping, and transparent owner reporting.",
  offers: [
    {
      "@type": "Offer",
      name: "Full Management — Apartments",
      priceCurrency: "IDR",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        priceType: "https://schema.org/Commission",
        unitText: `${MANAGEMENT_FEES.apartmentPercent}% of rental revenue`,
      },
    },
    {
      "@type": "Offer",
      name: `Full Management — Villas & homes with ${MANAGEMENT_FEES.villaMinBedrooms}+ bedrooms`,
      priceCurrency: "IDR",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        priceType: "https://schema.org/Commission",
        unitText: `${MANAGEMENT_FEES.villaMinPercent}–${MANAGEMENT_FEES.villaMaxPercent}% of rental revenue (agreed per property)`,
      },
    },
  ],
}

/** /owner-services and /id/owner-services share this view. */
export async function OwnerServicesView({ locale }: { locale: SiteLocale }) {
  const tx = contentTranslator(locale)
  const reading = await ownerReading()
  const studies = CASE_STUDIES.flatMap((cs) => {
    const payouts = summarizePayouts(cs.propertySlug)
    return payouts ? [{ cs, payouts }] : []
  })
  return (
    <main className="min-h-screen bg-brand-bone">
      <OwnerServiceProvider>
        {/* Schema.org Service JSON-LD */}
        <script
          id="owner-services-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(ownerServicesSchema) }}
        />
        <section className="relative isolate flex min-h-[44rem] w-full items-end overflow-hidden bg-brand-charcoal-dark text-white sm:min-h-[47.5rem]">
          <Image
            src="/properties/versatile-house/new/VersatileHouse_08_Media_Lounge.jpg"
            alt={tx("Versatile House Jagakarsa Flagship Villa")}
            fill
            sizes="100vw"
            loading="eager"
            fetchPriority="high"
            className="-z-20 object-cover object-[50%_55%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(25,23,20,.85)_0%,rgba(25,23,20,.55)_45%,rgba(25,23,20,.12)_80%),linear-gradient(180deg,rgba(25,23,20,.55),transparent_24%),linear-gradient(0deg,rgba(25,23,20,.6),transparent_35%)]"
          />
          <div className="mx-auto w-full max-w-[1240px] px-5 pb-20 pt-40 sm:px-12 sm:pb-28">
            <a
              href={AIRBNB_PROFILE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mb-7 inline-flex min-h-11 items-center gap-2.5 rounded-full border border-white/40 bg-brand-charcoal-dark/35 px-4 text-sm font-medium transition-colors hover:bg-brand-charcoal-dark/60"
            >
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#6fcf97]" />
              {tx("Airbnb Superhost")} · ★ {AIRBNB_PROFILE.rating.toFixed(1)} · {AIRBNB_PROFILE.reviewCount} {tx("reviews")}
            </a>
            <h1 className="mb-6 max-w-[13ch] font-serif text-[3.1rem] font-medium leading-[1.02] tracking-tight text-balance sm:text-7xl lg:text-[clamp(3.25rem,6.6vw,6.25rem)]">
              {tx("Your property, managed.")} <em className="block font-normal">{tx("You just receive the income.")}</em>
            </h1>
            <p className="mb-9 max-w-[48ch] text-lg leading-relaxed text-white/90 sm:text-xl">
              {tx("Housekeeping, co-hosting or full Airbnb management for villas and apartments in Greater Jakarta and Bandung.")}
            </p>
            <div className="flex flex-col gap-3.5 sm:flex-row">
              <OwnerCtaAnchor
                location="owner_hero"
                href="#owner-form"
                className="inline-flex min-h-[3.25rem] items-center justify-center gap-2.5 rounded-full bg-brand-bone px-7 text-[0.9375rem] font-semibold text-brand-charcoal transition-colors hover:bg-white active:scale-[.98]"
              >
                {tx("Get a free proposal")}
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </OwnerCtaAnchor>
              <a
                href="#calculator"
                className="inline-flex min-h-[3.25rem] items-center justify-center rounded-full border border-white/55 px-7 text-[0.9375rem] font-semibold transition-colors hover:border-white hover:bg-white/10 active:scale-[.98]"
              >
                {tx("Estimate my income")}
              </a>
            </div>
          </div>
        </section>

        {/* 2. Funnel A: three owner services (HK on Demand, Co-Hosting, Full Management) */}
        <OwnerServiceCards />

        {/* 4. AirDNA-Grade Interactive Revenue Simulator */}
        <PropertyRevenueCalculator />

        {/* 5. Tiered Management Models & Pricing Table */}
        <TieredPricingTable />

        {/* 6. Empirical Performance Proof (Before vs After Case Studies) */}
        <PerformanceMetrics studies={studies} />

        {/* 7. 3-Step Rapid Onboarding Timeline */}
        <OnboardingTimeline locale={locale} />

        {/* 8. Owner qualification form (pre-filled with the service chosen above) */}
        <OwnerLeadForm />

        {reading.length > 0 && (
          <section className="mx-auto max-w-[1240px] px-5 py-20 sm:px-12">
            <SectionHeading className="mb-10">{tx("Read before you hand over the keys.")}</SectionHeading>
            <ul className="grid gap-x-12 lg:grid-cols-2">
              {reading.map((post) => (
                <li key={post.slug} className="border-t border-border-subtle">
                  <Link
                    href={`/blog/${post.slug}`}
                    lang={post.language ?? "id"}
                    className="flex min-h-14 items-center justify-between gap-4 py-4 hover:underline"
                  >
                    {post.title}
                    <ArrowRight className="h-[18px] w-[18px] shrink-0 text-brand-brass" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </OwnerServiceProvider>
    </main>
  )
}
