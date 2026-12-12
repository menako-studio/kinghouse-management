import { CURATED_VILLAS } from "@/lib/data"

const idr = (n: number) => `Rp ${n.toLocaleString("id-ID")}`

/** schema.org `priceRange` for one property, from the same rate the page and Offer use. */
export function nightlyPriceRange(slug: string): string | undefined {
  const villa = CURATED_VILLAS.find((v) => v.slug === slug)
  return villa && !villa.priceOnRequest ? `${idr(villa.price.idr)} / night` : undefined
}

/** Cheapest to dearest published nightly rate; villas priced on request are left out. */
export function siteNightlyPriceRange(): string {
  const rates = CURATED_VILLAS.filter((v) => !v.priceOnRequest).map((v) => v.price.idr)
  return `${idr(Math.min(...rates))} - ${idr(Math.max(...rates))} / night`
}
