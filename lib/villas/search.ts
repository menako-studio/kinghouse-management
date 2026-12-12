// What /villas is asked to show, from the home search bar (?area, ?guests, ?checkIn, ?checkOut)
// and the mega menu (?bedrooms=4 / 5). Malformed values are dropped, never turned into filters.

export interface VillaSearch {
  area?: string
  guests?: number
  checkIn?: string
  checkOut?: string
  /** Values of the /villas property-type checkboxes. */
  propertyTypes: string[]
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const BEDROOM_LINKS: Record<string, string> = { "4": "up-to-4", "5": "5-plus" }

export function parseVillaSearch(search: string): VillaSearch {
  const params = new URLSearchParams(search)
  const result: VillaSearch = { propertyTypes: [] }

  const area = params.get("area")
  if (area) result.area = area

  const guests = Number(params.get("guests"))
  if (Number.isInteger(guests) && guests > 0) result.guests = guests

  const checkIn = params.get("checkIn") ?? ""
  const checkOut = params.get("checkOut") ?? ""
  if (ISO_DATE.test(checkIn)) {
    result.checkIn = checkIn
    if (ISO_DATE.test(checkOut) && checkOut > checkIn) result.checkOut = checkOut
  }

  const type = BEDROOM_LINKS[params.get("bedrooms") ?? ""]
  if (type) result.propertyTypes.push(type)

  return result
}
