import "server-only"
import type { ChannelType } from "@/lib/erp/types"

// Private OTA calendar feeds (booked dates). Owner decision (03d863c): the Airbnb
// tokens stay in the repository, so they live here, never in lib/data.ts, which is
// bundled into public pages. "server-only" fails the build if a client module imports this.
// Booking.com and Agoda links come from the environment only: this repository is public.
export interface VillaIcalFeed {
  /** Part of every synced reservation id: never rename, or the next sync re-imports the feed. */
  key: string
  channel: ChannelType
  url: string
  label?: string
}

const FEEDS: Record<string, (Omit<VillaIcalFeed, "url"> & { url?: string })[]> = {
  "versatile-house-jagakarsa": [
    { key: "airbnb", channel: "Airbnb", url: process.env.AIRBNB_ICAL_VERSATILE_STAY || "https://www.airbnb.com/calendar/ical/45834267.ics?t=79bf0763f91b42bab99d46765c2bc64b" },
    { key: "airbnbevent", channel: "Airbnb", label: "Event Listing", url: process.env.AIRBNB_ICAL_VERSATILE_EVENTS || "https://www.airbnb.com/calendar/ical/1172798010727828525.ics?t=9688f0b50b1d4ddc9ab128b33cfc1e44" },
    { key: "booking", channel: "Booking.com", url: process.env.BOOKING_ICAL_VERSATILE },
    // Agoda lists this house as two units; a booking on either one fills it.
    { key: "agoda1", channel: "Agoda", label: "Unit 1", url: process.env.AGODA_ICAL_VERSATILE_1 },
    { key: "agoda2", channel: "Agoda", label: "Unit 2", url: process.env.AGODA_ICAL_VERSATILE_2 },
  ],
  "sky-house-tangerang": [
    { key: "airbnb", channel: "Airbnb", url: process.env.AIRBNB_ICAL_SKYHOUSE_TANGERANG || "https://www.airbnb.com/calendar/ical/1325106294978348497.ics?t=2588041978df48fc81d21dbf1d690cee" },
    { key: "booking", channel: "Booking.com", url: process.env.BOOKING_ICAL_SKYHOUSE_TANGERANG },
    { key: "agoda", channel: "Agoda", url: process.env.AGODA_ICAL_SKYHOUSE_TANGERANG },
  ],
  "skyline-luxury-orange-county-cikarang": [
    { key: "airbnb", channel: "Airbnb", url: process.env.AIRBNB_ICAL_SKYLINE_CIKARANG || "https://www.airbnb.com/calendar/ical/1691723711820833674.ics?t=e3300f11899546bebe679aa7570e8f5d" },
    { key: "agoda", channel: "Agoda", url: process.env.AGODA_ICAL_SKYLINE_CIKARANG },
  ],
}

/** Feeds of a villa that have a URL. */
export function getVillaIcalFeeds(slug: string): VillaIcalFeed[] {
  return (FEEDS[slug] ?? []).filter((f): f is VillaIcalFeed => Boolean(f.url))
}
