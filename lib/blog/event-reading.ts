import { getBlogPosts } from "@/lib/blog/service"
import { articleTargets } from "@/lib/seo/article-targets"

/** Articles shown on each event page. Each one links back to that page. */
export const EVENT_READING: Record<string, string[]> = {
  "garden-wedding-jagakarsa": [
    "akad-nikah-di-rumah-taman-jakarta-selatan",
    "venue-garden-wedding-intimate-jakarta-selatan",
    "rekomendasi-villa-intimate-wedding-family-gathering-jakarta",
  ],
  "corporate-retreat-jagakarsa": ["panduan-offsite-kantor-q1-2027-villa-jakarta-selatan"],
  "birthday-celebration-jagakarsa": ["tempat-ulang-tahun-family-gathering-jagakarsa"],
}

/** Live articles only, so a scheduled one never shows up as a 404 link. */
async function livePosts(slugs: readonly string[]) {
  const posts = await getBlogPosts()
  return slugs.flatMap((slug) => posts.filter((p) => p.slug === slug))
}

export async function eventReading(eventSlug: string) {
  return livePosts(EVENT_READING[eventSlug] ?? [])
}

/** Guest articles that link to this villa, newest first. Owner advice stays off the booking page. */
export async function villaReading(villaSlug: string) {
  const posts = await getBlogPosts()
  return posts.filter((p) => p.content.includes(`/villas/${villaSlug}`) && articleTargets(p).audience === "guest").slice(0, 5)
}

/** Owner articles listed on the owner services page, most specific to hiring a manager first. */
export const OWNER_READING = [
  "jasa-kelola-villa-jakarta-selatan",
  "jasa-kelola-villa-bandung",
  "kerja-sama-bagi-hasil-pengelolaan-villa",
  "co-hosting-atau-full-management",
  "biaya-jasa-kelola-airbnb-jakarta",
  "checklist-memilih-pengelola-properti-sewa-harian",
  "villa-sepi-tamu-cara-meningkatkan-okupansi",
  "laporan-bulanan-pengelola-metrik-pemilik-properti",
  "kelola-sendiri-vs-jasa-manajemen-properti-airbnb",
  "titip-villa-properti-disewakan-partner-kinghouse",
  "airbnb-villa-property-management-jakarta-owner-guide",
] as const

export async function ownerReading() {
  return livePosts(OWNER_READING)
}
