"use client"

import { useEffect } from "react"
import Link from "@/components/ui/localized-link"
import { ArrowRight } from "lucide-react"
import { useLocalization } from "@/lib/context/localization-context"
import { WA_GUEST_NUMBER } from "@/lib/funnel/config"
import { MANAGED_AREAS } from "@/lib/constants"
import "@/components/villas/villa-catalog.css"
import "@/components/content/content.css"
import "@/components/content/remaining.css"

/** Error boundary for every public page (English and, via app/id/error.tsx, Indonesian). */
export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  const { language } = useLocalization()
  const isId = language === "ID"
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null
  const waText =
    (isId
      ? "Halo Kinghouse Concierge, halaman website gagal dimuat dan saya butuh bantuan."
      : "Hello Kinghouse Concierge, a page on your website failed to load and I need help.") +
    (digest ? ` Ref: ${digest}` : "")

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="vl ct">
      <div className="vl-wrap rm-nf rm-err">
        <div>
          <h1>{isId ? "Ada yang rusak di halaman ini." : "Something broke on this page."}</h1>
          <p className="ct-lead">
            {isId
              ? "Kesalahannya di sisi kami, bukan Anda. Coba lagi, atau lanjutkan dari salah satu pilihan ini."
              : "The fault is on our side, not yours. Try again, or carry on from one of these."}
          </p>
          <div className="ct-actions">
            <button type="button" className="vl-btn vl-btn-dark" onClick={() => retry()}>
              {isId ? "Coba lagi" : "Try again"}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </button>
            <Link href="/" className="vl-btn vl-btn-line">
              {isId ? "Kembali ke beranda" : "Return to home"}
            </Link>
            <a className="vl-link" href={`https://wa.me/${WA_GUEST_NUMBER}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener noreferrer">
              {isId ? "Tanya concierge lewat WhatsApp" : "Ask the concierge on WhatsApp"}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
          {digest && (
            <p className="rm-ref">
              {isId ? "Kode referensi " : "Reference "}
              <b>{digest}</b>
              {isId
                ? ". Pesan WhatsApp sudah menyertakannya, jadi kami bisa melacak masalahnya."
                : ". The WhatsApp message includes it, so we can find what went wrong."}
            </p>
          )}
        </div>
        <div>
          <h2 className="rm-sub" style={{ marginTop: 0 }}>
            {isId ? "Destinasi kami" : "Our destinations"}
          </h2>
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
