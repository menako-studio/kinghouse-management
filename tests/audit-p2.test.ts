import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import robots from "@/app/robots"

const read = (file: string) => readFileSync(file, "utf8")

describe("Audit P2: crawl signals", () => {
  it("lets Google fetch /login and /stay so it can see their noindex", () => {
    const disallowed = robots().rules
    for (const rule of Array.isArray(disallowed) ? disallowed : [disallowed]) {
      const list = ([] as string[]).concat(rule.disallow ?? [])
      expect(list).not.toContain("/login")
      expect(list).not.toContain("/stay/*")
      expect(list).toContain("/dashboard")
    }
  })

  it("does not stamp every sitemap URL with the current time", () => {
    expect(read("app/sitemap.ts")).not.toMatch(/lastModified: currentDate|new Date\(post\.publishedAt \|\| currentDate\)/)
  })

  it("fails a blog article request when the database is slow instead of returning 404", () => {
    const service = read("lib/blog/service.ts")
    expect(service).toMatch(/throw new Error\("Blog article lookup failed/)
  })
})

describe("Audit P2: i18n navigation", () => {
  it.each(["components/home/search-filter-bar.tsx", "components/owner/owner-lead-form.tsx", "components/events/event-lead-form.tsx"])(
    "%s keeps Indonesian visitors on /id when it navigates",
    (file) => {
      expect(read(file)).toMatch(/router\.push\(localizeHref\(/)
    }
  )
})

describe("Audit P2: motion and layout", () => {
  it("never forces smooth scrolling over a reduced-motion preference", () => {
    for (const file of ["components/owner/owner-service-cards.tsx", "components/events/event-type-cards.tsx"]) {
      expect(read(file)).not.toContain('behavior: "smooth"')
    }
  })

  it("has no endless decorative loops on public pages", () => {
    for (const file of [
      "components/home/hero-dock.tsx",
      "components/home/trust-social-proof.tsx",
      "components/villas/location-proximity-map.tsx",
      "components/pages/about-view.tsx",
      "app/(site)/login/page.tsx",
    ]) {
      expect(read(file), file).not.toMatch(/animate-(bounce|ping|pulse)/)
    }
  })

  it("balances heading line breaks globally", () => {
    expect(read("app/globals.css")).toMatch(/h1,\s*h2,\s*h3[^{]*\{[^}]*text-wrap:\s*balance/)
  })

  it("shows the villa location on touch screens, not only on hover", () => {
    expect(read("components/villas/villa-card.tsx")).not.toContain("opacity-0 group-hover:opacity-100")
  })

  it("keeps the hit-area padding of the villa title off its line clamp", () => {
    expect(read("components/villas/villa-card.tsx")).not.toMatch(/py-2\.5 -my-2\.5[^"]*line-clamp-1/)
  })

  it("caches property photos and brand files in the browser", () => {
    const config = read("next.config.ts")
    expect(config).toMatch(/\/properties\/:path\*/)
    expect(config).toMatch(/\/brand\/:path\*/)
    expect(config).toMatch(/max-age=2592000/)
  })

  it("keeps article lines near 68 characters", () => {
    expect(read("app/(site)/blog/[slug]/page.tsx")).toContain("prose-content max-w-[68ch]")
  })
})
