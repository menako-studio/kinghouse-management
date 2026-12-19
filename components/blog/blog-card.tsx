"use client"

import Image from "next/image"
import Link from "@/components/ui/localized-link"
import { ArrowRight } from "lucide-react"
import { BlogPost } from "@/lib/types"
import { blogCategoryLabel } from "@/lib/blog/categories"
import "@/components/villas/villa-catalog.css"
import "@/components/content/content.css"

interface BlogCardProps {
  post: BlogPost
  featured?: boolean
  /** Position within the visible page; drives the stagger of the entrance. */
  index?: number
  /** Kept in the page HTML but off the current page. */
  hidden?: boolean
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric" })

export function BlogCard({ post, featured = false, index = 0, hidden = false }: BlogCardProps) {
  const meta = (
    <div className="ct-meta">
      <b>{blogCategoryLabel(post.category)}</b>
      <span>{formatDate(post.publishedAt)}</span>
      <span>{post.readTime} min read</span>
    </div>
  )

  if (featured) {
    return (
      <article className="ct-feat">
        <figure>
          <Image src={post.heroImage} alt="" fill priority sizes="(max-width: 1000px) 100vw, 700px" />
        </figure>
        <div>
          {meta}
          <h2>
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </h2>
          <p className="ct-ex">{post.excerpt}</p>
          <span className="vl-link">
            Read the case study
            <ArrowRight aria-hidden="true" />
          </span>
        </div>
      </article>
    )
  }

  return (
    <article className="ct-post" hidden={hidden} style={{ "--i": index } as React.CSSProperties}>
      <Link href={`/blog/${post.slug}`} className="ct-ph" tabIndex={-1} aria-hidden="true">
        <Image src={post.heroImage} alt="" fill sizes="(max-width: 560px) 100vw, (max-width: 1000px) 50vw, 380px" />
      </Link>
      {meta}
      <h3>
        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
      </h3>
      <p className="ct-ex">{post.excerpt}</p>
    </article>
  )
}
