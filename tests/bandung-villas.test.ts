import { createHash } from "node:crypto"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { CURATED_VILLAS } from "@/lib/data"
import { MANAGED_AREAS } from "@/lib/constants"
import { findVillaBySlug } from "@/lib/erp/villa-reservations"
import { generateVacationRentalSchema } from "@/lib/utils"
import { toVillaCardData } from "@/lib/types"
import { ID_CONTENT } from "@/lib/i18n/content/id"

const santorini = CURATED_VILLAS.find((v) => v.slug === "santorini-private-pool-bandung")!
const nature = CURATED_VILLAS.find((v) => v.slug === "villa-nature-ciwidey")!
const putih = CURATED_VILLAS.find((v) => v.slug === "villa-putih-ciwidey")!

describe("Bandung villas", () => {
  it("registers both villas under the bandung area", () => {
    expect(santorini?.areaSlug).toBe("bandung")
    expect(nature?.areaSlug).toBe("bandung")
    expect(MANAGED_AREAS.map((a) => a.slug)).toContain("bandung")
  })

  it("uses unique ids and slugs across the catalog", () => {
    expect(new Set(CURATED_VILLAS.map((v) => v.id)).size).toBe(CURATED_VILLAS.length)
    expect(new Set(CURATED_VILLAS.map((v) => v.slug)).size).toBe(CURATED_VILLAS.length)
  })

  it("matches the owner's Santorini price list", () => {
    expect(santorini.price.idr).toBe(4_000_000)
    // "All in": no cleaning or service fee is added on top of the rate.
    expect(santorini.price.cleaningFeeIdr).toBe(0)
    expect(santorini.price.serviceFeePercent).toBe(0)
    expect(santorini.capacity).toMatchObject({ guests: 7, bedrooms: 3, bathrooms: 3 })
    expect(santorini.priceOnRequest).toBeFalsy()
  })

  it("matches the owner's Ciwidey details and price list", () => {
    expect(nature.capacity).toMatchObject({ guests: 15, bedrooms: 2, bathrooms: 4 })
    expect(nature.checkInTime).toBe("14:00")
    expect(nature.checkOutTime).toBe("12:00")
    expect(nature.priceOnRequest).toBeFalsy()
    expect(nature.price.idr).toBe(6_500_000)
  })

  it("matches the owner's Villa Putih details and price list", () => {
    expect(putih.capacity).toMatchObject({ guests: 12, bedrooms: 2, bathrooms: 2 })
    expect(putih.price.idr).toBe(5_500_000)
    expect(putih.checkInTime).toBe("14:00")
    expect(putih.checkOutTime).toBe("12:00")
    expect(putih.areaSlug).toBe("bandung")
  })

  it("has no Airbnb listing, so no booking path points at one", () => {
    expect(santorini.airbnbUrl).toBeUndefined()
    expect(nature.airbnbUrl).toBeUndefined()
    expect(putih.airbnbUrl).toBeUndefined()
  })

  it("ships every referenced photo", () => {
    for (const villa of [santorini, nature, putih]) {
      const urls = [villa.heroImage, ...villa.gallery.map((g) => g.url), villa.seoMeta!.ogImage!]
      for (const url of urls) {
        expect(existsSync(join(process.cwd(), "public", url)), url).toBe(true)
      }
    }
  })

  it("never reuses the same photo file across or within villas", () => {
    const seen = new Map<string, string>()
    for (const villa of [santorini, nature, putih]) {
      for (const g of villa.gallery) {
        const hash = createHash("md5").update(readFileSync(join(process.cwd(), "public", g.url))).digest("hex")
        expect(seen.get(hash), `${g.url} duplicates ${seen.get(hash)}`).toBeUndefined()
        seen.set(hash, g.url)
      }
    }
  })

  it("resolves by slug and id for iCal and reservations", () => {
    expect(findVillaBySlug("villa-5")?.slug).toBe(santorini.slug)
    expect(findVillaBySlug("villa-nature-ciwidey")?.id).toBe("villa-6")
    expect(findVillaBySlug("villa-putih-ciwidey")?.id).toBe("villa-7")
  })

  it("keeps the card payload in sync with priceOnRequest", () => {
    expect(toVillaCardData(nature).priceOnRequest).toBeFalsy()
  })

  describe("structured data", () => {
    it("publishes the offer at the owner's rate", () => {
      const schema = generateVacationRentalSchema(nature)
      expect((schema.offers as { price: number }).price).toBe(6_500_000)
      expect(schema.checkinTime).toBe("14:00")
    })

    it("falls back to the site page when there is no Airbnb URL", () => {
      const offer = generateVacationRentalSchema(santorini).offers as { url: string; price: number }
      expect(offer.price).toBe(4_000_000)
      expect(offer.url).toContain("/locations/bandung/villas/santorini-private-pool-bandung")
    })
  })

  it("translates the new UI strings into Indonesian", () => {
    for (const text of ["Contact for price", "Bandung (West Java)", "Karaoke", "Billiards", "Up to 15 guests"]) {
      expect(ID_CONTENT[text], text).toBeTruthy()
    }
  })

  it("translates the new area copy into Indonesian", () => {
    const area = MANAGED_AREAS.find((a) => a.slug === "bandung")!
    expect(ID_CONTENT[area.description]).toBeTruthy()
    expect(ID_CONTENT[area.highlight]).toBeTruthy()
    for (const villa of [santorini, nature, putih]) {
      expect(ID_CONTENT[villa.tagline], villa.name).toBeTruthy()
      expect(ID_CONTENT[villa.editorialDescription.lead], villa.name).toBeTruthy()
      for (const g of villa.gallery) expect(ID_CONTENT[g.caption], g.caption).toBeTruthy()
      for (const a of villa.amenities) expect(ID_CONTENT[a.name], a.name).toBeTruthy()
    }
  })
})
