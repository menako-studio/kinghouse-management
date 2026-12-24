import { CURATED_VILLAS, VILLA_EVENTS } from "@/lib/data"
import type { BlogPost, Villa } from "@/lib/types"

/** Categories written for property owners; the others are written for guests. */
const OWNER_CATEGORIES = ["owner-tips", "airbnb-seo", "revenue-management"]

/** Links to the villa's own page or to one of its event pages. */
const linksToVilla = (post: BlogPost, slug: string) =>
  post.content.includes(`/villas/${slug}`) ||
  VILLA_EVENTS.some((e) => e.propertySlug === slug && post.content.includes(`/events/${e.slug}`))

/**
 * Which villas an article supports, read from the article itself so new ones from the CMS sort themselves.
 * Guest articles sell the villas they link to. Owner articles often link villas as examples, so
 * those count only when the title or keywords name the villa's area.
 */
export function articleTargets(post: BlogPost): { audience: "guest" | "owner"; villas: string[] } {
  const audience = OWNER_CATEGORIES.includes(post.category) ? "owner" : "guest"
  const text = [post.title, ...post.seoKeywords, ...post.tags].join(" ").toLowerCase()
  const slugs = CURATED_VILLAS.map((v) => v.slug)
  const inArea = CURATED_VILLAS.filter((v) => text.includes(v.area.toLowerCase())).map((v) => v.slug)
  const linked = (audience === "guest" ? slugs : inArea).filter((s) => linksToVilla(post, s))
  return { audience, villas: linked.length > 0 ? linked : inArea }
}

const mainKeyword = (post: BlogPost) => (post.seoKeywords[0] ?? "").toLowerCase().trim()
const FILLER = ["untuk", "di", "ke", "dari", "dan", "atau", "yang"]
const hasEveryWord = (text: string, keyword: string) =>
  keyword !== "" && keyword.split(/\s+/).every((w) => FILLER.includes(w) || text.toLowerCase().includes(w))

export interface ArticleCheck {
  id: string
  passed: boolean
  /** What to do when the check fails. */
  fix: string
}

/** Checks on the article itself. Google positions and clicks are not in here: they need Search Console. */
export function articleChecks(post: BlogPost, all: BlogPost[]): ArticleCheck[] {
  const { audience, villas } = articleTargets(post)
  const keyword = mainKeyword(post)
  const title = post.seoTitle || post.title
  const description = post.metaDescription || post.excerpt
  const words = post.content.split(/\s+/).filter(Boolean).length
  const rival = all.find((p) => p.slug !== post.slug && keyword !== "" && mainKeyword(p) === keyword)

  const checks: ArticleCheck[] = [
    { id: "title", passed: title.length >= 40 && title.length <= 65, fix: `Judul Google ${title.length} karakter, idealnya 40–65.` },
    {
      // The article page cuts the description at 155 characters.
      id: "description",
      passed: description.length >= 120 && description.length <= 155,
      fix: `Deskripsi Google ${description.length} karakter, idealnya 120–155.`,
    },
    { id: "keyword-title", passed: hasEveryWord(title, keyword), fix: "Masukkan kata kunci utama ke judul Google." },
    { id: "keyword-description", passed: hasEveryWord(description, keyword), fix: "Masukkan kata kunci utama ke deskripsi Google." },
    { id: "duplicate", passed: !rival, fix: `Kata kunci utama sama dengan “${rival?.title}”. Pilih kata kunci lain.` },
    { id: "length", passed: words >= 300, fix: `Isi baru ${words} kata. Tambah penjelasan sampai minimal 300.` },
  ]
  if (audience === "guest" || villas.length > 0) {
    checks.push({
      id: "villa-link",
      passed: villas.length > 0 && villas.every((s) => linksToVilla(post, s)),
      fix: villas.length > 0 ? "Tambah tautan ke halaman villa ini." : "Pilih villa yang dituju, lalu tautkan halamannya.",
    })
  }
  if (audience === "owner") {
    checks.push({
      id: "owner-link",
      passed: /\]\(\/(owner-services|management-inquiry)/.test(post.content),
      fix: "Tambah tautan ke halaman jasa kelola.",
    })
  }
  return checks
}

export interface ArticleGroup {
  id: string
  villa?: Villa
  audience?: "guest" | "owner"
  articles: BlogPost[]
}

/** One group per villa, then owner and guest articles about no villa in particular. */
export function groupArticles(posts: BlogPost[]): ArticleGroup[] {
  const targeted = posts.map((post) => ({ post, ...articleTargets(post) }))
  const general = (audience: "guest" | "owner"): ArticleGroup => ({
    id: audience,
    audience,
    articles: targeted.filter((t) => t.villas.length === 0 && t.audience === audience).map((t) => t.post),
  })
  return [
    ...CURATED_VILLAS.map((villa) => ({
      id: villa.slug,
      villa,
      articles: targeted.filter((t) => t.villas.includes(villa.slug)).map((t) => t.post),
    })),
    ...[general("owner"), general("guest")].filter((g) => g.articles.length > 0),
  ]
}
