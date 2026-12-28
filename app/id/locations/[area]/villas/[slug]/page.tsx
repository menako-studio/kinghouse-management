import type { Metadata } from "next"
import { CURATED_VILLAS } from "@/lib/data"
import { VillaDetailView, villaMetadata } from "@/components/pages/villa-detail-view"

interface PageProps {
  params: Promise<{ area: string; slug: string }>
}

// Only pre-built URLs exist; any other slug (or a villa under the wrong area) 404s instead of duplicating a page.
export const dynamicParams = false

// Scheduled articles join the reading list within the hour.
export const revalidate = 3600

export async function generateStaticParams() {
  return CURATED_VILLAS.map((villa) => ({ area: villa.areaSlug, slug: villa.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  return await villaMetadata(slug, "id")
}

export default async function IdVillaDetailPage({ params }: PageProps) {
  const { slug } = await params
  return <VillaDetailView slug={slug} locale="id" />
}
