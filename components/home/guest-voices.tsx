import { contentTranslator } from "@/lib/i18n/content"
import type { SiteLocale } from "@/lib/i18n/site"
import { AIRBNB_PROFILE, AIRBNB_REVIEWS } from "@/lib/home/airbnb-profile"
import { Reveal } from "./reveal"
import { LinkArrow, SectionHeading } from "./home-ui"

const AVATAR_TONES = [
  "bg-[#dfeadb] text-[#2f5a2a]",
  "bg-brand-brass-tint text-brand-brass",
  "bg-[#f3dfe6] text-[#8c3a5b]",
  "bg-[#dde7ee] text-[#2f4f69]",
  "bg-[#ece3d2] text-[#5c4a2a]",
] as const

const monthLabel = (month: string, locale: SiteLocale) =>
  new Date(`${month}-15T00:00:00Z`).toLocaleDateString(locale === "id" ? "id-ID" : "en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })

/** Superhost card plus real Airbnb reviews (snapshot in lib/home/airbnb-profile.ts). The card is HTML, not an image. */
export function GuestVoices({ locale }: { locale: SiteLocale }) {
  const tx = contentTranslator(locale)

  return (
    <section className="bg-brand-bone-warm py-24 lg:py-[7.5rem]">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-12">
        <Reveal>
          <SectionHeading className="mb-10 text-brand-charcoal lg:mb-[3.25rem]">{tx("What guests say")}</SectionHeading>
        </Reveal>

        <div className="grid items-start gap-12 lg:grid-cols-[5fr_7fr] lg:gap-14">
          <Reveal className="lg:sticky lg:top-28">
            <aside
              aria-label={tx("Airbnb host profile")}
              className="rounded-[28px] bg-white px-[22px] pb-6 pt-[26px] shadow-[0_24px_60px_-28px_rgba(35,31,26,0.35),0_2px_10px_rgba(35,31,26,0.05)] sm:px-[34px] sm:pb-[30px] sm:pt-[34px]"
            >
              <div className="grid grid-cols-2 items-center gap-3 sm:gap-5">
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="relative h-[94px] w-[78px]">
                    <svg viewBox="0 0 100 120" aria-hidden="true" className="h-full w-full">
                      <g fill="none" stroke="#6B4B2A" strokeWidth="6" strokeLinecap="square">
                        <path d="M38 10h24v20H38zM50 30v62M50 74h8M50 92h16" />
                      </g>
                    </svg>
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="absolute -right-[18px] bottom-1.5 h-[34px] w-[34px] drop-shadow-md">
                      <path d="M12 2.5 4.5 5.7v5.6c0 4.7 3.1 8.4 7.5 10.2 4.4-1.8 7.5-5.5 7.5-10.2V5.7z" fill="#E61E4D" />
                      <path d="m8.6 12.2 2.4 2.4 4.4-4.9" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <b className="text-[1.0625rem] leading-tight text-brand-charcoal">Kinghouse Management</b>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-brass-tint py-1 pl-2.5 pr-3 text-sm font-semibold text-brand-brass">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
                      <circle cx="12" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
                      <path d="m8.8 13.4-1.8 7.6 5-2.6 5 2.6-1.8-7.6" fill="currentColor" />
                    </svg>
                    Superhost
                  </span>
                </div>

                <dl className="m-0 grid">
                  {[
                    { label: tx("Reviews"), value: String(AIRBNB_PROFILE.reviewCount) },
                    { label: tx("Rating"), value: String(AIRBNB_PROFILE.rating), star: true },
                    { label: tx("Year hosting"), value: String(AIRBNB_PROFILE.yearsHosting) },
                  ].map((stat) => (
                    <div key={stat.label} className="flex flex-col-reverse border-b border-hairline py-3 first:pt-0 last:border-b-0 last:pb-0">
                      <dt className="text-[0.8125rem] text-brand-warm-stone">{stat.label}</dt>
                      <dd className="m-0 flex items-center gap-1 text-[1.75rem] font-semibold leading-tight text-brand-charcoal">
                        {stat.value}
                        {stat.star && (
                          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-brand-charcoal">
                            <path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8z" />
                          </svg>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <p className="mb-3 mt-6 border-t border-hairline pt-5 text-[0.9375rem] text-brand-warm-stone">
                {tx("Identity verified. Superhost is Airbnb's badge for hosts with consistently strong guest reviews.")}
              </p>
              <LinkArrow href={AIRBNB_PROFILE.url} external className="text-brand-charcoal">
                {tx("Read all {count} reviews on Airbnb", { count: AIRBNB_PROFILE.reviewCount })}
              </LinkArrow>
            </aside>
          </Reveal>

          <Reveal delay={0.1} className="grid gap-[18px] sm:grid-cols-2">
            {AIRBNB_REVIEWS.map((review, i) => (
              <figure
                key={review.id}
                className={`m-0 flex flex-col justify-between gap-[22px] rounded-[22px] bg-white p-[22px] shadow-[0_14px_36px_-24px_rgba(35,31,26,0.3),0_1px_6px_rgba(35,31,26,0.04)] sm:p-[26px] ${i === 0 ? "sm:col-span-2" : ""}`}
              >
                <blockquote
                  lang={review.lang}
                  className={
                    i === 0
                      ? "font-serif text-2xl leading-[1.3] text-brand-charcoal lg:text-[1.8rem]"
                      : "text-[1.0625rem] leading-relaxed text-ink"
                  }
                >
                  “{review.text}”
                </blockquote>
                <figcaption className="flex items-center gap-3 text-sm leading-snug text-brand-warm-stone">
                  <span
                    aria-hidden="true"
                    className={`grid h-11 w-11 flex-none place-items-center rounded-full text-lg font-semibold ${AVATAR_TONES[i % AVATAR_TONES.length]}`}
                  >
                    {review.name[0]}
                  </span>
                  <span className="min-w-0">
                    <b className="block text-[0.9375rem] text-brand-charcoal">{review.name}</b>
                    {[review.place, monthLabel(review.month, locale)].filter(Boolean).join(" · ")}
                  </span>
                  <span role="img" aria-label={tx("Rated 5 out of 5")} className="ml-auto text-[0.8125rem] tracking-[2px] text-brand-brass">
                    ★★★★★
                  </span>
                </figcaption>
              </figure>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
