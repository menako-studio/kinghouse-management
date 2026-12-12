import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { CURATED_VILLAS } from "@/lib/data"
import { MANAGEMENT_FEES } from "@/lib/constants"
import { generateVacationRentalSchema } from "@/lib/utils"
import { nightlyPriceRange, siteNightlyPriceRange } from "@/lib/seo/prices"

const read = (file: string) => readFileSync(file, "utf8")
const idr = (n: number) => `Rp ${n.toLocaleString("id-ID")}`

describe("Structured data agrees with the site's own data", () => {
  it("prices every villa's priceRange from its listed nightly rate", () => {
    for (const villa of CURATED_VILLAS.filter((v) => !v.priceOnRequest)) {
      expect(nightlyPriceRange(villa.slug)).toBe(`${idr(villa.price.idr)} / night`)
    }
  })

  it("spans the cheapest to the dearest published rate for the whole business, ignoring on-request villas", () => {
    const rates = CURATED_VILLAS.filter((v) => !v.priceOnRequest).map((v) => v.price.idr)
    expect(siteNightlyPriceRange()).toBe(`${idr(Math.min(...rates))} - ${idr(Math.max(...rates))} / night`)
  })

  it("has no hard-coded prices left in the organization schema", () => {
    expect(read("components/layout/root-document.tsx")).not.toMatch(/priceRange: "Rp /)
  })

  it("quotes the owner commission from MANAGEMENT_FEES", () => {
    const src = read("app/(site)/management-inquiry/layout.tsx")
    expect(src).toContain("MANAGEMENT_FEES.villaMinPercent")
    expect(src).toContain("MANAGEMENT_FEES.apartmentPercent")
    expect(src).not.toMatch(/maxPrice: "20"/)
    expect(MANAGEMENT_FEES.villaMinPercent).toBeLessThan(MANAGEMENT_FEES.apartmentPercent)
  })

  it("names Bandung as a served area, where villas are managed", () => {
    expect(read("components/layout/root-document.tsx")).toContain('name: "Bandung"')
    expect(read("app/(site)/management-inquiry/layout.tsx")).toContain('name: "Bandung"')
  })

  it("states the event capacity the events page promises (50 seated guests)", () => {
    const src = read("components/pages/events-schema.tsx")
    expect(src).toContain("maximumAttendeeCapacity: 50")
    expect(src).toContain("up to 50 seated guests")
    expect(src).not.toContain("150")
  })
})

describe("VacationRental schema", () => {
  const schema = generateVacationRentalSchema(CURATED_VILLAS[0]) as Record<string, unknown>

  it("uses the property name without the site suffix, and identifies it", () => {
    expect(schema.name).toBe(CURATED_VILLAS[0].name)
    expect(schema.identifier).toBe(CURATED_VILLAS[0].slug)
  })

  it("lists absolute image URLs", () => {
    const images = schema.image as string[]
    expect(images.length).toBeGreaterThan(0)
    for (const url of images) expect(url).toMatch(/^https?:\/\//)
  })
})

describe("FAQ markup only describes what visitors can read", () => {
  it("does not ship FAQPage markup for villa questions that the page never shows", () => {
    expect(read("components/pages/villa-detail-view.tsx")).not.toContain("FAQPage")
  })

  it("renders every answer in the server HTML of /faq (inside the accordion, hidden until opened)", () => {
    const page = read("app/(site)/faq/page.tsx")
    expect(page).not.toContain("{isOpen && (")
    expect(page).not.toMatch(/currentCategoryData\.items\.map/)
  })
})
