"use client"

import Link from "@/components/ui/localized-link"
import { ArrowRight } from "lucide-react"
import { useLocalization } from "@/lib/context/localization-context"
import { WA_GUEST_NUMBER } from "@/lib/funnel/config"
import { MANAGED_AREAS } from "@/lib/constants"
import "@/components/villas/villa-catalog.css"
import "@/components/content/content.css"
import "@/components/content/remaining.css"

export default function NotFound() {
  const { language } = useLocalization()
  const isId = language === "ID"
  const waText = isId
    ? "Halo Kinghouse Concierge, saya mengalami kendala tautan halaman pada website dan butuh bantuan."
    : "Hello Kinghouse Concierge, I encountered an unmapped page on your website and require assistance."

  return (
    <main className="vl ct">
      <div className="vl-wrap rm-nf">
        <p className="rm-num" aria-hidden="true">
          404
        </p>
        <div>
          <h1>{isId ? "Halaman ini tidak ada." : "This page is not here."}</h1>
          <p className="ct-lead">
            {isId ? "Tautannya mungkin sudah lama atau salah ketik. Mulai dari salah satu pilihan di bawah." : "The link may be old or mistyped. Start from one of these instead."}
          </p>
          <div className="ct-actions">
            <Link href="/" className="vl-btn vl-btn-dark">
              {isId ? "Kembali ke beranda" : "Return to home"}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link href="/villas" className="vl-btn vl-btn-line">
              {isId ? "Lihat villa" : "Explore villas"}
            </Link>
            <a className="vl-link" href={`https://wa.me/${WA_GUEST_NUMBER}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener noreferrer">
              {isId ? "Tanya concierge lewat WhatsApp" : "Ask the concierge on WhatsApp"}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
          <h2 className="rm-sub">{isId ? "Destinasi kami" : "Our destinations"}</h2>
          <ul className="rm-areas">
            {MANAGED_AREAS.map((area) => (
              <li key={area.slug}>
                <Link href={`/locations/${area.slug}`}>
                  {area.name}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}
