import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { parseIcalString } from "@/lib/ical/parser"
import { syncPropertyIcal } from "@/lib/ical/sync"
import { getReservationsStore, setReservationsStore } from "@/lib/erp/store"
import type { ChannelType, Reservation } from "@/lib/erp/types"

const SLUG = "versatile-house-jagakarsa"
const STAY = "https://www.airbnb.com/calendar/ical/1.ics"
const EVENT = "https://www.airbnb.com/calendar/ical/2.ics"

type Ev = [uid: string, start: string, end: string, summary?: string]
const ics = (...events: Ev[]) =>
  [
    "BEGIN:VCALENDAR",
    ...events.flatMap(([uid, start, end, summary = "Reserved"]) => [
      "BEGIN:VEVENT",
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      `UID:${uid}`,
      `SUMMARY:${summary}`,
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ].join("\r\n")

const sync = (url: string, body: string, channel?: ChannelType) => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(body, { status: 200 })))
  return syncPropertyIcal(SLUG, url, channel)
}
const summary = () => getReservationsStore().map((r) => `${r.checkIn} ${r.status}`).sort()

const A: Ev = ["1418fb94e984-aaaaaaaa@airbnb.com", "20261228", "20270103"]
const B: Ev = ["1418fb94e984-bbbbbbbb@airbnb.com", "20270125", "20270129"]
const BLOCK: Ev = ["7f662ec65913-cccccccc@airbnb.com", "20270117", "20270118", "Airbnb (Not available)"]

describe("iCal sync mirrors the OTA calendar", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2026-12-24T03:00:00Z"), toFake: ["Date"] })
    setReservationsStore([])
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    setReservationsStore([])
  })

  it("does not duplicate a booking when the feed order changes", async () => {
    await sync(STAY, ics(A, B))
    await sync(STAY, ics(BLOCK, B, A))
    expect(summary()).toEqual(["2026-12-28 Confirmed", "2027-01-17 Blocked", "2027-01-25 Confirmed"])
  })

  it("cancels a booking and drops a block that Airbnb no longer lists", async () => {
    await sync(STAY, ics(A, B, BLOCK))
    await sync(STAY, ics(A))
    expect(summary()).toEqual(["2026-12-28 Confirmed", "2027-01-25 Cancelled"])
    await sync(STAY, ics(A, B))
    expect(summary()).toEqual(["2026-12-28 Confirmed", "2027-01-25 Confirmed"])
  })

  it("clears the last booking when the feed becomes empty", async () => {
    await sync(STAY, ics(B))
    await sync(STAY, ics())
    expect(summary()).toEqual(["2027-01-25 Cancelled"])
  })

  it("keeps stays that already started, other feeds and manual bookings", async () => {
    await sync(STAY, ics(["past@airbnb.com", "20261201", "20261205"], ["now@airbnb.com", "20261223", "20261226"], B))
    await sync(EVENT, ics(["event@airbnb.com", "20270201", "20270202"]))
    const manual: Reservation = { ...getReservationsStore()[0], id: "RES-1", checkIn: "2027-02-10", checkOut: "2027-02-12" }
    setReservationsStore([...getReservationsStore(), manual])
    await sync(STAY, ics(B))
    expect(summary()).toEqual([
      "2026-12-01 Confirmed",
      "2026-12-23 Confirmed",
      "2027-01-25 Confirmed",
      "2027-02-01 Confirmed",
      "2027-02-10 Confirmed",
    ])
  })

  it("changes nothing when the feed cannot be read", async () => {
    await sync(STAY, ics(B))
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 500 })))
    await syncPropertyIcal(SLUG, STAY)
    expect(summary()).toEqual(["2027-01-25 Confirmed"])
  })

  it("counts Booking.com's 'CLOSED - Not available' as a booking, since it labels guest stays that way", async () => {
    const r = await sync("https://ical.booking.com/v1/export?t=x", ics(["b@booking.com", "20270201", "20270203", "CLOSED - Not available"]), "Booking.com")
    expect(r.reservations[0]).toMatchObject({ status: "Confirmed", channel: "Booking.com", guestName: "Tamu Booking.com" })
  })
})

