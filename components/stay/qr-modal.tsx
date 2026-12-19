"use client"

import { useId, useState } from "react"
import { QrCode, X, Copy, Check, Printer } from "lucide-react"
import { ModalDialog } from "@/components/ui/modal-dialog"

interface QrModalProps {
  propertySlug: string
  propertyName: string
}

export function QrModal({ propertySlug, propertyName }: QrModalProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const titleId = useId()

  const stayUrl = typeof window !== "undefined"
    ? `${window.location.origin}/stay/${propertySlug}`
    : `https://www.kinghousemanagement.com/stay/${propertySlug}`

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
    stayUrl
  )}&bgcolor=faf7f1&color=231f1a&margin=10`

  const handleCopy = () => {
    navigator.clipboard.writeText(stayUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className="vl-btn vl-btn-line rm-qr" aria-label="Tampilkan kode QR">
        <QrCode aria-hidden="true" className="h-4 w-4" />
        <span>Kode QR</span>
      </button>

      {isOpen && (
        <ModalDialog
          onClose={() => setIsOpen(false)}
          aria-labelledby={titleId}
          className="flex items-center justify-center bg-brand-charcoal/60 p-4 backdrop-blur-sm animate-kh-fade"
        >
          <div className="relative w-full max-w-sm rounded-3xl bg-brand-bone p-6 text-brand-charcoal shadow-2xl">
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Tutup"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-brand-warm-stone hover:bg-[#F3EFE6] transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="text-center mb-5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFE2CE] px-3 py-1 text-xs font-semibold text-[#6B4B2A] mb-3">
                Digital Guest Concendium
              </div>
              <h2 id={titleId} className="text-2xl font-medium font-serif">
                {propertyName}
              </h2>
              <p className="text-sm text-brand-warm-stone mt-1">
                Scan QR untuk membuka WiFi, panduan villa, & pesan layanan tambahan.
              </p>
            </div>

            {/* QR Code Container */}
            <div className="flex justify-center mb-5">
              <div className="rounded-2xl border border-[#E4DED2] bg-white p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrImageUrl}
                  alt={`QR Code for ${propertyName}`}
                  className="h-48 w-48 rounded-xl object-contain"
                />
              </div>
            </div>

            {/* Link Copy */}
            <div className="flex items-center gap-2 rounded-xl border border-[#E4DED2] bg-white p-2.5 mb-4">
              <input
                type="text"
                readOnly
                aria-label="Link halaman tamu"
                value={stayUrl}
                className="w-full bg-transparent text-sm text-brand-warm-stone font-mono"
              />
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 shrink-0 rounded-lg bg-[#F3EFE6] px-3 py-2 text-sm font-semibold text-brand-charcoal hover:bg-[#EFE2CE]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Tersalin" : "Salin"}
              </button>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handlePrint}
                className="flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-brand-charcoal py-2.5 text-sm font-semibold hover:bg-[#F3EFE6] transition-colors"
              >
                <Printer className="h-4 w-4" />
                Cetak Lembar Meja
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="flex min-h-11 items-center justify-center rounded-full bg-brand-charcoal py-2.5 text-sm font-semibold text-white hover:bg-[#6B4B2A] transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </ModalDialog>
      )}
    </>
  )
}
