import { createHash } from "node:crypto"
import { parseIcalString } from "./parser"
import { Reservation, ChannelType } from "@/lib/erp/types"
import { CURATED_VILLAS } from "@/lib/data"
import { getVillaIcalFeeds } from "./feeds"
import { getSupabaseServerClient } from "@/lib/supabase/server"
import { getReservationsStore, setReservationsStore, upsertReservationsToStore } from "@/lib/erp/store"

const ICAL_FETCH_TIMEOUT_MS = 8000

export interface PropertyIcalConfig {
  propertyId: string
  propertySlug: string
  propertyName: string
  inboundIcalUrl?: string
  channel: ChannelType
}

/**
 * Validates external iCal URL against SSRF and local network access attacks
 */
export function validateSafeIcalUrl(urlStr: string): { valid: boolean; reason?: string } {
  try {
    const parsed = new URL(urlStr)
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return { valid: false, reason: "Prohibited protocol. Only HTTP and HTTPS are permitted." }
    }

    const host = parsed.hostname.toLowerCase()
    const cleanHost = host.replace(/^\[|\]$/g, "")

    // Block loopback and link-local addresses
    if (
      cleanHost === "localhost" ||
      cleanHost === "127.0.0.1" ||
      cleanHost === "::1" ||
      cleanHost === "0.0.0.0" ||
      cleanHost.endsWith(".local") ||
      cleanHost.endsWith(".internal")
    ) {
      return { valid: false, reason: "Local network addresses are prohibited." }
    }

    // Block AWS / Cloud metadata service IP
    if (host === "169.254.169.254" || host.startsWith("169.254.")) {
      return { valid: false, reason: "Access to cloud metadata services is blocked." }
    }

    // Block private RFC 1918 IPv4 ranges (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16)
    const ipv4Parts = host.split(".").map(Number)
    if (ipv4Parts.length === 4 && ipv4Parts.every((p) => !isNaN(p) && p >= 0 && p <= 255)) {
      if (
        ipv4Parts[0] === 10 ||
        (ipv4Parts[0] === 172 && ipv4Parts[1] >= 16 && ipv4Parts[1] <= 31) ||
        (ipv4Parts[0] === 192 && ipv4Parts[1] === 168)
      ) {
        return { valid: false, reason: "Private subnet IP addresses are prohibited." }
      }
    }

    return { valid: true }
  } catch {
    return { valid: false, reason: "Malformed URL format." }
  }
}

/**
 * What to do with a stored row its feed no longer lists: guests cancelled or the
 * host reopened the dates. Stays that already began are kept as history, because
 * a feed may stop listing them.
 */
function missingRowAction(row: { checkIn: string; checkOut: string; status: string }, today: string): "cancel" | "delete" | null {
  if (row.status === "Blocked") return row.checkOut > today ? "delete" : null
  return row.status !== "Cancelled" && row.checkIn > today ? "cancel" : null
}

/**
 * Syncs external iCal feed for a specific property. The feed is the truth for its
 * own future dates: rows it stops listing are cancelled (bookings) or removed (blocks).
 */
