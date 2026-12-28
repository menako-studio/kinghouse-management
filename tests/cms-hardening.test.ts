import { describe, it, expect, afterEach, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"
import { SESSION_COOKIE_NAME, SESSION_MAX_AGE, signAdminSessionToken, verifyAdminSessionToken } from "@/lib/auth"
import { checkSharedRateLimit } from "@/lib/security/rate-limiter"
import { BlogWriteSchema } from "@/lib/validations"

const admin = { id: "admin-test", email: "info@kinghousemanagement.com", name: "Test", role: "admin" as const }

describe("admin session lifetime and revocation", () => {
  afterEach(() => vi.unstubAllEnvs())

  it("expires after 12 hours, not 7 days", async () => {
    expect(SESSION_MAX_AGE).toBe(12 * 60 * 60)
    const payload = await verifyAdminSessionToken(await signAdminSessionToken(admin))
    expect(payload!.exp - payload!.iat).toBe(SESSION_MAX_AGE)
  })

  it("is rejected everywhere once AUTH_SESSION_VERSION changes", async () => {
    const token = await signAdminSessionToken(admin)
    expect(await verifyAdminSessionToken(token)).not.toBeNull()
    vi.stubEnv("AUTH_SESSION_VERSION", "2")
    expect(await verifyAdminSessionToken(token)).toBeNull()
    // a token issued under the new version works again
    expect(await verifyAdminSessionToken(await signAdminSessionToken(admin))).not.toBeNull()
  })
})

describe("shared rate limiter", () => {
  it("still limits per instance when Supabase is not configured", async () => {
    const key = `test:${Math.random()}`
    expect((await checkSharedRateLimit(key, 2, 5000)).success).toBe(true)
    expect((await checkSharedRateLimit(key, 2, 5000)).success).toBe(true)
    expect((await checkSharedRateLimit(key, 2, 5000)).success).toBe(false)
  })
})

describe("login route", () => {
  const login = async (headers: Record<string, string>, body: unknown = { email: "info@kinghousemanagement.com", password: "wrong-password" }) => {
    const { POST } = await import("@/app/api/auth/login/route")
    return POST(new NextRequest("http://localhost/api/auth/login", { method: "POST", headers: { host: "localhost", "content-type": "application/json", ...headers }, body: JSON.stringify(body) }))
  }

  it("refuses a cross-site Origin (login CSRF)", async () => {
    expect((await login({ origin: "https://evil.example", "x-forwarded-for": "203.0.113.1" })).status).toBe(403)
  })

  it("does not tell the caller how many attempts are left", async () => {
    const res = await login({ origin: "http://localhost", "x-forwarded-for": "203.0.113.2" })
    expect(res.status).toBe(401)
    expect(JSON.stringify(await res.json())).not.toMatch(/sisa|remaining/i)
  })

  it("answers 429 with Retry-After after 5 failures from one IP", async () => {
    const h = { origin: "http://localhost", "x-forwarded-for": "203.0.113.3" }
    for (let i = 0; i < 5; i++) expect((await login(h)).status).toBe(401)
    const blocked = await login(h)
    expect(blocked.status).toBe(429)
    expect(Number(blocked.headers.get("retry-after"))).toBeGreaterThan(0)
  })

  it("malformed requests from outside do not use up the shared account limit", async () => {
    vi.resetModules()
    for (let i = 0; i < 310; i++) {
      const res = await login({ origin: "http://localhost", "x-forwarded-for": `198.18.${i >> 8}.${i & 255}` }, {})
      expect(res.status).toBe(400)
    }
    expect((await login({ origin: "http://localhost", "x-forwarded-for": "203.0.113.4" })).status).toBe(401)
  })

  it("one outside IP cannot lock the admin out, but a distributed attack is still stopped and logged", async () => {
    vi.resetModules()
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const statuses: number[] = []
    for (let i = 0; i < 301; i++) {
      statuses.push((await login({ origin: "http://localhost", "x-forwarded-for": `198.19.${i >> 8}.${i & 255}` })).status)
    }
    // One IP gets at most 5 tries a minute, so 50 in the 10-minute window.
    expect(statuses.slice(0, 50)).toEqual(Array(50).fill(401))
    expect(statuses[300]).toBe(429)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("[auth]"))
    warn.mockRestore()
  })
})

