import { afterEach, describe, expect, it, vi } from "vitest"

// The database holds only the rows someone saved in the dashboard. Every other
// article ships in code and must still be listed (production regression: one
// draft row hid all older articles from /blog and the sitemap).
const row = (slug: string, status: string) => ({
  id: `db-${slug}`,
  slug,
  title: "Edited in dashboard",
  excerpt: "x",
  content: "x",
  category: "owner-tips",
  published_at: "2026-09-01T00:00:00Z",
  status,
  tags: [],
})

const DRAFT = "rekomendasi-villa-intimate-wedding-family-gathering-jakarta"
const ARCHIVED = "airbnb-seo-tips-halaman-1-pencarian"
const CODE_ONLY = "venue-garden-wedding-intimate-jakarta-selatan"

describe("blog list with a partly filled database", () => {
  afterEach(() => {
    vi.doUnmock("@/lib/supabase/server")
    vi.resetModules()
  })

  const load = async () => {
    const rows = [row(DRAFT, "Draft"), row(ARCHIVED, "Archived")]
    // Behaves like PostgREST: filters applied to the query narrow the rows.
    const query = (data: typeof rows) => {
      const q = {
        order: () => q,
        eq: (col: "status" | "slug", value: string) => query(data.filter((r) => r[col] === value)),
        neq: (col: "status", value: string) => query(data.filter((r) => r[col] !== value)),
        ilike: () => q,
        then: (resolve: (v: unknown) => unknown) => resolve({ data, error: null }),
      }
      return q
    }
    vi.doMock("@/lib/supabase/server", () => ({
      getSupabaseServerClient: () => ({ from: () => ({ select: () => query(rows) }) }),
    }))
    vi.resetModules()
    return (await import("@/lib/blog/service")).getBlogPosts
  }

  it("keeps code articles listed and lets the database row win", async () => {
    const slugs = (await (await load())()).map((p) => p.slug)
    expect(slugs).toContain(CODE_ONLY)
    expect(slugs).not.toContain(DRAFT)
    expect(slugs).not.toContain(ARCHIVED)
  })

  it("does not bring an archived or draft article back for the admin list", async () => {
    const posts = await (await load())({ status: "all", visibility: "admin" })
    expect(posts.filter((p) => p.slug === ARCHIVED).map((p) => p.status)).toEqual(["Archived"])
    expect(posts.filter((p) => p.slug === DRAFT).map((p) => p.status)).toEqual(["Draft"])
  })
})

describe("archiving an article that has no database row yet", () => {
  afterEach(() => {
    vi.doUnmock("@/lib/supabase/server")
    vi.resetModules()
  })

  it("creates the row first, so the archive survives a restart", async () => {
    const calls: unknown[][] = []
    vi.doMock("@/lib/supabase/server", () => ({
      getSupabaseServerClient: () => ({
        from: () => ({
          upsert: async (record: { slug: string }, options: unknown) => (calls.push(["upsert", record.slug, options]), { error: null }),
          update: (patch: unknown) => ({ or: async () => (calls.push(["update", patch]), { error: null }) }),
        }),
      }),
    }))
    vi.resetModules()
    const { deleteBlogPost } = await import("@/lib/blog/service")

    await deleteBlogPost(CODE_ONLY)

    expect(calls).toEqual([
      ["upsert", CODE_ONLY, { onConflict: "slug", ignoreDuplicates: true }],
      ["update", { status: "Archived" }],
    ])
  })
})

describe("permanent delete", () => {
  afterEach(() => {
    vi.doUnmock("@/lib/supabase/server")
    vi.doUnmock("next/cache")
    vi.resetModules()
  })

  const spyDb = (rows: ReturnType<typeof row>[] = []) => {
    const calls: unknown[][] = []
    const query = { order: () => query, then: (resolve: (v: unknown) => unknown) => resolve({ data: rows, error: null }) }
    vi.doMock("@/lib/supabase/server", () => ({
      getSupabaseServerClient: () => ({
        from: () => ({
          select: () => query,
          upsert: async () => (calls.push(["upsert"]), { error: null }),
          update: (patch: unknown) => ({ or: async () => (calls.push(["update", patch]), { error: null }) }),
          delete: () => ({ or: async () => (calls.push(["delete"]), { error: null }) }),
        }),
      }),
    }))
    vi.resetModules()
    return calls
  }

  // Dropping the row of a code article would publish the code copy again.
  it("keeps a hidden row for a code article", async () => {
    const calls = spyDb()
    const { deleteBlogPost } = await import("@/lib/blog/service")
    await deleteBlogPost(CODE_ONLY, true)
    expect(calls).toEqual([["upsert"], ["update", { status: "Deleted" }]])
  })

  it("still removes the row of an article that only exists in the database", async () => {
    const calls = spyDb()
    const { deleteBlogPost } = await import("@/lib/blog/service")
    await deleteBlogPost("written-in-dashboard", true)
    expect(calls).toEqual([["delete"]])
  })

  it("leaves a deleted article out of every list", async () => {
    spyDb([row(CODE_ONLY, "Deleted")])
    const { getBlogPosts } = await import("@/lib/blog/service")
    for (const options of [{}, { status: "all" as const, visibility: "admin" as const }]) {
      expect((await getBlogPosts(options)).map((p) => p.slug)).not.toContain(CODE_ONLY)
    }
  })

  it("refreshes the article and event pages after a change", async () => {
    const revalidatePath = vi.fn()
    vi.doMock("next/cache", () => ({ revalidatePath }))
    spyDb()
    const { DELETE } = await import("@/app/api/blog/route")
    const { SESSION_COOKIE_NAME, signAdminSessionToken } = await import("@/lib/auth")
    const token = await signAdminSessionToken({ id: "admin-test", email: "info@kinghousemanagement.com", name: "Test", role: "admin" })
    const { NextRequest } = await import("next/server")

    await DELETE(new NextRequest(`http://localhost/api/blog?slug=${CODE_ONLY}`, { method: "DELETE", headers: { cookie: `${SESSION_COOKIE_NAME}=${token}` } }))

    expect(revalidatePath.mock.calls).toEqual(
      expect.arrayContaining([["/(site)/blog/[slug]", "page"], ["/(site)/events/[slug]", "page"], ["/id/events/[slug]", "page"], ["/owner-services"], ["/id/owner-services"]])
    )
  })
})