export async function syncPropertyIcal(
  propertySlug: string,
  icalUrl: string,
  channel: ChannelType = "Airbnb"
): Promise<{
  success: boolean
  importedCount: number
  reservations: Reservation[]
  error?: string
  warning?: string
}> {
  try {
    const urlValidation = validateSafeIcalUrl(icalUrl)
    if (!urlValidation.valid) {
      return {
        success: false,
        importedCount: 0,
        reservations: [],
        error: `Security SSRF Protection: ${urlValidation.reason}`,
      }
    }

    const villa = CURATED_VILLAS.find((v) => v.slug === propertySlug || v.id === propertySlug)
    if (!villa) {
      return { success: false, importedCount: 0, reservations: [], error: "Property not found." }
    }

    // Bound the request: a slow OTA must never stall the dashboard render or
    // the cron (Vercel kills functions that exceed their time limit).
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), ICAL_FETCH_TIMEOUT_MS)
    let icsText: string
    try {
      const response = await fetch(icalUrl, {
        headers: {
          // Airbnb rejects some unknown bot user agents; identify as a calendar client.
          "User-Agent": "Mozilla/5.0 (compatible; Kinghouse-Hospitality-Sync/1.1; +https://kinghousemanagement.com)",
          Accept: "text/calendar, text/plain;q=0.9, */*;q=0.8",
        },
        cache: "no-store",
        signal: controller.signal,
      })

      if (!response.ok) {
        return {
          success: false,
          importedCount: 0,
          reservations: [],
          error: `Feed iCal ditolak oleh server OTA (HTTP ${response.status})`,
        }
      }
      icsText = await response.text()
    } catch (err) {
      const aborted = err instanceof Error && err.name === "AbortError"
      return {
        success: false,
        importedCount: 0,
        reservations: [],
        error: aborted
          ? `Feed iCal tidak merespons dalam ${ICAL_FETCH_TIMEOUT_MS / 1000} detik`
          : `Gagal menghubungi feed iCal: ${err instanceof Error ? err.message : "unknown error"}`,
      }
    } finally {
      clearTimeout(timeoutId)
    }

    if (!icsText.includes("BEGIN:VCALENDAR")) {
      return {
        success: false,
        importedCount: 0,
        reservations: [],
        error: "Respons bukan kalender iCal (token iCal kedaluwarsa atau permintaan diblokir)",
      }
    }

    const parsedEvents = parseIcalString(icsText).filter(
      (evt) => evt.status?.toUpperCase() !== "CANCELLED"
    )

    // Ids must not depend on the event's position: feeds reorder, and the same
    // UID can appear in another listing's feed.
    const feedKey =
      getVillaIcalFeeds(villa.slug).find((f) => f.url === icalUrl)?.key ??
      `url${createHash("sha256").update(icalUrl).digest("hex").slice(0, 8)}`
    const idPrefix = `SYNC-${villa.id}-${feedKey}-`
    const liveIds = new Set<string>()

    const newReservations: Reservation[] = parsedEvents.map((evt) => {
      const checkInDate = new Date(evt.dtStart)
      const checkOutDate = new Date(evt.dtEnd)
      const diffTime = Math.abs(checkOutDate.getTime() - checkInDate.getTime())
      const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)))

      // Hosts report that Booking.com labels guest stays "CLOSED - Not available" too, so
      // only Airbnb's wording marks a host block: a missed guest is worse than a missed block.
      const saysNotAvailable = evt.summary.toLowerCase().includes("not available")
      const isBlocked = saysNotAvailable && channel === "Airbnb"
      const guestName = isBlocked
        ? "Airbnb (Dates Blocked)"
        : saysNotAvailable
        ? `Tamu ${channel}`
        : evt.summary.replace(/^Reserved\s*-\s*/i, "").trim() || `${channel} Guest`

      // Extract Airbnb confirmation code if available (e.g. details/HMYYBDR3RF)
      const codeMatch = evt.description?.match(/details\/([A-Z0-9]+)/i)
      const confirmationCode = codeMatch ? codeMatch[1] : undefined

      // Extract phone number digits if available
      const phoneMatch = evt.description?.match(/Phone Number[^:]*:\s*(\d+)/i)
      const phoneSuffix = phoneMatch ? `***${phoneMatch[1]}` : undefined

      const uidClean = evt.uid.replace(/[^a-zA-Z0-9]/g, "")
      let reservationId = `${idPrefix}${uidClean}`
      if (liveIds.has(reservationId)) reservationId += `-${evt.dtStart}`
      liveIds.add(reservationId)

      const notesArr: string[] = [`Auto-synced via ${channel} iCal.`]
      if (confirmationCode) notesArr.push(`Kode: ${confirmationCode}`)
      if (phoneSuffix) notesArr.push(`Tel: ${phoneSuffix}`)
      notesArr.push(`UID: ${evt.uid}`)

      return {
        id: reservationId,
        propertyId: villa.id,
        propertySlug: villa.slug,
        propertyName: villa.name,
        guestName,
        channel,
        checkIn: evt.dtStart,
        checkOut: evt.dtEnd,
        nights,
        guests: 2,
        // iCal has no money data: amounts stay 0 until staff enter them (PATCH /api/erp/reservations).
        grossPayoutIdr: 0,
        cleaningFeeIdr: 0,
        feeTier: "standard",
        managementFeePercent: 15,
        managementFeeIdr: 0,
        netOwnerPayoutIdr: 0,
        amountRecorded: false,
        status: isBlocked ? "Blocked" : "Confirmed",
        notes: notesArr.join(" | "),
        createdAt: new Date().toISOString(),
      }
    })

    // Keep the runtime in-memory store in sync first, so a Supabase outage or
    // permission error never throws away bookings that were fetched successfully.
    if (newReservations.length > 0) {
      // Re-syncing must not wipe amounts staff already entered.
      const existing = new Map(getReservationsStore().map((r) => [r.id, r]))
      upsertReservationsToStore(
        newReservations.map((r) => {
          const prev = existing.get(r.id)
          return prev?.amountRecorded
            ? {
                ...r,
                grossPayoutIdr: prev.grossPayoutIdr,
                cleaningFeeIdr: prev.cleaningFeeIdr,
                feeTier: prev.feeTier,
                managementFeePercent: prev.managementFeePercent,
                managementFeeIdr: prev.managementFeeIdr,
                netOwnerPayoutIdr: prev.netOwnerPayoutIdr,
                amountRecorded: true,
              }
            : r
        })
      )
    }

    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" })
    setReservationsStore(
      getReservationsStore().flatMap((r) => {
        const action = r.id.startsWith(idPrefix) && !liveIds.has(r.id) ? missingRowAction(r, today) : null
        if (action === "delete") return []
        return action === "cancel" ? [{ ...r, status: "Cancelled" as const }] : [r]
      })
    )

    // Persist to Supabase if configured (needs SUPABASE_SERVICE_ROLE_KEY: the
    // anon role has no access to `reservations` since the RLS hardening migration).
    let warning: string | undefined
    const supabase = getSupabaseServerClient()
    if (supabase) {
      const recordsToUpsert = newReservations.map((r) => ({
        id: r.id,
        property_id: r.propertyId,
        property_slug: r.propertySlug,
        property_name: r.propertyName,
        guest_name: r.guestName,
        guest_phone: null,
        guest_email: null,
        channel: r.channel,
        check_in: r.checkIn,
        check_out: r.checkOut,
        nights: r.nights,
        guests: r.guests,
        // Money columns are left out on purpose: an upsert then keeps staff-entered amounts.
        status: r.status,
        notes: r.notes,
        created_at: r.createdAt,
      }))

      try {
        const table = () => supabase.from("reservations")
        if (recordsToUpsert.length > 0) {
          const { error } = await table().upsert(recordsToUpsert, { onConflict: "id" })
          if (error) throw error
        }
        const { data: stored, error: readError } = await table()
          .select("id, check_in, check_out, status")
          .like("id", `${idPrefix}%`)
          .gt("check_out", today)
        if (readError) throw readError
        const missingIds = (action: "cancel" | "delete") =>
          (stored ?? [])
            .filter(
              (r) =>
                !liveIds.has(r.id) &&
                missingRowAction({ checkIn: r.check_in, checkOut: r.check_out, status: r.status }, today) === action
            )
            .map((r) => r.id)
        const cancelled = missingIds("cancel")
        if (cancelled.length > 0) {
          const { error } = await table().update({ status: "Cancelled" }).in("id", cancelled)
          if (error) throw error
        }
        const unblocked = missingIds("delete")
        if (unblocked.length > 0) {
          const { error } = await table().delete().in("id", unblocked)
          if (error) throw error
        }
      } catch (err) {
        // Supabase errors are plain objects with a message, not always Error instances.
        warning = `Gagal menyimpan ke Supabase: ${(err as { message?: string } | null)?.message ?? "unknown error"}`
      }
      if (warning) console.warn(`[ical-sync] ${propertySlug}: ${warning}`)
    }

    return {
      success: true,
      importedCount: newReservations.length,
      reservations: newReservations,
      warning,
    }
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Failed to execute iCal sync"
    return {
      success: false,
      importedCount: 0,
      reservations: [],
      error: errorMessage,
    }
  }
}

