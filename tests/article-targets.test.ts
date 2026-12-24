import { describe, expect, it } from "vitest"
import { articleTargets, articleChecks, groupArticles } from "@/lib/seo/article-targets"
import { BLOG_POSTS } from "@/lib/blog/posts"
import { SCHEDULED_POSTS } from "@/lib/blog/scheduled"
import { CURATED_VILLAS } from "@/lib/data"

const POSTS = [...BLOG_POSTS, ...SCHEDULED_POSTS]
const post = (slug: string) => POSTS.find((p) => p.slug === slug)!
const [VERSATILE, SKY, SKYLINE, SANTORINI, NATURE, PUTIH] = CURATED_VILLAS.map((v) => v.slug)

describe("articleTargets", () => {
  it.each([
    // Guest articles: the villa, or the villa of the event, they link to.
    ["sewa-villa-malam-tahun-baru-jakarta-selatan", "guest", [VERSATILE]],
    ["tempat-ulang-tahun-family-gathering-jagakarsa", "guest", [VERSATILE]],
    ["villa-ciwidey-rombongan-keluarga-nature-atau-putih", "guest", [SANTORINI, NATURE, PUTIH]],
    // No villa in Jakarta Barat.
    ["panduan-sewa-apartemen-jakarta-barat-airbnb", "guest", []],
    // Owner articles: only the area they are about, not villas linked as examples.
    ["maksimalkan-pendapatan-airbnb-jagakarsa", "owner", [VERSATILE]],
    ["menyiapkan-unit-untuk-tamu-bisnis-dan-expat-cikarang-tangerang", "owner", [SKY, SKYLINE]],
    ["jasa-kelola-villa-bandung", "owner", [NATURE, PUTIH]],
    ["panduan-investasi-airbnb-jabodetabek-2026", "owner", []],
    ["biaya-jasa-kelola-airbnb-jakarta", "owner", []],
  ])("%s", (slug, audience, villas) => {
    expect(articleTargets(post(slug))).toEqual({ audience, villas })
  })
})

describe("articleChecks", () => {
  const failed = (slug: string) => articleChecks(post(slug), POSTS).filter((c) => !c.passed).map((c) => c.id)

  it("asks for a villa link when an article about the area has none", () => {
    expect(failed("maksimalkan-pendapatan-airbnb-jagakarsa")).toContain("villa-link")
    expect(failed("sewa-villa-malam-tahun-baru-jakarta-selatan")).not.toContain("villa-link")
  })

  it("ignores filler words when it looks for the keyword", () => {
    // Keyword "sewa villa untuk malam tahun baru", title "Sewa Villa Malam Tahun Baru …".
    expect(failed("sewa-villa-malam-tahun-baru-jakarta-selatan")).toEqual([])
  })

  it("flags two articles that compete for one main keyword", () => {
    expect(failed("villa-private-pool-jakarta-selatan-panduan-harga")).toContain("duplicate")
    expect(failed("tips-staycation-villa-private-pool-jakarta-selatan")).toContain("duplicate")
    expect(failed("biaya-jasa-kelola-airbnb-jakarta")).not.toContain("duplicate")
  })

  it("flags an article without keywords instead of passing it", () => {
    const bare = { ...post("biaya-jasa-kelola-airbnb-jakarta"), slug: "x", seoKeywords: [] }
    const ids = articleChecks(bare, [...POSTS, bare]).filter((c) => !c.passed).map((c) => c.id)
    expect(ids).toEqual(expect.arrayContaining(["keyword-title", "keyword-description"]))
  })
})

describe("groupArticles", () => {
  it("keeps every villa, even without articles, and loses no article", () => {
    const groups = groupArticles(POSTS)
    expect(groups.slice(0, CURATED_VILLAS.length).map((g) => g.villa?.slug)).toEqual(CURATED_VILLAS.map((v) => v.slug))
    expect(new Set(groups.flatMap((g) => g.articles.map((a) => a.slug))).size).toBe(POSTS.length)
    expect(groupArticles([]).filter((g) => g.villa)).toHaveLength(CURATED_VILLAS.length)
  })
})
