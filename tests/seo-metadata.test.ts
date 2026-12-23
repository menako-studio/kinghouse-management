import { describe, it, expect } from "vitest"
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { CURATED_VILLAS, VILLA_EVENTS } from "@/lib/data"
import { generateVacationRentalSchema } from "@/lib/utils"
import { BLOG_POSTS } from "@/lib/blog/posts"

// Google truncates titles past ~60 characters in results.
const MAX_TITLE = 61

describe("SEO metadata", () => {
  it("keeps event titles short and location-focused", () => {
    for (const e of VILLA_EVENTS) {
      expect(e.seoTitle, e.slug).toBeTruthy()
      expect(e.seoTitle!.length, e.slug).toBeLessThanOrEqual(MAX_TITLE)
      expect(e.seoTitle, e.slug).toMatch(/Jakarta Selatan|Jagakarsa/)
    }
  })

  it("keeps custom blog titles within the visible length", () => {
    for (const p of BLOG_POSTS) {
      if (p.seoTitle) expect(p.seoTitle.length, p.slug).toBeLessThanOrEqual(MAX_TITLE)
    }
  })

  it("marks English articles so Google gets the right language signal", () => {
    const english = BLOG_POSTS.filter((p) => p.language === "en").map((p) => p.slug)
    expect(english).toContain("airbnb-villa-property-management-jakarta-owner-guide")
  })
})

describe("Structured data and crawlable URLs", () => {
  const read = (file: string) => readFileSync(file, "utf8")

  it("renders JSON-LD in the server HTML, not through next/script (injected after hydration)", () => {
    const sources = execFileSync("git", ["ls-files", "app", "components"], { encoding: "utf8" })
      .split("\n")
      .filter((f) => f.endsWith(".tsx"))
    expect(sources.filter((f) => /<Script[^>]*application\/ld\+json/.test(read(f)))).toEqual([])
  })

  it("claims no star rating copied from Airbnb (Google bans self-serving and third-party ratings)", () => {
    for (const villa of CURATED_VILLAS) expect(generateVacationRentalSchema(villa)).not.toHaveProperty("aggregateRating")
    expect(read("components/layout/root-document.tsx")).not.toContain("AggregateRating")
  })

  it("serves only pre-built villa, area, event and stay URLs (no villa under the wrong area)", () => {
    const routes = [
      "app/(site)/locations/[area]/villas/[slug]/page.tsx",
      "app/id/locations/[area]/villas/[slug]/page.tsx",
      "app/(site)/locations/[area]/page.tsx",
      "app/id/locations/[area]/page.tsx",
      "app/(site)/events/[slug]/page.tsx",
      "app/id/events/[slug]/page.tsx",
      "app/(site)/stay/[slug]/page.tsx",
    ]
    expect(routes.filter((f) => !/export const dynamicParams = false/.test(read(f)))).toEqual([])
  })

  it("links a villa to its stay guide only when that guide exists (/stay has no page for the others)", () => {
    expect(read("components/pages/villa-detail-view.tsx")).toMatch(/villa\.slug in GUEST_COMPENDIUMS &&/)
  })

  it("keeps blog pages cacheable and the index free of article bodies", () => {
    const article = read("app/(site)/blog/[slug]/page.tsx")
    expect(article).not.toMatch(/force-dynamic|revalidate = 0\b/)
    expect(read("app/(site)/blog/page.tsx")).toMatch(/content: ""/)
    expect(read("app/api/blog/route.ts")).toMatch(/revalidatePath\("\/\(site\)\/blog\/\[slug\]", "page"\)/)
  })
})
