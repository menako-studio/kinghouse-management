import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { articleTargets } from "@/lib/seo/article-targets"
import { ownerReading, villaReading } from "@/lib/blog/event-reading"
import { BLOG_POSTS } from "@/lib/blog/posts"

const slugs = async (villa: string) => (await villaReading(villa)).map((p) => p.slug)

describe("related reading on villa pages", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it("lists guest articles that link to the villa, not owner advice", async () => {
    vi.setSystemTime(new Date("2026-12-28T12:00:00Z"))
    const jagakarsa = await slugs("versatile-house-jagakarsa")
    expect(jagakarsa).toContain("tips-staycation-villa-private-pool-jakarta-selatan")
    expect(jagakarsa).not.toContain("panduan-investasi-airbnb-jabodetabek-2026")
  })

  it("waits for the publish time", async () => {
    const ciwidey = "villa-ciwidey-rombongan-keluarga-nature-atau-putih"
    vi.setSystemTime(new Date("2027-01-03T00:00:00Z"))
    expect(await slugs("villa-nature-ciwidey")).not.toContain(ciwidey)
    vi.setSystemTime(new Date("2027-01-04T00:00:01Z"))
    expect(await slugs("villa-nature-ciwidey")).toContain(ciwidey)
  })
})

it("the owner page links the older owner guides too", async () => {
  expect((await ownerReading()).map((p) => p.slug)).toEqual(
    expect.arrayContaining([
      "airbnb-villa-property-management-jakarta-owner-guide",
      "kelola-sendiri-vs-jasa-manajemen-properti-airbnb",
      "titip-villa-properti-disewakan-partner-kinghouse",
    ])
  )
})

it("an article about Cikarang points to the villa there even without a link in its text", () => {
  const post = BLOG_POSTS.find((p) => p.slug === "cikarang-hidden-gem-investasi-airbnb")!
  expect(articleTargets(post).villas).toEqual(["skyline-luxury-orange-county-cikarang"])
})
