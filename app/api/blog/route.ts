import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { getBlogPosts, getBlogPostBySlug, saveBlogPost, deleteBlogPost, restoreBlogPost } from "@/lib/blog/service"
import { BlogPost } from "@/lib/types"
import { verifyAdminRequest } from "@/lib/auth-server"
import { isSafeIdentifier, BlogWriteSchema } from "@/lib/validations"

/** Articles are cached (ISR), so a dashboard change must refresh the list, article, event and owner pages. */
function refreshBlogPages() {
  revalidatePath("/blog")
  // With "page", the path is the file path, route groups included.
  revalidatePath("/(site)/blog/[slug]", "page")
  revalidatePath("/(site)/events/[slug]", "page")
  revalidatePath("/id/events/[slug]", "page")
  revalidatePath("/owner-services")
  revalidatePath("/id/owner-services")
}

/** Accepts `YYYY-MM-DD` or an ISO timestamp; a future value schedules the post. */
function parsePublishedAt(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.trim()) return undefined
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString()
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category") || undefined
    const slug = searchParams.get("slug") || undefined
    const status = (searchParams.get("status") as "Published" | "Draft" | "Archived" | "all") || undefined
    const search = searchParams.get("search") || undefined
    // Drafts and scheduled posts are only visible to a signed-in admin.
    const visibility = (await verifyAdminRequest(request)) ? "admin" : "public"

    if (slug) {
      const post = await getBlogPostBySlug(slug, { visibility })
      if (!post) {
        return NextResponse.json({ success: false, error: "Artikel tidak ditemukan" }, { status: 404 })
      }
      return NextResponse.json({ success: true, post })
    }

    const posts = await getBlogPosts({ category, status, search, visibility })

    return NextResponse.json({
      success: true,
      total: posts.length,
      posts,
    })
  } catch (err) {
    console.error("GET /api/blog error:", err)
    return NextResponse.json({ error: "Gagal mengambil data blog" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await verifyAdminRequest(request)
    if (!admin) {
      return NextResponse.json({ error: "Akses ditolak: Diperlukan sesi admin Kinghouse." }, { status: 401 })
    }

    const parsedBody = BlogWriteSchema.safeParse(await request.json().catch(() => ({})))
    if (!parsedBody.success) {
      return NextResponse.json({ error: parsedBody.error.issues[0]?.message || "Data artikel tidak valid." }, { status: 400 })
    }
    const body = parsedBody.data
    const { action, id, slug } = body

    if (action === "restore" && (id || slug)) {
      if (!isSafeIdentifier(id || slug)) {
        return NextResponse.json({ error: "ID atau slug artikel tidak valid." }, { status: 400 })
      }
      await restoreBlogPost((id || slug) as string)
      refreshBlogPages()
      return NextResponse.json({ success: true, message: "Artikel berhasil dipulihkan (Restored)." })
    }

    const { title, excerpt, content, category, heroImage, authorName, authorRole, tags, seoKeywords, seoScore, readTime, status } = body

    if (!title || !content) {
      return NextResponse.json(
        { error: "Judul (title) dan isi artikel (content) wajib diisi." },
        { status: 400 }
      )
    }

    // Slugs end up in URLs and PostgREST filters: lowercase letters, digits and dashes only.
    const finalSlug = String(slug || title)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 120)
    if (!isSafeIdentifier(finalSlug)) {
      return NextResponse.json({ error: "Slug artikel tidak valid." }, { status: 400 })
    }
    const postId = id || `post-${Date.now()}`

    const newPost: BlogPost = {
      id: postId,
      slug: finalSlug,
      title,
      excerpt: excerpt || content.slice(0, 150) + "...",
      content,
      category: category || "owner-tips",
      heroImage: heroImage || "/properties/versatile-house/VersatileHouse_Exterior_PoolAndGarden.webp",
      author: {
        name: authorName || "Kinghouse Hospitality",
        avatar: "/properties/versatile-house/VersatileHouse_Exterior_PoolAndGarden.webp",
        role: authorRole || "Property Management Specialist",
      },
      publishedAt: parsePublishedAt(body.publishedAt) ?? new Date().toISOString(),
      readTime: typeof readTime === "number" ? readTime : Math.max(1, Math.ceil(content.split(/\s+/).length / 200)),
      tags: Array.isArray(tags) ? tags : [category || "tips"],
      seoKeywords: Array.isArray(seoKeywords) ? seoKeywords : [],
      featured: Boolean(seoScore && seoScore >= 90),
    }

    const saved = await saveBlogPost(newPost, status || "Published", seoScore || 85)

    refreshBlogPages()

    return NextResponse.json({
      success: true,
      message: "Artikel berhasil diterbitkan.",
      post: saved,
    }, { status: 201 })
  } catch (err) {
    console.error("POST /api/blog error:", err)
    return NextResponse.json({ error: "Gagal membuat artikel blog" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const admin = await verifyAdminRequest(request)
    if (!admin) {
      return NextResponse.json({ error: "Akses ditolak: Diperlukan sesi admin Kinghouse." }, { status: 401 })
    }

    const parsedBody = BlogWriteSchema.safeParse(await request.json().catch(() => ({})))
    if (!parsedBody.success) {
      return NextResponse.json({ error: parsedBody.error.issues[0]?.message || "Data artikel tidak valid." }, { status: 400 })
    }
    const body = parsedBody.data
    const { id, slug, title, excerpt, content, category, heroImage, authorName, authorRole, tags, seoKeywords, seoScore, readTime, status } = body

    if (!id && !slug) {
      return NextResponse.json({ error: "ID atau Slug artikel wajib disertakan untuk pembaruan." }, { status: 400 })
    }
    if (slug && !isSafeIdentifier(slug)) {
      return NextResponse.json({ error: "Slug artikel tidak valid." }, { status: 400 })
    }

    const existing = await getBlogPostBySlug((slug || id) as string, { visibility: "admin" })
    const targetId = id || existing?.id || `post-${Date.now()}`
    const targetSlug = slug || existing?.slug || title?.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-") || targetId

    const updatedPost: BlogPost = {
      id: targetId,
      slug: targetSlug,
      title: title || existing?.title || "Untitled Article",
      excerpt: excerpt !== undefined ? excerpt : existing?.excerpt || "",
      content: content !== undefined ? content : existing?.content || "",
      category: category || existing?.category || "owner-tips",
      heroImage: heroImage || existing?.heroImage || "/properties/versatile-house/VersatileHouse_Exterior_PoolAndGarden.webp",
      author: {
        name: authorName || existing?.author.name || "Kinghouse Hospitality",
        avatar: existing?.author.avatar || "/properties/versatile-house/VersatileHouse_Exterior_PoolAndGarden.webp",
        role: authorRole || existing?.author.role || "Property Management Specialist",
      },
      publishedAt: parsePublishedAt(body.publishedAt) ?? existing?.publishedAt ?? new Date().toISOString(),
      readTime: typeof readTime === "number" ? readTime : existing?.readTime || 4,
      tags: Array.isArray(tags) ? tags : existing?.tags || [],
      seoKeywords: Array.isArray(seoKeywords) ? seoKeywords : existing?.seoKeywords || [],
      featured: Boolean((seoScore !== undefined ? seoScore : 85) >= 90),
    }

    const saved = await saveBlogPost(updatedPost, status || existing?.status || "Published", seoScore || existing?.seoScore || 85)

    refreshBlogPages()

    return NextResponse.json({
      success: true,
      message: "Artikel berhasil diperbarui.",
      post: saved,
    })
  } catch (err) {
    console.error("PUT /api/blog error:", err)
    return NextResponse.json({ error: "Gagal memperbarui artikel blog" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const admin = await verifyAdminRequest(request)
    if (!admin) {
      return NextResponse.json({ error: "Akses ditolak: Diperlukan sesi admin Kinghouse." }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    const slug = searchParams.get("slug")
    const permanent = searchParams.get("permanent") === "true"
    const target = id || slug

    if (!target) {
      return NextResponse.json({ error: "Parameter ID atau Slug wajib diisi untuk menghapus artikel." }, { status: 400 })
    }

    if (!isSafeIdentifier(target)) {
      return NextResponse.json({ error: "ID atau slug artikel tidak valid." }, { status: 400 })
    }

    await deleteBlogPost(target, permanent)

    refreshBlogPages()

    return NextResponse.json({
      success: true,
      message: permanent
        ? `Artikel #${target} berhasil dihapus permanen.`
        : `Artikel #${target} berhasil dipindahkan ke Sampah (Soft Delete).`,
    })
  } catch (err) {
    console.error("DELETE /api/blog error:", err)
    return NextResponse.json({ error: "Gagal menghapus artikel blog" }, { status: 500 })
  }
}
