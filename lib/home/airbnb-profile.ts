// Snapshot of the public Airbnb host profile, copied word for word from the profile page.
// Airbnb's terms do not allow scraping at request time, so the homepage reads this file instead.
// To refresh: open AIRBNB_PROFILE.url, copy the numbers and the newest reviews, and update `capturedAt`.

export const AIRBNB_PROFILE = {
  url: "https://www.airbnb.com/users/profile/1470743715397835749",
  capturedAt: "2026-12-18",
  reviewCount: 18,
  rating: 4.5,
  yearsHosting: 1,
} as const

export interface AirbnbReview {
  id: string
  name: string
  /** Hometown as Airbnb shows it; some guests have none. */
  place?: string
  /** Month of the review, `YYYY-MM`. Airbnb only shows "x days ago", so this is the capture month. */
  month: string
  text: string
  /** Language of `text` when it is not English. */
  lang?: "id"
}

export const AIRBNB_REVIEWS: AirbnbReview[] = [
  {
    id: "maya",
    name: "Maya",
    place: "Jakarta",
    month: "2026-12",
    text: "Amazing stay! Everything was perfect, from the cleanliness and comfort of the room to the excellent hospitality. The staff were so kind and attentive. Truly a pleasant experience. Would definitely stay here again!",
  },
  {
    id: "arya",
    name: "Arya",
    month: "2026-12",
    text: "The apartment was comfortable, clean, the check in process was smooth n communication w the host was great. Overall it was a lovely experience, I'd totally stay here again.",
  },
  {
    id: "merry",
    name: "Merry",
    month: "2026-12",
    text: "a wonderful stay! The place was clean, comfortable, and exactly as described",
  },
  {
    id: "eki-putri",
    name: "Eki Putri",
    month: "2026-12",
    text: "Helpful host, comfort place",
  },
  {
    id: "meirina",
    name: "Meirina",
    place: "Banten",
    month: "2026-12",
    text: "penginapan yg recomended dengan harga yg sangat terjangkau",
    lang: "id",
  },
]
