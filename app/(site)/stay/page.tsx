import Link from "next/link"
import Image from "next/image"
import { Metadata } from "next"
import { ArrowRight } from "lucide-react"
import { GUEST_COMPENDIUMS } from "@/lib/guest-guide/data"
import { Reveal } from "@/components/home/reveal"
import "@/components/villas/villa-catalog.css"
import "@/components/content/content.css"
import "@/components/content/remaining.css"

export const metadata: Metadata = {
  title: "Digital Guest Guide & Concierge",
  description:
    "Panduan digital tamu, petunjuk check-in, password WiFi instan, dan layanan concierge 24/7 untuk villa & apartemen kelolaan Kinghouse.",
  alternates: {
    canonical: "/stay",
  },
  // Guest-only pages (check-in steps, WiFi details): keep them out of search results.
  robots: { index: false, follow: false },
}

export default function GuestDirectoryPage() {
  const properties = Object.values(GUEST_COMPENDIUMS)

  return (
    <main className="vl ct">
      <header className="rm-bar">
        <div className="vl-wrap">
          <Link href="/">
            <Image src="/brand/logo-secondary-charcoal.svg" alt="Kinghouse Management" width={160} height={46} priority />
          </Link>
          <div className="rm-bar-r">
            <Link href="/" className="rm-home">
              Ke beranda
            </Link>
          </div>
        </div>
      </header>

      <div className="vl-wrap rm-stay">
        <h1>Panduan digital untuk tamu.</h1>
        <p className="ct-lead">
          Pilih properti tempat Anda menginap untuk melihat password WiFi, cara check-in, aturan rumah, dan layanan tambahan.
        </p>
        <div className="rm-props">
          {properties.map((prop, index) => (
            <Reveal key={prop.propertySlug}>
              <Link href={`/stay/${prop.propertySlug}`} className="rm-prop">
                <figure>
                  <Image
                    src={prop.heroImage}
                    alt=""
                    fill
                    sizes="(max-width: 700px) 100vw, 560px"
                    priority={index < 2}
                  />
                </figure>
                <p className="rm-area">{prop.area}</p>
                <h2>{prop.propertyName}</h2>
                <span className="vl-link">
                  Buka panduan
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </main>
  )
}
