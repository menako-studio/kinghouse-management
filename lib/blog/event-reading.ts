import { getBlogPosts } from "@/lib/blog/service"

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
export async function eventReading(eventSlug: string) {
  const posts = await getBlogPosts()
  return (EVENT_READING[eventSlug] ?? []).flatMap((slug) => posts.filter((p) => p.slug === slug))
}
