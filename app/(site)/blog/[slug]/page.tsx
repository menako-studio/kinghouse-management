import { notFound } from "next/navigation"
import { Metadata } from "next"
import Image from "next/image"
import Link from "@/components/ui/localized-link"
import { ArrowRight } from "lucide-react"
import { getBlogPostBySlug, getBlogPosts } from "@/lib/blog/service"
import { CURATED_VILLAS } from "@/lib/data"
import { SITE_CONFIG } from "@/lib/constants"
import { articleTargets } from "@/lib/seo/article-targets"
import { formatInlineMarkdown } from "@/lib/blog/inline-markdown"
import { serializeJsonLd } from "@/lib/security/json-ld"
import { blogCategoryLabel } from "@/lib/blog/categories"
import { BlogCard } from "@/components/blog/blog-card"
import "@/components/villas/villa-catalog.css"
import "@/components/content/content.css"
import "@/components/content/support.css"

// Cached and prefetchable; dashboard edits refresh it at once (app/api/blog), scheduled posts within 5 min.
export const dynamicParams = true
export const revalidate = 300

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const posts = await getBlogPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = await getBlogPostBySlug(slug)

  if (!post) {
    return { title: "Article Not Found", robots: { index: false, follow: true } }
  }

  const pageTitle = post.seoTitle || (post.title.length > 48 ? `${post.title.slice(0, 48).trim()}... | Kinghouse` : `${post.title} | Kinghouse`)
  const metaDesc = (post.metaDescription || post.excerpt).slice(0, 155)
  const canonicalUrl = `${SITE_CONFIG.baseUrl}/blog/${post.slug}`
  // Resized by next/image: the originals are too heavy for a WhatsApp preview.
  const ogImage = `${SITE_CONFIG.baseUrl}/_next/image?url=${encodeURIComponent(post.heroImage)}&w=1200&q=75`

  return {
    title: {
      absolute: pageTitle,
    },
    description: metaDesc,
    keywords: post.seoKeywords,
    alternates: { canonical: canonicalUrl },
    authors: [{ name: post.author.name }],
    openGraph: {
      title: pageTitle,
      description: metaDesc,
      url: canonicalUrl,
      type: "article",
      locale: post.language === "en" ? "en_US" : "id_ID",
      publishedTime: post.publishedAt,
      authors: [post.author.name],
      images: [{ url: ogImage, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: metaDesc,
      images: [ogImage],
    },
  }
}

const slugify = (text: string, i: number) => `${i}-${text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`

// Article text is Markdown-like: ## and ### headings, images, > quotes, - and 1. lists, *"quote"* — author.
function renderContent(content: string) {
  const lines = content.split("\n")
  const elements: React.ReactNode[] = []
  const toc: { id: string; title: string }[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i].trim()

    if (line.startsWith("## ")) {
      const title = line.slice(3)
      const id = slugify(title, toc.length)
      toc.push({ id, title })
      elements.push(
        <h2 key={`h2-${i}`} id={id}>
          {title}
        </h2>
      )
    } else if (line.startsWith("### ")) {
      elements.push(<h3 key={`h3-${i}`}>{line.slice(4)}</h3>)
    } else if (line.startsWith("![") && line.includes("](") && line.endsWith(")")) {
      const match = line.match(/^!\[(.*?)\]\((.*?)\)$/)
      if (match) {
        const altText = match[1] || "Kinghouse Hospitality Visual"
        const imageUrl = match[2].trim()
        // Only local images or the configured remote host: anything else would make next/image throw.
        const isAllowedImage =
          (imageUrl.startsWith("/") && !imageUrl.startsWith("//")) || imageUrl.startsWith("https://images.unsplash.com/")
        if (isAllowedImage) {
          elements.push(
            <figure key={`img-${i}`} className="cs-pic">
              <div>
                <Image src={imageUrl} alt={altText} fill sizes="(max-width: 1000px) 100vw, 700px" />
              </div>
              <figcaption>{altText}</figcaption>
            </figure>
          )
        }
      }
    } else if (line.startsWith("> ")) {
      elements.push(<blockquote key={`quote-${i}`}>{line.slice(2)}</blockquote>)
    } else if (line.startsWith("- ") || /^\d+\.\s/.test(line)) {
      const ordered = !line.startsWith("- ")
      const isItem = (l: string) => (ordered ? /^\d+\.\s/.test(l) : l.startsWith("- "))
      const listItems: string[] = []
      while (i < lines.length && isItem(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(ordered ? /^\d+\.\s/ : /^- /, ""))
        i++
      }
      const items = listItems.map((item, idx) => <li key={idx} dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(item) }} />)
      elements.push(ordered ? <ol key={`ol-${i}`}>{items}</ol> : <ul key={`ul-${i}`}>{items}</ul>)
      continue
    } else if (/^\*["\u201c].*["\u201d]\*\s*[\u2014-]\s*.+$/.test(line)) {
      const m = line.match(/^\*(["\u201c].*["\u201d])\*\s*[\u2014-]\s*(.+)$/)!
      elements.push(
        <blockquote key={`pull-${i}`}>
          {m[1].replace(/^["\u201c]|["\u201d]$/g, "")}
          <cite>{m[2]}</cite>
        </blockquote>
      )
    } else if (line !== "") {
      elements.push(<p key={`p-${i}`} dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(line) }} />)
    }
    i++
  }
  return { elements, toc }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params
  const [post, allPosts] = await Promise.all([getBlogPostBySlug(slug), getBlogPosts()])

  if (!post) {
    notFound()
  }

  const targets = articleTargets(post).villas
  const villas = CURATED_VILLAS.filter((v) => targets.includes(v.slug)).slice(0, 3)

  const relatedPosts = allPosts.filter(
    (p) => p.id !== post.id && (p.category === post.category || p.tags.some((t) => post.tags.includes(t)))
  ).slice(0, 3)

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.heroImage,
    url: `${SITE_CONFIG.baseUrl}/blog/${post.slug}`,
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    author: {
      "@type": "Organization",
      name: post.author.name,
      url: SITE_CONFIG.baseUrl,
    },
    publisher: {
      "@type": "Organization",
      name: "Kinghouse Management",
      logo: { "@type": "ImageObject", url: `${SITE_CONFIG.baseUrl}/brand/logo-primary-full-color.png` },
    },
    keywords: post.seoKeywords.join(", "),
    wordCount: post.content.split(" ").length,
    timeRequired: `PT${post.readTime}M`,
    inLanguage: post.language === "en" ? "en-US" : "id-ID",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_CONFIG.baseUrl}/blog/${post.slug}`,
    },
  }

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_CONFIG.baseUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blog",
        item: `${SITE_CONFIG.baseUrl}/blog`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: `${SITE_CONFIG.baseUrl}/blog/${post.slug}`,
      },
    ],
  }

  const formattedDate = new Date(post.publishedAt).toLocaleDateString("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "short",
    day: "numeric",
  })
  const categoryLabel = blogCategoryLabel(post.category)
  const { elements, toc } = renderContent(post.content)

  return (
    <main lang={post.language ?? "id"} className="vl ct">
      <script id="article-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleSchema) }} />
      <script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }} />

      <div className="vl-wrap">
        <p className="vl-crumb cs-crumb">
          <Link href="/">Home</Link> / <Link href="/blog">Journal</Link> / {post.title.length > 40 ? `${post.title.slice(0, 40).trim()}…` : post.title}
        </p>
        <header className="cs-ah">
          <div className="ct-meta">
            <b>{categoryLabel}</b>
            <span>{formattedDate}</span>
            <span>{post.readTime} min read</span>
          </div>
          <h1>{post.title}</h1>
          <p className="cs-dek">{post.excerpt}</p>
          <p className="cs-by">
            <span className="cs-mono">
              <Image src={post.author.avatar} alt="" fill sizes="44px" />
            </span>
            <span>
              <b>{post.author.name}</b>
              {post.author.role}
            </span>
          </p>
        </header>
        <figure className="ct-fig cs-hero-fig">
          <Image src={post.heroImage} alt="" fill priority sizes="(max-width: 1240px) 100vw, 1144px" />
        </figure>

        <div className="cs-art">
          <nav className="cs-toc" aria-label="In this article">
            {toc.length > 0 && (
              <>
                <h2>In this article</h2>
                <ol>
                  {toc.map((t) => (
                    <li key={t.id}>
                      <a href={`#${t.id}`}>{t.title}</a>
                    </li>
                  ))}
                </ol>
              </>
            )}
            <Link href="/blog" className="vl-link">
              Back to the journal
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </nav>
          <article className="cs-prose prose-content max-w-[68ch]">
            {elements}
            {post.tags.length > 0 && (
              <ul className="ct-tags cs-tags" aria-label="Tags">
                {post.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            )}
            {villas.length > 0 && (
              <nav className="vl-chips" aria-label={post.language === "en" ? "Stays in this article" : "Penginapan dalam artikel ini"}>
                {villas.map((v) => (
                  <Link key={v.slug} href={`/locations/${v.areaSlug}/villas/${v.slug}`}>
                    {v.name}
                  </Link>
                ))}
              </nav>
            )}
          </article>
        </div>
      </div>

      {relatedPosts.length > 0 && (
        <section className="ct-sec ct-warm" style={{ paddingBlock: 88 }}>
          <div className="vl-wrap">
            <h2 className="ct-h" style={{ maxWidth: "none" }}>
              More from the journal.
            </h2>
            <div className="ct-grid cs-rel3">
              {relatedPosts.map((related, i) => (
                <BlogCard key={related.id} post={related} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="ct-cta">
        <div className="vl-wrap">
          <div>
            <h2>Optimize your property with Kinghouse.</h2>
            <p>A complimentary asset audit for villas and apartments across Greater Jakarta.</p>
          </div>
          {/* Owner intent: send to the owner page, not the owner WhatsApp line (see blog index). */}
          <Link href="/owner-services" className="vl-btn">
            Explore owner services
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  )
}
