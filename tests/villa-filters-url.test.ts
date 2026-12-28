import { describe, expect, it } from "vitest"
import { parseVillaSearch, VILLA_TYPES, villaSearchUrl } from "@/lib/villas/search"
import { CURATED_VILLAS } from "@/lib/data"

const all = { area: "bandung", guests: 10, checkIn: "2027-02-01", checkOut: "2027-02-03", propertyTypes: ["up-to-4", "events"], sort: "price-asc" as const, query: "ciwidey & co" }

describe("villa filters live in the URL", () => {
  it("comes back from a refresh exactly as it was", () => {
    expect(parseVillaSearch(villaSearchUrl("", all))).toEqual(all)
  })

  it("leaves no query behind when nothing is filtered", () => {
    expect(villaSearchUrl("?area=bandung&guests=4&bedrooms=5", { propertyTypes: [] })).toBe("")
  })

  it("keeps campaign tags and replaces the menu's bedrooms link", () => {
    const url = new URLSearchParams(villaSearchUrl("?utm_source=ig&bedrooms=4", { propertyTypes: ["5-plus"] }))
    expect(Object.fromEntries(url)).toEqual({ utm_source: "ig", type: "5-plus" })
  })

  it("drops unknown types and sort orders", () => {
    expect(parseVillaSearch("?type=castle,apartment&sort=random")).toEqual({ propertyTypes: ["apartment"] })
  })
})

it("the villa filters count villas, not apartments or rooms", () => {
  const slugs = (type: string) => CURATED_VILLAS.filter(VILLA_TYPES[type]).map((v) => v.slug)
  expect(slugs("up-to-4").sort()).toEqual(["santorini-private-pool-bandung", "villa-nature-ciwidey", "villa-putih-ciwidey"])
  expect(slugs("5-plus")).toEqual(["versatile-house-jagakarsa"])
  expect(slugs("apartment")).toEqual(["skyline-luxury-orange-county-cikarang"])
})
