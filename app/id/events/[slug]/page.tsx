import type { Metadata } from "next"
import { VILLA_EVENTS } from "@/lib/data"
import { EventDetailView, eventDetailMetadata } from "@/components/pages/event-detail-view"

interface PageProps {
  params: Promise<{ slug: string }>
}

// Only pre-built URLs exist; any other slug (or a villa under the wrong area) 404s instead of duplicating a page.
export const dynamicParams = false

// Scheduled articles join "Read before you book" on their publish time.
export const revalidate = 3600

export async function generateStaticParams() {
  return VILLA_EVENTS.map((event) => ({ slug: event.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  return eventDetailMetadata(slug, "id")
}

export default async function IdEventDetailPage({ params }: PageProps) {
  const { slug } = await params
  return <EventDetailView slug={slug} locale="id" />
}
