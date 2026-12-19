import { Metadata } from "next"
import Image from "next/image"
import { ArrowRight } from "lucide-react"
import { getBlogPosts } from "@/lib/blog/service"
import { BlogIndexClient } from "@/components/blog/blog-index-client"
import { SITE_CONFIG, DEFAULT_OG_IMAGES } from "@/lib/constants"
import Link from "@/components/ui/localized-link"
import { serializeJsonLd } from "@/lib/security/json-ld"
import "@/components/villas/villa-catalog.css"
import "@/components/content/content.css"

export const revalidate = 120

export const metadata: Metadata = {
  title: {
    absolute: "Hospitality Insights & Airbnb SEO Blog | Kinghouse",
  },
  description:
    "Panduan strategi Airbnb, SEO listing, optimasi okupansi, dan analisis pasar sewa properti jangka pendek di Jabodetabek bersama Kinghouse.",
  keywords: [
    "Kinghouse Management blog",
    "King House Management",
    "kinghousemanagement.com",
    "airbnb property management blog",
    "superhost tips jabodetabek",
    "airbnb seo optimization",
    "short stay asset management",
    "jakarta property rental insights",
  ],
  alternates: { canonical: `${SITE_CONFIG.baseUrl}/blog` },
  openGraph: {
    images: DEFAULT_OG_IMAGES,
    title: "Hospitality Insights & Airbnb SEO Blog | Kinghouse",
    description:
      "Panduan strategi Airbnb, SEO listing, optimasi okupansi, dan analisis pasar sewa properti jangka pendek di Jabodetabek bersama Kinghouse.",
    url: `${SITE_CONFIG.baseUrl}/blog`,
    type: "website",
  },
}

export default async function BlogPage() {
  const posts = await getBlogPosts({ status: "Published" })

  const blogIndexSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Kinghouse Management Blog",
    description:
      "Tips, strategies, and property management guides for Airbnb hosts across Greater Jakarta from Kinghouse Management.",
    url: `${SITE_CONFIG.baseUrl}/blog`,
    author: {
      "@type": "Organization",
      name: "Kinghouse Management",
      url: SITE_CONFIG.baseUrl,
    },
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      url: `${SITE_CONFIG.baseUrl}/blog/${post.slug}`,
      datePublished: post.publishedAt,
      author: {
        "@type": "Organization",
        name: post.author.name,
      },
      image: post.heroImage,
      keywords: post.seoKeywords.join(", "),
    })),
  }


  return (
    <main className="vl ct">
      <script
        id="blog-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(blogIndexSchema) }}
      />

      <section className="vl-hero">
        <Image
          src="/properties/putih-ciwidey/putih-02-exterior-dusk.webp"
          alt=""
          fill
          sizes="100vw"
          className="vl-hero-img"
          style={{ objectPosition: "50% 62%" }}
          loading="eager"
          fetchPriority="high"
        />
        <div className="vl-wrap">
          <h1>Insights and guides for Jabodetabek properties.</h1>
        </div>
      </section>

      {/* Cards need no article body; sending it made this page (and its prefetch from every footer) ~360 KB. */}
      <BlogIndexClient initialPosts={posts.map((post) => ({ ...post, content: "" }))} />

      <section className="ct-cta">
        <div className="vl-wrap">
          <div>
            <h2>Ready to maximise your property&apos;s yield?</h2>
            <p>Get a free review of what your villa or apartment could earn on Airbnb.</p>
          </div>
          {/* Owner intent: send to the owner page. Blog posts rank for guest searches too,
              so a direct owner WhatsApp link here would pull guests onto the owner line. */}
          <Link href="/owner-services" className="vl-btn">
            Get a free proposal
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  )
}
