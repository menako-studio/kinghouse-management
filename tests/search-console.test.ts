import { generateKeyPairSync, createVerify } from "node:crypto"
import { afterEach, describe, expect, it, vi } from "vitest"
import { fetchSearchConsole, pageKey, signedJwt, summarizeRows, type SearchConsoleData } from "@/lib/google/search-console"
import { villaPerformance } from "@/lib/seo/villa-performance"
import type { BlogPost } from "@/lib/types"

const { privateKey, publicKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
  publicKeyEncoding: { type: "spki", format: "pem" },
})
const account = { client_email: "cms@example.iam.gserviceaccount.com", private_key: privateKey }
const SITE = "https://www.kinghousemanagement.com"
const VERSATILE = "/locations/jagakarsa/villas/versatile-house-jagakarsa"

const day = (page: string, date: string, clicks: number, impressions: number, position: number) => ({
  keys: [SITE + page, date],
  clicks,
  impressions,
  position,
})
const query = (page: string, q: string, clicks: number, impressions: number, position: number) => ({
  keys: [SITE + page, q],
  clicks,
  impressions,
  position,
})

const post = (slug: string, over: Partial<BlogPost> = {}) =>
  ({
    slug,
    title: slug,
    category: "villa-guides",
    status: "Published",
    publishedAt: "2026-01-01",
    content: "Lihat [villa](/villas/versatile-house-jagakarsa).",
    seoKeywords: [],
    tags: [],
    ...over,
  }) as unknown as BlogPost

afterEach(() => vi.unstubAllGlobals())

describe("pageKey", () => {
  it("counts the English, Indonesian and old addresses of a page as one page", () => {
    expect(pageKey(SITE + VERSATILE)).toBe("/villas/versatile-house-jagakarsa")
    expect(pageKey(`${SITE}/id${VERSATILE}`)).toBe("/villas/versatile-house-jagakarsa")
    expect(pageKey(`${SITE}/villas/versatile-house-jagakarsa/`)).toBe("/villas/versatile-house-jagakarsa")
    expect(pageKey(`${SITE}/id`)).toBe("/")
    expect(pageKey(`${SITE}/blog/ideas#harga`)).toBe("/blog/ideas")
  })
})

describe("summarizeRows", () => {
  const data = summarizeRows(
    [
      day("/blog/a", "2026-12-22", 2, 10, 4), // latest day: last week
      day("/id/blog/a", "2026-12-16", 1, 30, 8), // still the last week
      day("/blog/a", "2026-12-15", 1, 5, 2), // the week before
      day("/blog/a", "2026-09-23", 1, 5, 2), // first day of the 13 weeks
      day("/blog/a", "2026-09-22", 7, 70, 3), // last day of the 13 weeks before
      day("/blog/a", "2026-06-23", 9, 90, 3), // older than both periods
    ],
    []
  )

  it("ends the period on the last day Google has reported", () => {
    expect([data.start, data.end]).toEqual(["2026-09-23", "2026-12-22"])
  })

  it("puts every day in its week and keeps the earlier 13 weeks apart", () => {
    const [page] = data.pages
    expect(page.weeks).toHaveLength(13)
    expect(page.weeks[12]).toEqual({ clicks: 3, impressions: 40 })
    expect(page.weeks[11]).toEqual({ clicks: 1, impressions: 5 })
    expect(page.weeks[0]).toEqual({ clicks: 1, impressions: 5 })
    expect(page.previous).toEqual({ clicks: 7, impressions: 70 })
  })

  it("weighs the position by impressions", () => {
    // (10*4 + 30*8 + 5*2 + 5*2) / 50
    expect(data.pages[0].position).toBeCloseTo(6)
  })
})

describe("villaPerformance", () => {
  const data: SearchConsoleData = summarizeRows(
    [
      day(VERSATILE, "2026-12-22", 5, 100, 6),
      day("/events/garden-wedding-jagakarsa", "2026-12-22", 2, 20, 10),
      day("/blog/guest", "2026-12-22", 3, 30, 8),
      day("/blog/for-owners", "2026-12-22", 50, 500, 1),
      day("/", "2026-12-22", 90, 900, 1),
    ],
    [
      query(VERSATILE, "villa jagakarsa", 1, 30, 7),
      query("/blog/guest", "villa jagakarsa", 1, 10, 3),
      query("/", "kinghouse", 40, 400, 2),
    ]
  )
  const posts = [
    post("guest"),
    post("guest-no-data"),
    post("later", { publishedAt: "2099-01-01" }),
    post("for-owners", { category: "owner-tips", title: "Airbnb Jagakarsa" } as Partial<BlogPost>),
  ]
  const perf = villaPerformance("versatile-house-jagakarsa", data, posts)

  it("adds up the villa page, its events and its live guest articles, and nothing else", () => {
    expect(perf.clicks).toBe(10)
    expect(perf.impressions).toBe(150)
    expect(perf.pages.some((p) => p.path === "/blog/for-owners" || p.path === "/blog/later")).toBe(false)
  })

  it("lists a live article Google has not shown yet, with no position", () => {
    expect(perf.pages.find((p) => p.path === "/blog/guest-no-data")).toMatchObject({ clicks: 0, impressions: 0, position: null })
  })

  it("merges a search term across the villa's pages and leaves out other pages' terms", () => {
    expect(perf.queries).toEqual([{ query: "villa jagakarsa", clicks: 2, impressions: 40, position: 6 }])
  })
})

describe("signing in to Google", () => {
  it("signs a read-only request with the account's key", () => {
    const [head, claims, signature] = signedJwt(account, 1_700_000_000).split(".")
    expect(createVerify("RSA-SHA256").update(`${head}.${claims}`).verify(publicKey, signature, "base64url")).toBe(true)
    expect(JSON.parse(Buffer.from(claims, "base64url").toString())).toEqual({
      iss: account.client_email,
      scope: "https://www.googleapis.com/auth/webmasters.readonly",
      aud: "https://oauth2.googleapis.com/token",
      iat: 1_700_000_000,
      exp: 1_700_003_600,
    })
  })

  it("reads on when Google fills a page of 25,000 rows", async () => {
    const full = Array.from({ length: 25_000 }, () => day("/blog/a", "2026-12-22", 0, 1, 1))
    const starts: number[] = []
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      if (url.includes("/token")) return Response.json({ access_token: "t" })
      const body = JSON.parse(String(init.body))
      if (body.dimensions[1] === "query") return Response.json({})
      starts.push(body.startRow)
      return Response.json({ rows: body.startRow === 0 ? full : [day("/blog/a", "2026-12-22", 0, 1, 1)] })
    })
    const data = await fetchSearchConsole(account)
    expect(starts).toEqual([0, 25_000])
    expect(data.pages[0].weeks[12].impressions).toBe(25_001)
  })

  it("says the account lacks access when Google answers 403", async () => {
    vi.stubGlobal("fetch", async (url: string) =>
      url.includes("/token") ? Response.json({ access_token: "t" }) : new Response("{}", { status: 403 })
    )
    await expect(fetchSearchConsole(account)).rejects.toThrow(/izin/)
  })
})
