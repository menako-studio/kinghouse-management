import { describe, it, expect } from "vitest"
import { parseVillaSearch } from "@/lib/villas/search"

describe("/villas reads the search it was sent", () => {
  it("takes area, guests and dates from the home search bar", () => {
    expect(parseVillaSearch("?area=jagakarsa&guests=6&checkIn=2026-12-20&checkOut=2026-12-23")).toEqual({
      area: "jagakarsa",
      guests: 6,
      checkIn: "2026-12-20",
      checkOut: "2026-12-23",
      propertyTypes: [],
    })
  })

  it("maps the mega menu bedroom links to the matching property-type filter", () => {
    expect(parseVillaSearch("?bedrooms=4").propertyTypes).toEqual(["up-to-4"])
    expect(parseVillaSearch("?bedrooms=5").propertyTypes).toEqual(["5-plus"])
  })

  it("ignores malformed values instead of filtering everything out", () => {
    expect(parseVillaSearch("?guests=abc&checkIn=tomorrow&checkOut=2026-12-01&bedrooms=9")).toEqual({ propertyTypes: [] })
    // checkOut must come after checkIn
    expect(parseVillaSearch("?checkIn=2026-12-20&checkOut=2026-12-19")).toEqual({ checkIn: "2026-12-20", propertyTypes: [] })
  })
})
