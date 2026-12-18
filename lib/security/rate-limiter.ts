/**
 * Lightweight, zero-dependency sliding-window in-memory rate limiter.
 * Protects against brute-force credential stuffing and API abuse on free-tier serverless environments.
 */

import { getSupabaseServerClient } from "@/lib/supabase/server"

interface RateLimitRecord {
  timestamps: number[]
}

const rateLimitStore = new Map<string, RateLimitRecord>()

// Clean up stale entries every 10 minutes to prevent memory leak
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now()
    const windowMs = 15 * 60 * 1000 // 15 minutes
    for (const [key, record] of rateLimitStore.entries()) {
      record.timestamps = record.timestamps.filter((ts) => now - ts < windowMs)
      if (record.timestamps.length === 0) {
        rateLimitStore.delete(key)
      }
    }
  }, 10 * 60 * 1000)
}

export interface RateLimitResult {
  success: boolean
  remaining: number
  resetInSeconds: number
}

/**
 * Checks if an identifier (e.g. IP or email) has exceeded max requests within the window.
 *
 * @param identifier - Unique client IP or identifier
 * @param maxRequests - Max permitted requests (e.g., 5 attempts)
 * @param windowMs - Time window in milliseconds (default: 60s)
 */
export function checkRateLimit(
  identifier: string,
  maxRequests: number = 5,
  windowMs: number = 60 * 1000
): RateLimitResult {
  const now = Date.now()
  const record = rateLimitStore.get(identifier) || { timestamps: [] }

  // Filter timestamps within the current window
  const activeTimestamps = record.timestamps.filter((ts) => now - ts < windowMs)

  if (activeTimestamps.length >= maxRequests) {
    const oldestTimestamp = activeTimestamps[0]
    const resetInSeconds = Math.ceil((oldestTimestamp + windowMs - now) / 1000)
    return {
      success: false,
      remaining: 0,
      resetInSeconds: Math.max(1, resetInSeconds),
    }
  }

  // Record new attempt
  activeTimestamps.push(now)
  rateLimitStore.set(identifier, { timestamps: activeTimestamps })

  return {
    success: true,
    remaining: maxRequests - activeTimestamps.length,
    resetInSeconds: Math.ceil(windowMs / 1000),
  }
}

/**
 * Reset rate limit counter for a specific identifier upon successful authentication
 */
export function resetRateLimit(identifier: string): void {
  rateLimitStore.delete(identifier)
}

/**
 * Rate limit shared by every serverless instance, backed by the Supabase function
 * `rate_limit_hit` (supabase/migrations/20261218_rate_limits.sql). The in-memory
 * limiter above only counts requests that land on the same instance, which on
 * Vercel is not enough to stop a login brute force.
 *
 * Falls back to the in-memory limiter when Supabase is not configured, the
 * migration has not been run, or the call is slow, so a database hiccup never
 * locks the admin out or takes the lead form down.
 */
export async function checkSharedRateLimit(
  identifier: string,
  maxRequests: number = 5,
  windowMs: number = 60 * 1000
): Promise<RateLimitResult> {
  const supabase = getSupabaseServerClient()
  if (supabase) {
    try {
      const call = supabase.rpc("rate_limit_hit", {
        p_key: identifier,
        p_max: maxRequests,
        p_window_seconds: Math.ceil(windowMs / 1000),
      })
      const timeout = new Promise<{ data: null; error: Error }>((resolve) =>
        setTimeout(() => resolve({ data: null, error: new Error("rate limit timeout") }), 800)
      )
      const { data, error } = (await Promise.race([call, timeout])) as {
        data: { allowed: boolean; remaining: number; reset_in: number }[] | null
        error: unknown
      }
      const row = Array.isArray(data) ? data[0] : null
      if (!error && row && typeof row.allowed === "boolean") {
        return {
          success: row.allowed,
          remaining: Math.max(0, Number(row.remaining) || 0),
          resetInSeconds: Math.max(1, Number(row.reset_in) || 1),
        }
      }
    } catch {
      // fall through to the per-instance limiter
    }
  }
  return checkRateLimit(identifier, maxRequests, windowMs)
}
