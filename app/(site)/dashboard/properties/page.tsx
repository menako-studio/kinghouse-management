"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Check, Copy, X } from "lucide-react"
import { useMounted } from "@/lib/hooks/use-mounted"
import { CURATED_VILLAS } from "@/lib/data"
import { formatCurrency } from "@/lib/utils"

export default function DashboardPropertiesPage() {
  const mounted = useMounted()
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null)
  const [guideOpen, setGuideOpen] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)

  const icalUrl = (slug: string) =>
    `${mounted ? window.location.origin : "https://www.kinghousemanagement.com"}/api/ical/${slug}`

  const handleCopyIcal = async (slug: string) => {
    try {
      await navigator.clipboard.writeText(icalUrl(slug))
      setCopiedSlug(slug)
      setTimeout(() => setCopiedSlug(null), 2500)
    } catch {
      // Clipboard blocked: the read-only field below still lets the user select and copy by hand.
    }
  }

  useEffect(() => {
    if (!guideOpen) return
    dialogRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setGuideOpen(false)
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [guideOpen])

  return (
    <div className="kd-page">
      <div className="kd-ph">
        <div>
          <h1>Daftar properti</h1>
          <p>
            {CURATED_VILLAS.length} unit aktif. Tempel tautan iCal tiap villa ke Airbnb supaya tanggal yang sudah
            dipesan tidak bisa dipesan dua kali.
          </p>
        </div>
        <div className="kd-ph-a">
          <button type="button" className="kd-btn kd-btn-line" onClick={() => setGuideOpen(true)}>
            Cara menghubungkan ke Airbnb
          </button>
        </div>
      </div>

      <div className="kd-vgrid">
        {CURATED_VILLAS.map((villa) => (
          <article key={villa.id} className="kd-vc">
            <div className="kd-vc-img">
              <Image src={villa.heroImage} alt="" fill sizes="(max-width: 1023px) 100vw, 400px" />
            </div>
            <div className="kd-vc-b">
              <div>
                <h3>{villa.name}</h3>
                <p className="loc">{villa.location}</p>
              </div>
              <p className="kd-facts">
                <span>{villa.capacity.guests} tamu</span>
                <span>{villa.capacity.bedrooms} kamar tidur</span>
                <span>{villa.capacity.beds} kasur</span>
              </p>
              <div className="kd-vc-p">
                <b>
                  {villa.priceOnRequest ? "Tarif belum ditentukan" : formatCurrency(villa.price.idr, "IDR")}
                  {!villa.priceOnRequest && <small> / malam</small>}
                </b>
                {villa.rating > 0 ? (
                  <span className="kd-stars">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m12 2.8 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.6l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.8Z" />
                    </svg>
                    {villa.rating.toFixed(2).replace(".", ",")} <span>({villa.reviewsCount} ulasan)</span>
                  </span>
                ) : (
                  <span className="kd-tag">Listing baru</span>
                )}
              </div>
              <div className="kd-ical">
                <span className="kd-fld">
                  <span className="lb">Tautan kalender iCal</span>
                </span>
                <div className="kd-ical-r">
                  <input
                    type="text"
                    readOnly
                    aria-label={`Tautan iCal ${villa.name}`}
                    value={icalUrl(villa.slug).replace(/^https?:\/\//, "")}
                    onFocus={(e) => e.currentTarget.select()}
                    className="kd-inp ro"
                  />
                  <button
                    type="button"
                    className="kd-btn kd-btn-line kd-btn-s"
                    onClick={() => handleCopyIcal(villa.slug)}
                  >
                    {copiedSlug === villa.slug ? (
                      <Check className="kd-i" aria-hidden="true" />
                    ) : (
                      <Copy className="kd-i" aria-hidden="true" />
                    )}
                    <span aria-live="polite">{copiedSlug === villa.slug ? "Disalin" : "Salin"}</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="kd-vc-f">
              {villa.airbnbUrl && (
                <a className="kd-lnk" href={villa.airbnbUrl} target="_blank" rel="noopener noreferrer">
                  Lihat di Airbnb
                  <ArrowUpRight aria-hidden="true" />
                  <span className="sr-only"> (tab baru)</span>
                </a>
              )}
              <Link className="kd-lnk" href="/dashboard/seo">
                Atur tampilan Google<span className="sr-only"> untuk {villa.name}</span>
              </Link>
            </div>
          </article>
        ))}
      </div>

      {guideOpen && (
        <div className="kd-dlg" onClick={(e) => e.target === e.currentTarget && setGuideOpen(false)}>
          <div
            ref={dialogRef}
            tabIndex={-1}
            className="kd-dlg-c"
            role="dialog"
            aria-modal="true"
            aria-labelledby="guide-title"
          >
            <header>
              <div>
                <h2 id="guide-title">Menghubungkan kalender ke Airbnb</h2>
                <p>Sekali atur per villa, setelah itu berjalan sendiri.</p>
              </div>
              <button type="button" className="kd-ib" onClick={() => setGuideOpen(false)} aria-label="Tutup panduan">
                <X className="kd-i" aria-hidden="true" />
              </button>
            </header>
            <div className="kd-dlg-b">
              <ol className="kd-steps">
                <li>
                  <span className="kd-tag">1</span>
                  <span>
                    Salin tautan iCal villa dari halaman ini.
                    <em>Tombol Salin ada di kartu tiap villa.</em>
                  </span>
                </li>
                <li>
                  <span className="kd-tag">2</span>
                  <span>
                    Di Airbnb, buka Kalender, pilih listing, lalu Ketersediaan dan Hubungkan kalender lain.
                    <em>Tempel tautan tadi dan beri nama &quot;Kinghouse&quot;.</em>
                  </span>
                </li>
                <li>
                  <span className="kd-tag">3</span>
                  <span>
                    Airbnb memperbarui tanggal setiap beberapa jam.
                    <em>Booking WhatsApp yang dicatat di Kalender booking ikut menutup tanggal di Airbnb.</em>
                  </span>
                </li>
              </ol>
            </div>
            <div className="kd-dlg-f">
              <button type="button" className="kd-btn kd-btn-dark" onClick={() => setGuideOpen(false)}>
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