describe("iCal sync persists the same result to Supabase", () => {
  afterEach(() => {
    vi.doUnmock("@/lib/supabase/server")
    vi.resetModules()
    vi.useRealTimers()
    vi.unstubAllGlobals()
    setReservationsStore([])
  })

  it("cancels missing bookings and deletes missing blocks of this feed only", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-24T03:00:00Z"), toFake: ["Date"] })
    const calls: unknown[] = []
    let prefix = ""
    const from = () => ({
      upsert: async (rows: { id: string }[]) => (calls.push(["upsert", rows.length]), { error: null }),
      select: () => ({
        like: (_c: string, pattern: string) => {
          prefix = pattern
          const base = pattern.replace("%", "")
          return {
            gt: async () => ({
              data: [
                { id: `${base}old-booking`, check_in: "2027-01-25", check_out: "2027-01-29", status: "Confirmed" },
                { id: `${base}old-block`, check_in: "2027-01-17", check_out: "2027-01-18", status: "Blocked" },
                { id: `${base}staying`, check_in: "2026-12-23", check_out: "2026-12-26", status: "Confirmed" },
              ],
              error: null,
            }),
          }
        },
      }),
      update: (v: unknown) => ({ in: async (_c: string, ids: string[]) => (calls.push(["update", v, ids]), { error: null }) }),
      delete: () => ({ in: async (_c: string, ids: string[]) => (calls.push(["delete", ids]), { error: null }) }),
    })
    vi.resetModules()
    vi.doMock("@/lib/supabase/server", () => ({ isSupabaseConfigured: true, getSupabaseServerClient: () => ({ from }) }))
    vi.stubGlobal("fetch", vi.fn(async () => new Response(ics(A), { status: 200 })))
    const { syncPropertyIcal: syncWithDb } = await import("@/lib/ical/sync")

    const r = await syncWithDb(SLUG, STAY)
    const base = prefix.replace("%", "")
    expect(base).toMatch(/^SYNC-villa-1-.+-$/)
    expect(r.warning).toBeUndefined()
    expect(calls).toEqual([
      ["upsert", 1],
      ["update", { status: "Cancelled" }, [`${base}old-booking`]],
      ["delete", [`${base}old-block`]],
    ])
  })
})

describe("configured feeds", () => {
  afterEach(() => vi.unstubAllEnvs())

  it("adds Booking.com and both Agoda units once their env vars are set", async () => {
    const load = async () => {
      vi.resetModules()
      const { getVillaIcalFeeds } = await import("@/lib/ical/feeds")
      return getVillaIcalFeeds(SLUG).map((f) => f.channel)
    }
    for (const name of ["BOOKING_ICAL_VERSATILE", "AGODA_ICAL_VERSATILE_1", "AGODA_ICAL_VERSATILE_2"]) vi.stubEnv(name, "")
    expect(await load()).toEqual(["Airbnb", "Airbnb"])
    vi.stubEnv("BOOKING_ICAL_VERSATILE", "https://ical.booking.com/v1/export?t=x")
    vi.stubEnv("AGODA_ICAL_VERSATILE_1", "https://portal.agoda.com/a")
    vi.stubEnv("AGODA_ICAL_VERSATILE_2", "https://portal.agoda.com/b")
    expect(await load()).toEqual(["Airbnb", "Airbnb", "Booking.com", "Agoda", "Agoda"])
  })
})

describe("iCal parser", () => {
  it("joins folded lines (RFC 5545), so the Airbnb booking code survives", () => {
    const [e] = parseIcalString(
      "BEGIN:VEVENT\r\nDTSTART;VALUE=DATE:20261228\r\nDTEND;VALUE=DATE:20270103\r\nUID:x@airbnb.com\r\nDESCRIPTION:Reservation URL: https://www.airbnb.com/hosting/reservations/de\r\n tails/HMTEST1234\\nPhone Number (Last 4 Digits): 1234\r\nEND:VEVENT"
    )
    expect(e.description).toContain("details/HMTEST1234")
    expect(e.description).toContain("1234")
  })
})
