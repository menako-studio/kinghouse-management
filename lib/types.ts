export interface VillaAmenity {
  name: string
  category: "essentials" | "luxury" | "outdoor" | "services"
  icon: string
}

export interface NearbySpot {
  name: string
  category: "mall" | "transport" | "dining" | "landmark" | "airport" | "beach" | "cafe"
  distance: string
  travelTime: string
}

export interface SeoMeta {
  metaTitle: string
  metaDescription: string
  focusKeyword: string
  ogImage?: string
  canonicalUrl?: string
}

export interface RoomStayConfiguration {
  bedrooms: number
  maxGuests: number
  weekdayPriceIdr: number
  weekendPriceIdr: number
  peakSeasonPriceIdr: number
  extraGuestPriceIdr: number
}

export interface PeakSeasonRange {
  from: string // "MM-DD", inclusive
  to: string // "MM-DD", inclusive; may be earlier than `from` to wrap the year
}

export interface Villa {
  id: string
  name: string
  tagline: string
  slug: string
  area: string
  areaSlug: string
  location: string
  propertyType: "entire-home" | "private-room" | "entire-apartment" | "villa"
  /** Absent for villas sold directly (WhatsApp) with no Airbnb listing. */
  airbnbUrl?: string
  airbnbIcalUrl?: string
  airbnbEventUrl?: string
  airbnbEventIcalUrl?: string
  bookingComUrl?: string
  agodaUrl?: string
  agodaIcalUrl?: string
  superhost: boolean
  guestFavorite: boolean
  rating: number
  reviewsCount: number
  price: {
    usd: number
    idr: number
    cleaningFeeIdr: number
    serviceFeePercent: number
  }
  /** No published rate yet: show "contact for price" and book through WhatsApp. `price.idr` is 0. */
  priceOnRequest?: boolean
  stayConfigurations?: RoomStayConfiguration[]
  /** Recurring yearly peak-season windows ("MM-DD"); nights inside them use peakSeasonPriceIdr. */
  peakSeasonRanges?: PeakSeasonRange[]
  capacity: {
    guests: number
    bedrooms: number
    beds: number
    bathrooms: number
  }
  heroImage: string
  gallery: {
    url: string
    caption: string
    category: "exterior" | "living" | "bedroom" | "pool" | "bathroom" | "dining" | "garden" | "kitchen"
  }[]
  editorialDescription: {
    lead: string
    architecturalHighlights: string
    theSpace: string
  }
  amenities: VillaAmenity[]
  nearbySpots: NearbySpot[]
  houseRules?: string[]
  /** "HH:MM"; structured data defaults to 15:00 / 12:00 when absent. */
  checkInTime?: string
  checkOutTime?: string
  featured: boolean
  architecturalStyle: string
  seoMeta?: SeoMeta
}

/** The villa fields a card and its booking modal show — keeps client payloads small. */
export type VillaCardData = Pick<
  Villa,
  | "id"
  | "name"
  | "tagline"
  | "slug"
  | "area"
  | "areaSlug"
  | "location"
  | "airbnbUrl"
  | "agodaUrl"
  | "priceOnRequest"
  | "architecturalStyle"
  | "capacity"
  | "guestFavorite"
  | "heroImage"
  | "price"
  | "rating"
>

export function toVillaCardData(villa: Villa): VillaCardData {
  const { id, name, tagline, slug, area, areaSlug, location, airbnbUrl, agodaUrl, priceOnRequest, architecturalStyle, capacity, guestFavorite, heroImage, price, rating } = villa
  return { id, name, tagline, slug, area, areaSlug, location, airbnbUrl, agodaUrl, priceOnRequest, architecturalStyle, capacity, guestFavorite, heroImage, price, rating }
}

export interface PartnerLogo {
  name: string
  logoText: string
  badgeText?: string
}

export interface Testimonial {
  id: string
  type: "guest" | "owner"
  author: string
  roleOrLocation: string
  avatar: string
  rating: number
  quote: string
  propertyName?: string
  metricLift?: string
}

export interface ManagementTier {
  id: string
  name: string
  subtitle: string
  /** "by-property": MANAGEMENT_FEES (apartment vs villa); "on-request": quoted per property */
  feeKind: "by-property" | "on-request"
  badge?: string
  description: string
  popular?: boolean
  features: {
    title: string
    included: boolean
    highlight?: boolean
  }[]
  idealFor: string
}

/**
 * Owner case study. Money figures are not typed in by hand: they are computed
 * from the property's Airbnb earnings export (lib/earnings/airbnb-monthly.ts).
 */
export interface CaseStudy {
  id: string
  propertySlug: string
  propertyName: string
  location: string
  image: string
  summary: string
  /** Airbnb listing rating and review count, as shown on the listing. */
  rating: number
  reviewsCount: number
}

export interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  category: string
  publishedAt: string
  status?: "Published" | "Draft" | "Archived"
  seoScore?: number
  author: {
    name: string
    role: string
    avatar: string
  }
  heroImage: string
  tags: string[]
  seoKeywords: string[]
  seoTitle?: string
  metaDescription?: string
  readTime: number
  featured: boolean
  /** Article language; defaults to Indonesian. */
  language?: "id" | "en"
}


export interface EventPackage {
  name: string
  description: string
  pax?: number
  durationHours?: number
  packageType?: "half-day" | "full-day" | "full-board"
  priceIdr: number
  weekendPriceIdr?: number
  priceNote: string
  includes: string[]
}

export interface VillaEvent {
  id: string
  propertyId: string
  propertySlug: string
  propertyName: string
  title: string
  /** Keyword-focused <title>; falls back to `title`. */
  seoTitle?: string
  slug: string
  category: "wedding" | "corporate" | "birthday" | "intimate-gathering" | "wellness"
  tagline: string
  description: string
  maxCapacity: number
  heroImage: string
  gallery: string[]
  packages: EventPackage[]
  highlights: string[]
}

