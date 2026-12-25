import "server-only"
import { createSign } from "node:crypto"
import { unstable_cache } from "next/cache"

// Clicks, impressions and positions from Google Search Console, read with a service account that
// can only read (GOOGLE_SERVICE_ACCOUNT_JSON). Setup steps are in .env.example.

const SITE = "sc-domain:kinghousemanagement.com"
const TOKEN_URL = "https://oauth2.googleapis.com/token"
const ROW_LIMIT = 25_000 // the most Google returns per request
export const WEEKS = 13
const DAYS = WEEKS * 7
const DAY_MS = 86_400_000

export interface ServiceAccount {
  client_email: string
  private_key: string
}

interface Counts {
  clicks: number
  impressions: number
}

export interface PageStats {
  path: string
  /** The last 13 weeks, oldest first. */
  weeks: Counts[]
  /** The 13 weeks before those. */
  previous: Counts
  /** Average position over the last 13 weeks; null when Google has not shown the page. */
  position: number | null
}

export interface QueryStats extends Counts {
  path: string
  query: string
  position: number
}

export interface SearchConsoleData {
  start: string
  end: string
  pages: PageStats[]
  queries: QueryStats[]
}

interface Row extends Counts {
  keys: string[]
  position: number
}

const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10)

/** One key per page: English, Indonesian (/id) and old villa addresses are the same page. */
export function pageKey(url: string): string {
  const path = new URL(url).pathname.replace(/^\/id(?=\/|$)/, "").replace(/\/$/, "") || "/"
  return path.replace(/^\/locations\/[^/]+(?=\/villas\/)/, "")
}

export function summarizeRows(dayRows: Row[], queryRows: Row[]): SearchConsoleData {
  // Google is a few days behind, so the period ends on the last day it has reported.
  const end = dayRows.reduce((max, r) => (r.keys[1] > max ? r.keys[1] : max), "") || isoDay(Date.now())
  const pages = new Map<string, PageStats & { positionSum: number }>()
  for (const { keys, clicks, impressions, position } of dayRows) {
    const age = Math.round((Date.parse(end) - Date.parse(keys[1])) / DAY_MS)
    if (age >= DAYS * 2) continue
    const path = pageKey(keys[0])
    const page = pages.get(path) ?? {
      path,
      weeks: Array.from({ length: WEEKS }, () => ({ clicks: 0, impressions: 0 })),
      previous: { clicks: 0, impressions: 0 },
      position: null,
      positionSum: 0,
    }
    pages.set(path, page)
    const bucket = age < DAYS ? page.weeks[WEEKS - 1 - Math.floor(age / 7)] : page.previous
    bucket.clicks += clicks
    bucket.impressions += impressions
    if (age < DAYS) page.positionSum += position * impressions
  }
  return {
    start: isoDay(Date.parse(end) - (DAYS - 1) * DAY_MS),
    end,
    pages: [...pages.values()].map(({ positionSum, ...page }) => {
      const shown = page.weeks.reduce((sum, w) => sum + w.impressions, 0)
      return { ...page, position: shown > 0 ? positionSum / shown : null }
    }),
    queries: queryRows.map(({ keys, clicks, impressions, position }) => ({
      path: pageKey(keys[0]),
      query: keys[1],
      clicks,
      impressions,
      position,
    })),
  }
}

/** The signed request a service account trades for an access token. */
export function signedJwt(account: ServiceAccount, now = Math.floor(Date.now() / 1000)): string {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url")
  const body = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    iss: account.client_email,
    scope: "https://www.googleapis.com/auth/webmasters.readonly",
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  })}`
  return `${body}.${createSign("RSA-SHA256").update(body).sign(account.private_key, "base64url")}`
}

/** An error whose message is written for the CMS user. */
class SearchConsoleError extends Error {}

async function post(url: string, init: RequestInit) {
  const res = await fetch(url, { ...init, method: "POST", signal: AbortSignal.timeout(10_000) })
  if (res.ok) return res.json()
  if (url === TOKEN_URL)
    throw new SearchConsoleError("Google menolak kunci akun robot. Buat kunci baru, lalu perbarui GOOGLE_SERVICE_ACCOUNT_JSON di Vercel.")
  if (res.status === 403)
    throw new SearchConsoleError(
      "Akun robot belum punya izin. Pastikan Search Console API aktif dan emailnya sudah ditambahkan di Search Console, bagian Users and permissions."
    )
  throw new Error(`Search Console answered ${res.status}`)
}

export async function fetchSearchConsole(account: ServiceAccount): Promise<SearchConsoleData> {
  const { access_token } = await post(TOKEN_URL, {
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: signedJwt(account) }),
  })
  const query = async (dimension: string, startDate: string, endDate: string) => {
    const rows: Row[] = []
    let batch: Row[]
    do {
      const answer = await post(
        `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(SITE)}/searchAnalytics/query`,
        {
          headers: { Authorization: `Bearer ${access_token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ startDate, endDate, dimensions: ["page", dimension], rowLimit: ROW_LIMIT, startRow: rows.length }),
        }
      )
      batch = answer.rows ?? []
      rows.push(...batch)
    } while (batch.length === ROW_LIMIT)
    return rows
  }
  const today = Date.now()
  // Ten spare days cover how far Google runs behind.
  const dayRows = await query("date", isoDay(today - (DAYS * 2 + 10) * DAY_MS), isoDay(today))
  const { start, end } = summarizeRows(dayRows, [])
  return summarizeRows(dayRows, await query("query", start, end))
}

export type SearchConsoleResult =
  | { state: "off" }
  | { state: "error"; message: string }
  | { state: "ok"; data: SearchConsoleData }

export async function getSearchConsole(): Promise<SearchConsoleResult> {
  const json = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim()
  if (!json) return { state: "off" }
  let account: ServiceAccount
  try {
    account = JSON.parse(json)
    if (!account.client_email || !account.private_key) throw new Error("missing fields")
  } catch {
    return {
      state: "error",
      message: "Isi GOOGLE_SERVICE_ACCOUNT_JSON tidak terbaca. Salin ulang seluruh isi file kunci dari Google, termasuk kurung kurawalnya.",
    }
  }
  try {
    // Google adds one day of data per day, so four reads a day are plenty. Failed reads are not cached.
    const read = unstable_cache(() => fetchSearchConsole(account), ["search-console", SITE, account.client_email], { revalidate: 21_600 })
    return { state: "ok", data: await read() }
  } catch (err) {
    console.error("[search-console]", err instanceof Error ? err.message : err)
    return {
      state: "error",
      message: err instanceof SearchConsoleError ? err.message : "Google tidak menjawab. Muat ulang halaman ini beberapa menit lagi.",
    }
  }
}
