import { existsSync, readFileSync, statSync } from "node:fs"
import type { Metadata } from "next"
import { describe, expect, it, vi } from "vitest"
import sharp from "sharp"
import { metadata as home } from "@/app/(site)/page"
import { metadata as homeId } from "@/app/id/page"
import { metadata as villas } from "@/app/(site)/villas/layout"
import { metadata as villasId } from "@/app/id/villas/page"
import { villaMetadata } from "@/components/pages/villa-detail-view"
import { eventDetailMetadata } from "@/components/pages/event-detail-view"
import { generateMetadata as blogMetadata } from "@/app/(site)/blog/[slug]/page"
import { DEFAULT_OG_IMAGES, SITE_CONFIG } from "@/lib/constants"
import { CURATED_VILLAS, VILLA_EVENTS } from "@/lib/data"

vi.mock("next/font/google", () => ({ Cormorant_Garamond: () => ({ variable: "" }), Inter: () => ({ variable: "" }) }))
vi.mock("@/lib/seo/villa-seo", () => ({ getVillaSeoOverride: async () => undefined }))

const detailPages = async (): Promise<[string, Metadata][]> => [
  ...(await Promise.all(
    CURATED_VILLAS.flatMap((v) => (["en", "id"] as const).map(async (l): Promise<[string, Metadata]> => [`${l} ${v.slug}`, await villaMetadata(v.slug, l)]))
  )),
  ...VILLA_EVENTS.flatMap((e) => (["en", "id"] as const).map((l): [string, Metadata] => [`${l} ${e.slug}`, eventDetailMetadata(e.slug, l)])),
]

type OgImage = { url: string; width: number; height: number }

describe("link preview images", () => {
  it("are real 1200x630 JPGs small enough for WhatsApp", async () => {
    const images = [...DEFAULT_OG_IMAGES, ...(await detailPages()).flatMap(([, m]) => m.openGraph!.images as OgImage[])]
    for (const { url, width, height } of images) {
      const file = `public${url.replace(SITE_CONFIG.baseUrl, "")}`
      expect(existsSync(file), file).toBe(true)
      const real = await sharp(file).metadata()
      expect([file, real.format, real.width, real.height]).toEqual([file, "jpeg", width, height])
      expect([width, height]).toEqual([1200, 630])
      expect(statSync(file).size, file).toBeLessThan(300_000)
    }
  })

  // Article photos are 700 KB+ originals; the image optimizer sends crawlers a 1200px version.
  it("sends article photos resized and claims no size it does not know", async () => {
    const m = await blogMetadata({ params: Promise.resolve({ slug: "airbnb-villa-property-management-jakarta-owner-guide" }) })
    const [image] = m.openGraph!.images as OgImage[]
    expect(image.url).toMatch(/^https:\/\/www\.kinghousemanagement\.com\/_next\/image\?url=%2Fproperties%2F.+&w=1200&q=75$/)
    expect(image.width).toBeUndefined()
    expect(m.twitter!.images).toEqual([image.url])
  })
})

describe("search result titles and descriptions", () => {
  it("fit in a Google result and never stop mid-word", async () => {
    const pages: [string, Metadata][] = [["/", home], ["/id", homeId], ["/villas", villas], ["/id/villas", villasId], ...(await detailPages())]
    const bad = pages.flatMap(([name, m]) => {
      const title = (m.title as { absolute: string }).absolute
      const description = m.description!
      return [
        title.length > 60 && `${name} title ${title.length}`,
        description.length > 160 && `${name} description ${description.length}`,
        !/[.!?]$/.test(description) && `${name} description is cut: "${description.slice(-25)}"`,
        /best rate|guarantee/i.test(description) && `${name} promises a rate`,
      ].filter(Boolean)
    })
    expect(bad).toEqual([])
  })
})

it("does not tell Google about a site search that does not exist", () => {
  expect(readFileSync("components/layout/root-document.tsx", "utf8").includes("SearchAction")).toBe(false)
})