export interface IcalSyncFeedResult {
  propertySlug: string
  propertyName: string
  channel: ChannelType
  importedCount: number
  error?: string
  warning?: string
}

export interface IcalSyncSummary {
  success: boolean
  totalImported: number
  syncedAt: string
  results: IcalSyncFeedResult[]
}

declare global {
  var __kinghouse_last_ical_sync: IcalSyncSummary | undefined
}

/** Result of the most recent sync-all run in this server instance (if any). */
export function getLastIcalSyncSummary(): IcalSyncSummary | undefined {
  return globalThis.__kinghouse_last_ical_sync
}

/**
 * Syncs all properties that have configured external iCal feeds.
 * Feeds are fetched in parallel so one slow OTA does not add up to a timeout.
 */
export async function syncAllConfiguredProperties(): Promise<IcalSyncSummary> {
  const jobs: Array<{ villaSlug: string; name: string; url: string; channel: ChannelType }> = []
  for (const villa of CURATED_VILLAS) {
    for (const feed of getVillaIcalFeeds(villa.slug)) {
      jobs.push({
        villaSlug: villa.slug,
        name: feed.label ? `${villa.name} (${feed.label})` : villa.name,
        url: feed.url,
        channel: feed.channel,
      })
    }
  }

  const results: IcalSyncFeedResult[] = await Promise.all(
    jobs.map(async (job) => {
      const res = await syncPropertyIcal(job.villaSlug, job.url, job.channel)
      if (res.error) console.warn(`[ical-sync] ${job.name}: ${res.error}`)
      return {
        propertySlug: job.villaSlug,
        propertyName: job.name,
        channel: job.channel,
        importedCount: res.success ? res.importedCount : 0,
        error: res.error,
        warning: res.warning,
      }
    })
  )

  const summary: IcalSyncSummary = {
    success: results.length > 0 && results.some((r) => !r.error),
    totalImported: results.reduce((sum, r) => sum + r.importedCount, 0),
    syncedAt: new Date().toISOString(),
    results,
  }
  globalThis.__kinghouse_last_ical_sync = summary
  return summary
}
