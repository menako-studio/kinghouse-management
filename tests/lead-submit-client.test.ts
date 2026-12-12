import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { submitLead, readThanksPayload } from "@/lib/funnel/client"

const draft = {
  target: "STAY" as const,
  name: "Dewi",
  whatsapp: "081234567890",
  email: "",
  property: "Sky House",
  checkIn: "2026-12-20",
  checkOut: "2026-12-22",
  guests: 2,
}

function respond(status: number, body: unknown) {
  return vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }))
}

describe("submitLead tells /thanks whether the lead was really recorded", () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    vi.stubGlobal("window", {
      sessionStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) },
      location: { search: "" },
      dataLayer: [],
    })
    vi.stubGlobal("document", { referrer: "", cookie: "" })
  })
  afterEach(() => vi.unstubAllGlobals())

  const submit = () => submitLead(draft as never, { language: "EN" })

  it("is stored when the API saved it", async () => {
    vi.stubGlobal("fetch", respond(201, { leadId: "KH-S-1", stored: true }))
    expect(await submit()).toMatchObject({ ok: true, stored: true, leadId: "KH-S-1" })
    expect(readThanksPayload()?.stored).toBe(true)
  })

  it.each([
    ["the API could not save it", () => respond(201, { leadId: "KH-S-2", stored: false })],
    ["the server failed", () => respond(500, {})],
    ["the network failed", () => vi.fn().mockRejectedValue(new TypeError("offline"))],
  ])("is not stored when %s, so /thanks makes WhatsApp the required step", async (_, fetchMock) => {
    vi.stubGlobal("fetch", fetchMock())
    expect(await submit()).toMatchObject({ ok: true, stored: false })
    expect(readThanksPayload()?.stored).toBe(false)
  })
})
