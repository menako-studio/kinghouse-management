import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Metadata } from "next"
import { ChevronLeft, MessageCircle } from "lucide-react"
import { GUEST_COMPENDIUMS, UPSELL_SERVICES } from "@/lib/guest-guide/data"
import { WifiWidget } from "@/components/stay/wifi-widget"
import { UpsellMenu } from "@/components/stay/upsell-menu"
import { GuideSection } from "@/components/stay/guide-section"
import { QrModal } from "@/components/stay/qr-modal"
import "@/components/villas/villa-catalog.css"
import "@/components/content/content.css"
import "@/components/content/remaining.css"

interface PageProps {
  params: Promise<{
    slug: string
  }>
}

// Only pre-built URLs exist; any other slug (or a villa under the wrong area) 404s instead of duplicating a page.
export const dynamicParams = false

export async function generateStaticParams() {
  return Object.keys(GUEST_COMPENDIUMS).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const compendium = GUEST_COMPENDIUMS[slug]

  if (!compendium) {
    return {
      title: "Digital Guest Guide",
      robots: { index: false, follow: false },
    }
  }

  return {
    title: `Guest Guide • ${compendium.propertyName}`,
    description: `Buku panduan digital, password WiFi, petunjuk check-in, dan pemesanan layanan tambahan untuk ${compendium.propertyName}.`,
    alternates: { canonical: `/stay/${slug}` },
    // Guest-only page with WiFi details: never index.
    robots: { index: false, follow: false },
  }
}

export default async function GuestStayPage({ params }: PageProps) {
  const { slug } = await params
  const compendium = GUEST_COMPENDIUMS[slug]

  if (!compendium) {
    notFound()
  }

  const directWaUrl = `https://wa.me/${compendium.whatsappConciergePhone}?text=${encodeURIComponent(
    `Halo Concierge Kinghouse! Saya sedang menginap di ${compendium.propertyName} dan membutuhkan bantuan operasional.`
  )}`

  return (
    <main className="vl ct">
      <header className="rm-bar">
        <div className="vl-wrap">
          <Link href="/stay" className="rm-back">
            <ChevronLeft aria-hidden="true" className="h-[18px] w-[18px]" />
            <span>Semua properti</span>
          </Link>
          <div className="rm-bar-r">
            <QrModal propertySlug={compendium.propertySlug} propertyName={compendium.propertyName} />
            <a href={directWaUrl} target="_blank" rel="noopener noreferrer" className="vl-btn rm-wa">
              <MessageCircle aria-hidden="true" className="h-4 w-4" />
              <span>Bantuan WA</span>
            </a>
          </div>
        </div>
      </header>

      <div className="vl-wrap">
        <figure className="rm-gh">
          <Image src={compendium.heroImage} alt={compendium.propertyName} fill sizes="(max-width: 1400px) 100vw, 1360px" priority style={{ objectFit: "cover" }} />
        </figure>
        <div className="rm-gt">
          <h1>{compendium.propertyName}</h1>
          <p className="rm-area">{compendium.area} · Dikelola Kinghouse</p>
        </div>

        <div className="rm-gg">
          <aside className="rm-side">
            <WifiWidget wifi={compendium.wifi} />
            <div className="rm-help">
              <h2>Butuh bantuan?</h2>
              <p>Tim dan caretaker kami siap membantu, dari token listrik sampai linen tambahan.</p>
              <a href={directWaUrl} target="_blank" rel="noopener noreferrer" className="vl-btn vl-btn-bone">
                <MessageCircle aria-hidden="true" className="h-4 w-4" />
                Hubungi lewat WhatsApp
              </a>
            </div>
          </aside>
          <div>
            <GuideSection
              access={compendium.access}
              houseRules={compendium.houseRules}
              appliances={compendium.appliances}
              localGuide={compendium.localGuide}
            />
            <UpsellMenu
              services={UPSELL_SERVICES}
              propertySlug={compendium.propertySlug}
              propertyName={compendium.propertyName}
              whatsappPhone={compendium.whatsappConciergePhone}
            />
          </div>
        </div>
      </div>
    </main>
  )
}
