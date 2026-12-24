import { isLive } from "@/lib/blog/schedule"
import { VILLA_EVENTS } from "@/lib/data"
import { WEEKS, type SearchConsoleData } from "@/lib/google/search-console"
import { articleTargets } from "@/lib/seo/article-targets"
import type { BlogPost } from "@/lib/types"

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

/** "6,3", or a dash while Google has not shown the page. */
export const formatPosition = (position: number | null) =>
  position === null ? "–" : position.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/** Averages positions the way Google does: by how often each one was shown. */
function averagePosition(rows: { impressions: number; position: number | null }[]): number | null {
  const shown = rows.filter((r) => r.position !== null)
  const impressions = sum(shown.map((r) => r.impressions))
  return impressions > 0 ? sum(shown.map((r) => r.position! * r.impressions)) / impressions : null
}

/**
 * How guests find one villa on Google: its own page, its event pages and its live guest articles.
 * Owner articles are left out because they bring owners to Kinghouse, not guests to the villa.
 */
export function villaPerformance(slug: string, data: SearchConsoleData | null, posts: BlogPost[]) {
  const pages = [
    { kind: "Halaman villa", title: "Halaman villa di website", path: `/villas/${slug}` },
    ...VILLA_EVENTS.filter((e) => e.propertySlug === slug).map((e) => ({ kind: "Acara", title: e.title, path: `/events/${e.slug}` })),
    ...posts
      .filter((p) => isLive(p) && articleTargets(p).audience === "guest" && articleTargets(p).villas.includes(slug))
      .map((p) => ({ kind: "Artikel", title: p.title, path: `/blog/${p.slug}` })),
  ]
    .map((page) => {
      const stats = data?.pages.find((s) => s.path === page.path)
      return {
        ...page,
        clicks: sum(stats?.weeks.map((w) => w.clicks) ?? []),
        impressions: sum(stats?.weeks.map((w) => w.impressions) ?? []),
        position: stats?.position ?? null,
        stats,
      }
    })
    .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions)

  const terms = Map.groupBy(
    (data?.queries ?? []).filter((q) => pages.some((p) => p.path === q.path)),
    (q) => q.query
  )
  return {
    pages,
    clicks: sum(pages.map((p) => p.clicks)),
    impressions: sum(pages.map((p) => p.impressions)),
    position: averagePosition(pages),
    previousClicks: sum(pages.map((p) => p.stats?.previous.clicks ?? 0)),
    previousImpressions: sum(pages.map((p) => p.stats?.previous.impressions ?? 0)),
    weeks: Array.from({ length: WEEKS }, (_, i) => ({
      clicks: sum(pages.map((p) => p.stats?.weeks[i].clicks ?? 0)),
      impressions: sum(pages.map((p) => p.stats?.weeks[i].impressions ?? 0)),
    })),
    liveArticles: pages.filter((p) => p.kind === "Artikel").length,
    queries: [...terms]
      .map(([query, rows]) => ({
        query,
        clicks: sum(rows.map((r) => r.clicks)),
        impressions: sum(rows.map((r) => r.impressions)),
        position: averagePosition(rows),
      }))
      .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions),
  }
}
