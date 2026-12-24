import { getSupabaseServerClient } from "@/lib/supabase/server"

export interface VillaSeoOverride {
  slug: string
  focusKeyword: string
  metaTitle: string
  metaDescription: string
  canonicalUrl?: string
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fromRow = (r: any): VillaSeoOverride => ({
  slug: r.slug,
  focusKeyword: r.focus_keyword,
  metaTitle: r.meta_title,
  metaDescription: r.meta_description,
  canonicalUrl: r.canonical_url || undefined,
})

/** Saved edits per villa slug. Empty when the database is missing or unreachable: pages fall back to lib/data. */
export async function getVillaSeoOverrides(): Promise<Record<string, VillaSeoOverride>> {
  const supabase = getSupabaseServerClient()
  if (!supabase) return {}
  try {
    const { data, error } = await supabase.from("villa_seo").select("*")
    if (error || !data) return {}
    return Object.fromEntries(data.map((r) => [r.slug, fromRow(r)]))
  } catch {
    return {}
  }
}

export async function getVillaSeoOverride(slug: string): Promise<VillaSeoOverride | undefined> {
  return (await getVillaSeoOverrides())[slug]
}
