import "server-only"

// Private OTA calendar feeds (booked dates). Owner decision (03d863c): the Airbnb
// tokens stay in the repository, so they live here, never in lib/data.ts, which is
// bundled into public pages. "server-only" fails the build if a client module imports this.
export interface VillaIcalFeeds {
  airbnb?: string
  airbnbEvent?: string
  agoda?: string
}

const FEEDS: Record<string, VillaIcalFeeds> = {
  "versatile-house-jagakarsa": {
    airbnb: process.env.AIRBNB_ICAL_VERSATILE_STAY || "https://www.airbnb.com/calendar/ical/45834267.ics?t=79bf0763f91b42bab99d46765c2bc64b",
    airbnbEvent: process.env.AIRBNB_ICAL_VERSATILE_EVENTS || "https://www.airbnb.com/calendar/ical/1172798010727828525.ics?t=9688f0b50b1d4ddc9ab128b33cfc1e44",
  },
  "sky-house-tangerang": {
    airbnb: process.env.AIRBNB_ICAL_SKYHOUSE_TANGERANG || "https://www.airbnb.com/calendar/ical/1325106294978348497.ics?t=2588041978df48fc81d21dbf1d690cee",
  },
  "skyline-luxury-orange-county-cikarang": {
    airbnb: process.env.AIRBNB_ICAL_SKYLINE_CIKARANG || "https://www.airbnb.com/calendar/ical/1691723711820833674.ics?t=e3300f11899546bebe679aa7570e8f5d",
  },
}

export function getVillaIcalFeedConfig(slug: string): VillaIcalFeeds {
  return FEEDS[slug] ?? {}
}
