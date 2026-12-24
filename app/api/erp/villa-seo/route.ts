import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { CURATED_VILLAS } from "@/lib/data"
import { SeoUpdateSchema } from "@/lib/validations"
import { getSupabaseServerClient } from "@/lib/supabase/server"
import { verifyAdminRequest } from "@/lib/auth-server"

/** Staff save the Google title, description and keyword of one villa. */
export async function PUT(request: NextRequest) {
  const admin = await verifyAdminRequest(request)
  if (!admin) {
    return NextResponse.json({ error: "Akses ditolak: Diperlukan sesi admin Kinghouse." }, { status: 401 })
  }

  const parsed = SeoUpdateSchema.safeParse(await request.json().catch(() => ({})))
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data SEO tidak valid." }, { status: 400 })
  }
  const d = parsed.data
  const villa = CURATED_VILLAS.find((v) => v.slug === d.slug)
  if (!villa) return NextResponse.json({ error: "Villa tidak ditemukan." }, { status: 404 })

  const supabase = getSupabaseServerClient()
  if (!supabase) {
    return NextResponse.json({ error: "Database belum terhubung, perubahan tidak bisa disimpan." }, { status: 503 })
  }
  const { error } = await supabase.from("villa_seo").upsert({
    slug: d.slug,
    focus_keyword: d.focusKeyword,
    meta_title: d.metaTitle,
    meta_description: d.metaDescription,
    canonical_url: d.canonicalUrl || null,
    updated_at: new Date().toISOString(),
  })
  if (error) {
    console.error("Supabase villa_seo upsert failed:", error)
    return NextResponse.json({ error: "Database gagal menyimpan. Tidak ada yang berubah, coba lagi." }, { status: 502 })
  }

  // The villa page is prebuilt; rebuild it so Google sees the new text.
  revalidatePath(`/locations/${villa.areaSlug}/villas/${villa.slug}`)
  return NextResponse.json({ success: true })
}
