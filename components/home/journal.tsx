import Image from "next/image"
import NextLink from "next/link"
import { BLOG_POSTS } from "@/lib/blog/posts"
import { contentTranslator } from "@/lib/i18n/content"
import { localizePath, type SiteLocale } from "@/lib/i18n/site"
import { Reveal } from "./reveal"
import { LinkArrow, SectionHeading } from "./home-ui"

// Three owner-facing articles; the label is the angle, the articles themselves are in Indonesian.
const PICKS = [
  { slug: "kisah-sukses-jagakarsa-occupancy-82-persen", label: "Case study" },
  { slug: "tangerang-vs-bsd-city-roi-airbnb", label: "Location" },
  { slug: "cikarang-hidden-gem-investasi-airbnb", label: "Investment" },
] as const

export function Journal({ locale }: { locale: SiteLocale }) {
  const tx = contentTranslator(locale)
  const posts = PICKS.flatMap((pick) => {
    const post = BLOG_POSTS.find((p) => p.slug === pick.slug)
    return post ? [{ ...pick, post }] : []
  })

  return (
    <section id="journal" className="bg-brand-bone-warm py-24 lg:py-[7.5rem]">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-12">
        <Reveal className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end lg:mb-[3.25rem]">
          <SectionHeading className="text-brand-charcoal">{tx("For owners: notes from the field")}</SectionHeading>
          <LinkArrow href={localizePath("/blog", locale)} className="text-brand-charcoal">
            {tx("All articles")}
          </LinkArrow>
        </Reveal>

        <div className="grid gap-x-7 gap-y-12 md:grid-cols-3">
          {posts.map(({ post, label }, i) => (
            <Reveal key={post.slug} delay={i * 0.06}>
              <NextLink href={localizePath(`/blog/${post.slug}`, locale)} className="group flex flex-col gap-4">
                <span className="relative block aspect-[16/10] overflow-hidden rounded-[14px] bg-brand-bone">
                  <Image
                    src={post.heroImage}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                </span>
                <small className="text-sm text-brand-warm-stone">{tx(label)} · Bahasa Indonesia</small>
                <h3 className="font-serif text-[1.6875rem] font-medium leading-[1.15] text-brand-charcoal">{post.title}</h3>
              </NextLink>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
