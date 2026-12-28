import type { Metadata } from "next"
import { OwnerServicesView } from "@/components/pages/owner-services-view"
import { localeAlternates } from "@/lib/i18n/site"
import { SITE_CONFIG, DEFAULT_OG_IMAGES } from "@/lib/constants"

const title = "Airbnb Property Management Jakarta | Kinghouse"
const description =
  "Airbnb & villa management in Jakarta: HK on Demand cleaning, Co-Hosting or Full Management from 15% (villas) or 23% (apartments), with 24/7 guest care."

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: [
    "airbnb property management jakarta",
    "jasa kelola airbnb jakarta",
    "villa management jabodetabek",
    "airbnb co-host jakarta",
    "manajemen villa jakarta selatan",
    "short term rental asset management",
  ],
  alternates: localeAlternates("/owner-services", "en"),
  openGraph: {
    images: DEFAULT_OG_IMAGES,
    title,
    description,
    url: `${SITE_CONFIG.baseUrl}/owner-services`,
    type: "website",
    siteName: "Kinghouse Management",
  },
  twitter: { card: "summary_large_image", title, description, images: DEFAULT_OG_IMAGES.map((i) => i.url) },
}

// Related articles appear on their publish date.
export const revalidate = 3600

export default function OwnerServicesPage() {
  return <OwnerServicesView locale="en" />
}