describe("database write failures are not reported as success", () => {
  beforeEach(() => vi.resetModules())
  afterEach(() => vi.doUnmock("@/lib/supabase/server"))

  const failingDb = () =>
    vi.doMock("@/lib/supabase/server", () => ({
      getSupabaseServerClient: () => ({
        from: () => ({
          insert: async () => ({ error: { message: "duplicate key" } }),
          delete: () => ({ eq: async () => ({ error: { message: "boom" } }) }),
        }),
      }),
    }))

  const adminReq = async (url: string, method: string, body?: unknown) => {
    const { SESSION_COOKIE_NAME: cookie, signAdminSessionToken: sign } = await import("@/lib/auth")
    return new NextRequest(`http://localhost${url}`, {
      method,
      headers: { cookie: `${cookie}=${await sign(admin)}`, "content-type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  it("reservation insert answers 502 instead of saving to instance memory", async () => {
    failingDb()
    const { POST } = await import("@/app/api/erp/reservations/route")
    const res = await POST(
      await adminReq("/api/erp/reservations", "POST", {
        propertyId: "versatile-house-jagakarsa", propertyName: "Versatile House", guestName: "Test Guest", channel: "Walk-in",
        checkIn: "2027-01-10", checkOut: "2027-01-12", nights: 2, guests: 2, grossPayoutIdr: 2000000,
      })
    )
    expect(res.status).toBe(502)
  })

  it("expense insert and delete answer 502 when the database refuses", async () => {
    failingDb()
    const { POST, DELETE } = await import("@/app/api/erp/expenses/route")
    const created = await POST(
      await adminReq("/api/erp/expenses", "POST", {
        propertyId: "p1", propertyName: "Villa", category: "PLN & Utilities", description: "Listrik", amountIdr: 100000, date: "2027-01-10", recordedBy: "Admin",
      })
    )
    expect(created.status).toBe(502)
    expect((await DELETE(await adminReq("/api/erp/expenses?id=EXP-1", "DELETE"))).status).toBe(502)
  })
})

describe("blog write schema", () => {
  const ok = { title: "Judul", content: "Isi", category: "owner-tips", status: "Draft", heroImage: "/properties/x.webp", tags: ["a"] }

  it("accepts a normal article", () => {
    expect(BlogWriteSchema.safeParse(ok).success).toBe(true)
    expect(BlogWriteSchema.safeParse({ ...ok, heroImage: "https://images.unsplash.com/photo-1" }).success).toBe(true)
  })

  it.each([
    ["image on another host", { heroImage: "https://evil.example/x.png" }],
    ["protocol-relative image", { heroImage: "//evil.example/x.png" }],
    ["javascript: image", { heroImage: "javascript:alert(1)" }],
    ["unknown status", { status: "Deleted" }],
    ["category with markup", { category: "<script>" }],
    ["tags that are not strings", { tags: [{ a: 1 }] }],
    ["too many tags", { tags: Array.from({ length: 21 }, (_, i) => `t${i}`) }],
    ["oversized content", { content: "x".repeat(100_001) }],
    ["unsafe id", { id: "a,b.eq.c" }],
  ])("rejects %s", (_name, patch) => {
    expect(BlogWriteSchema.safeParse({ ...ok, ...patch }).success).toBe(false)
  })
})

describe("session cookie name stays stable", () => {
  it("is unchanged so existing logout and proxy keep working", () => {
    expect(SESSION_COOKIE_NAME).toBe("kinghouse_admin_session")
  })
})
