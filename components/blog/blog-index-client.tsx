"use client"

import { useMemo, useRef, useState, useSyncExternalStore } from "react"
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react"
import Link from "@/components/ui/localized-link"
import { BlogPost } from "@/lib/types"
import { BlogCard } from "@/components/blog/blog-card"
import { SlideRow } from "@/components/content/slide-row"
import { BLOG_CATEGORIES } from "@/lib/blog/categories"
import "@/components/villas/villa-catalog.css"
import "@/components/content/content.css"

interface BlogIndexClientProps {
  initialPosts: BlogPost[]
}

const PER_PAGE = 9
const PER_PAGE_PHONE = 5

// A phone scrolls a long way between pages, so it gets shorter pages.
const phoneQuery = "(max-width: 560px)"
const subscribePhone = (cb: () => void) => {
  const mq = window.matchMedia(phoneQuery)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}
const isPhone = () => window.matchMedia(phoneQuery).matches

/** Page numbers to show: first, last and the neighbours of the current page, with a gap marker between. */
function pageItems(current: number, total: number): (number | "gap")[] {
  const keep = [...new Set([1, total, current - 1, current, current + 1])].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)
  return keep.flatMap((n, i) => (i > 0 && n - keep[i - 1] > 1 ? (["gap", n] as const) : [n]))
}

export function BlogIndexClient({ initialPosts }: BlogIndexClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState<string>("")
  const [page, setPage] = useState(1)
  const grid = useRef<HTMLDivElement>(null)
  const perPage = useSyncExternalStore(subscribePhone, () => (isPhone() ? PER_PAGE_PHONE : PER_PAGE), () => PER_PAGE)

  const filteredPosts = useMemo(() => {
    const q = searchQuery.toLowerCase()
    return initialPosts.filter((post) => {
      const matchesCategory = selectedCategory === "all" || post.category.toLowerCase() === selectedCategory.toLowerCase()
      const matchesSearch = post.title.toLowerCase().includes(q) || post.excerpt.toLowerCase().includes(q) || post.seoKeywords.some((k) => k.toLowerCase().includes(q))
      return matchesCategory && matchesSearch
    })
  }, [initialPosts, selectedCategory, searchQuery])

  const isAll = selectedCategory === "all" && !searchQuery
  // One lead article; any other featured post sits in the grid with the rest.
  const lead = isAll ? filteredPosts.find((p) => p.featured) : undefined
  const listed = lead ? filteredPosts.filter((p) => p !== lead) : filteredPosts
  const pages = Math.max(1, Math.ceil(listed.length / perPage))
  const current = Math.min(page, pages)
  const start = (current - 1) * perPage

  const goTo = (n: number) => {
    setPage(n)
    grid.current?.scrollIntoView({ block: "start" })
  }
  const pick = (slug: string) => {
    setSelectedCategory(slug)
    setPage(1)
  }
  const search = (value: string) => {
    setSearchQuery(value)
    setPage(1)
  }

  return (
    <div className="vl-wrap ct-blog">
      <p className="vl-crumb" style={{ paddingTop: 34, marginBottom: 22 }}>
        <Link href="/">Home</Link> / Journal
      </p>
      <p className="ct-intro">Owner playbooks, Airbnb search tips and area guides from the team that runs the properties. Articles are written in Bahasa Indonesia.</p>

      <div className="ct-bar">
        <SlideRow className="ct-tabs" label="Article category">
          {[{ slug: "all", label: "All articles" }, ...BLOG_CATEGORIES].map((cat) => (
            <button key={cat.slug} type="button" className="ct-tab" aria-pressed={selectedCategory === cat.slug} onClick={() => pick(cat.slug)}>
              {cat.label}
              <em>{cat.slug === "all" ? initialPosts.length : initialPosts.filter((p) => p.category === cat.slug).length}</em>
            </button>
          ))}
        </SlideRow>
        <div className={`vl-srch${searchQuery ? " has" : ""}`}>
          <input type="text" inputMode="search" autoComplete="off" aria-label="Search articles" placeholder="Search articles" value={searchQuery} onChange={(e) => search(e.target.value)} />
          <button type="button" className="vl-srch-x" aria-label="Clear search" onClick={() => search("")}>
            <X aria-hidden="true" />
          </button>
          <Search aria-hidden="true" />
        </div>
      </div>
      <p role="status" className="sr-only">{filteredPosts.length} posts</p>

      {current === 1 && lead && <BlogCard post={lead} featured />}

      {filteredPosts.length > 0 ? (
        <div className="ct-grid" ref={grid}>
          {listed.map((post, i) => (
            <BlogCard key={post.id} post={post} index={i - start} hidden={i < start || i >= start + perPage} />
          ))}
        </div>
      ) : (
        <div className="ct-empty">
          <b>No articles match.</b>
          Try another category or a shorter search.
        </div>
      )}

      {pages > 1 && (
        <nav className="ct-pg" aria-label="Article pages">
          <button type="button" className="ct-pn" aria-label="Previous page" disabled={current === 1} onClick={() => goTo(current - 1)}>
            <ChevronLeft aria-hidden="true" />
          </button>
          {pageItems(current, pages).map((n, i) =>
            n === "gap" ? (
              <span key={`gap-${i}`} className="ct-pe" aria-hidden="true">
                …
              </span>
            ) : (
              <button key={n} type="button" className="ct-pn" aria-label={`Page ${n}`} aria-current={n === current ? "page" : undefined} onClick={() => goTo(n)}>
                {n}
              </button>
            )
          )}
          <button type="button" className="ct-pn" aria-label="Next page" disabled={current === pages} onClick={() => goTo(current + 1)}>
            <ChevronRight aria-hidden="true" />
          </button>
          <p className="ct-pt">
            Page {current} of {pages}
          </p>
        </nav>
      )}
    </div>
  )
}
