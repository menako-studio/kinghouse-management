// What /villas is asked to show, from the home search bar (?area, ?guests, ?checkIn, ?checkOut),
// the mega menu (?bedrooms=4 / 5) and the page's own filters (?type, ?sort, ?q), which are written
// back so a refresh, the back button or a shared link keeps them. Malformed values are dropped.
import type { Villa } from "@/lib/types"

export type VillaSort = "recommended" | "price-asc" | "price-desc" | "rating"

export interface VillaSearch {
  area?: string
  guests?: number
  checkIn?: string
  checkOut?: string
  /** Values of the /villas property-type checkboxes. */
  propertyTypes: string[]
  sort?: VillaSort
  query?: string
}

const isVilla = (v: Villa) => v.propertyType === "villa" || v.propertyType === "entire-home"

export const VILLA_TYPES: Record<string, (v: Villa) => boolean> = {
  events: (v) => v.id === "villa-1" || v.capacity.bedrooms >= 4,
  "up-to-4": (v) => isVilla(v) && v.capacity.bedrooms <= 4,
  "5-plus": (v) => isVilla(v) && v.capacity.bedrooms >= 5,
  apartment: (v) => v.propertyType === "entire-apartment",
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const BEDROOM_LINKS: Record<string, string> = { "4": "up-to-4", "5": "5-plus" }
const SORTS = ["price-asc", "price-desc", "rating"]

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

  const types = params.get("type")?.split(",") ?? [BEDROOM_LINKS[params.get("bedrooms") ?? ""]]
  result.propertyTypes = types.filter((t) => Object.hasOwn(VILLA_TYPES, t))

  const sort = params.get("sort") ?? ""
  if (SORTS.includes(sort)) result.sort = sort as VillaSort

  const query = params.get("q")
  if (query) result.query = query

  return result
}

/** The query string for these filters. Parameters that are not filters, such as utm tags, stay. */
export function villaSearchUrl(current: string, filters: VillaSearch): string {
  const params = new URLSearchParams(current)
  params.delete("bedrooms")
  const values: Record<string, string | undefined> = {
    area: filters.area,
    guests: filters.guests ? String(filters.guests) : undefined,
    checkIn: filters.checkIn,
    checkOut: filters.checkOut,
    type: filters.propertyTypes.join(","),
    sort: filters.sort,
    q: filters.query,
  }
  for (const [key, value] of Object.entries(values)) {
    if (value) params.set(key, value)
    else params.delete(key)
  }
  const search = params.toString()
  return search && `?${search}`
}
