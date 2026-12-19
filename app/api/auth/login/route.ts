import { NextRequest, NextResponse } from "next/server"
import { isAdminAuthConfigured, verifyAdminCredentials, setAdminSessionCookie } from "@/lib/auth"
import { LoginSchema } from "@/lib/validations"
import { checkSharedRateLimit, resetRateLimit } from "@/lib/security/rate-limiter"
import { isSameOriginRequest } from "@/lib/auth-server"

export async function POST(request: NextRequest) {
  try {
    if (!isAdminAuthConfigured()) {
      console.error("[auth] ADMIN_PASSWORD (>=12 chars) and AUTH_SECRET (>=32 chars) must be set; admin login is disabled.")
      return NextResponse.json(
        { error: "Login admin belum dikonfigurasi di server." },
        { status: 503 }
      )
    }

    // Login CSRF: a cross-site page must not be able to sign a browser into the attacker's session.
    if (!isSameOriginRequest(request)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 })
    }

    // 1. Rate limit per IP (5 / minute) and for the whole account (30 / 10 minutes):
    // there is one shared admin login, so a botnet spreading attempts over many IPs
    // is stopped by the account-wide counter.
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1"
    const rateLimit = await checkSharedRateLimit(`login:${ip}`, 5, 60 * 1000)
    const accountLimit = rateLimit.success ? await checkSharedRateLimit("login:account", 30, 10 * 60 * 1000) : rateLimit

    if (!rateLimit.success || !accountLimit.success) {
      const wait = Math.max(rateLimit.resetInSeconds, accountLimit.success ? 0 : accountLimit.resetInSeconds)
      return NextResponse.json(
        {
          error: `Terlalu banyak percobaan login gagal. Silakan coba lagi dalam ${wait} detik.`,
          retryAfter: wait,
        },
        {
          status: 429,
          headers: {
            "Retry-After": wait.toString(),
          },
        }
      )
    }

    // 2. Validate input schema with Zod
    const body = await request.json().catch(() => ({}))
    const parseResult = LoginSchema.safeParse(body)

    if (!parseResult.success) {
      const firstError = parseResult.error.issues[0]?.message || "Data login tidak valid."
      return NextResponse.json({ error: firstError }, { status: 400 })
    }

    const { email, password } = parseResult.data

    // 3. Verify credentials
    const adminUser = verifyAdminCredentials(email, password)

    if (!adminUser) {
      return NextResponse.json(
        {
          error: "Email atau password salah.",
        },
        { status: 401 }
      )
    }

    // 4. Reset rate limit counter on successful login
    resetRateLimit(`login:${ip}`)

    const response = NextResponse.json({
      success: true,
      user: {
        id: adminUser.id,
        email: adminUser.email,
        name: adminUser.name,
        role: adminUser.role,
      },
      message: "Autentikasi admin berhasil.",
    })

    await setAdminSessionCookie(response, adminUser)
    return response
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan pada sistem autentikasi." },
      { status: 500 }
    )
  }
}
