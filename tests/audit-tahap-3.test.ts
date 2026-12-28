import { readFileSync } from "node:fs"
import { NextRequest } from "next/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { BLOG_POSTS } from "@/lib/blog/posts"
import { ID_CONTENT } from "@/lib/i18n/content/id"

const read = (path: string) => readFileSync(path, "utf8")

describe("a failed database read is an error, never a total of Rp 0", () => {
  beforeEach(() => {
    vi.resetModules()
    vi.spyOn(console, "error").mockImplementation(() => {})
    const query: Record<string, unknown> = {}
    for (const step of ["select", "order", "or", "eq", "ilike"]) query[step] = () => query
    query.then = (done: (r: unknown) => void) => done({ data: null, error: { message: "timeout" } })
    vi.doMock("@/lib/supabase/server", () => ({ getSupabaseServerClient: () => ({ from: () => query }) }))
  })
  afterEach(() => {
    vi.doUnmock("@/lib/supabase/server")
    vi.restoreAllMocks()
  })

  it.each(["expenses", "reservations"])("%s", async (name) => {
    const { SESSION_COOKIE_NAME, signAdminSessionToken } = await import("@/lib/auth")
    const token = await signAdminSessionToken({ id: "1", email: "admin@example.com", name: "Admin", role: "admin" } as never)
    const { GET } = await import(`@/app/api/erp/${name}/route`)
    const res = await GET(new NextRequest(`http://localhost/api/erp/${name}`, { headers: { cookie: `${SESSION_COOKIE_NAME}=${token}` } }))
    expect(res.status).toBe(502)
    expect(await res.json()).not.toHaveProperty(name)
  })
})

it("Google Tag Manager only loads when a container is configured", async () => {
  vi.stubEnv("NEXT_PUBLIC_GTM_ID", undefined)
  vi.resetModules()
  expect((await import("@/lib/analytics")).GTM_ID).toBe("")
  vi.unstubAllEnvs()
})

it("a filter change is not a page view", () => {
  expect(read("components/analytics/page-view-tracker.tsx").includes("useSearchParams")).toBe(false)
})

it("each owner service button names its service", () => {
  expect(read("components/owner/owner-service-cards.tsx").includes('tc("Choose {service}"')).toBe(true)
  expect(ID_CONTENT["Choose {service}"]).toBe("Pilih {service}")
})

it("capacity is written as a maximum, not a minimum", () => {
  for (const file of ["lib/data.ts", "components/home/featured-stays.tsx", "components/villas/villa-catalog.tsx", "components/pages/villa-detail-view.tsx"]) {
    expect(/1[25]\+ (guests|tamu)/i.test(read(file)), file).toBe(false)
  }
  expect(ID_CONTENT["Up to 15 guests"]).toBeTruthy()
  expect(ID_CONTENT["Up to 12 guests"]).toBeTruthy()
})

it.each(["maksimalkan-pendapatan-airbnb-jagakarsa", "cikarang-hidden-gem-investasi-airbnb", "tangerang-vs-bsd-city-roi-airbnb"])(
  "%s shows the area, not a foreign city",
  (slug) => {
    expect(BLOG_POSTS.find((p) => p.slug === slug)!.heroImage).toMatch(/^\/properties\//)
  }
)

describe("names screen readers and voice control can use", () => {
  it("the date button is read with the chosen dates", () => {
    expect(read("components/ui/date-range-picker.tsx").includes("`${labelledBy} ${reactId}-v`")).toBe(true)
  })

  it("table regions do not repeat the name of their section", () => {
    for (const file of ["app/(site)/dashboard/seo/page.tsx", "app/(site)/dashboard/seo/[slug]/page.tsx"]) {
      expect(/role="region" aria-labelledby/.test(read(file)), file).toBe(false)
    }
  })
})
