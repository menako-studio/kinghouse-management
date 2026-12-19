"use client"

import { useId, useState } from "react"
import { createPortal } from "react-dom"
import { QrCode, X, Copy, Check, Printer } from "lucide-react"
import { ModalDialog } from "@/components/ui/modal-dialog"
import "@/components/ui/dialog.css"

interface QrModalProps {
  propertySlug: string
  propertyName: string
}

export function QrModal({ propertySlug, propertyName }: QrModalProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const titleId = useId()

  const stayUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/stay/${propertySlug}`
      : `https://www.kinghousemanagement.com/stay/${propertySlug}`

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=432x432&data=${encodeURIComponent(
    stayUrl,
  )}&bgcolor=ffffff&color=231f1a&margin=0`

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
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="vl-btn vl-btn-line rm-qr"
        aria-label="Tampilkan kode QR"
      >
        <QrCode aria-hidden="true" className="h-4 w-4" />
        <span>Kode QR</span>
      </button>

      {/* Portal: the trigger sits in the guide header, whose img/button rules would leak into the dialog. */}
      {isOpen &&
        createPortal(
          <ModalDialog onClose={() => setIsOpen(false)} aria-labelledby={titleId} className="vd-dlg">
            <div className="vd-dlg-c qr">
              <header>
                <div>
                  <h2 id={titleId}>Kode QR panduan tamu.</h2>
                  <p>{propertyName}</p>
                </div>
                <button type="button" onClick={() => setIsOpen(false)} className="vd-x" aria-label="Tutup">
                  <X aria-hidden="true" />
                </button>
              </header>
              <div className="vd-dlg-b">
                <div className="vd-qr">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qrImageUrl} alt={`Kode QR panduan tamu ${propertyName}`} />
                  <p>Scan untuk membuka WiFi, panduan villa, dan layanan tambahan.</p>
                </div>
                <div className="vd-lnk">
                  <output aria-label="Link halaman tamu">{stayUrl.replace(/^https?:\/\/(www\.)?/, "")}</output>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className={copied ? "vl-btn vl-btn-line ok" : "vl-btn vl-btn-line"}
                  >
                    {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                    <span aria-live="polite">{copied ? "Tersalin" : "Salin"}</span>
                  </button>
                </div>
              </div>
              <footer>
                <button type="button" onClick={handlePrint} className="vl-btn vl-btn-dark">
                  <Printer aria-hidden="true" />
                  Cetak kartu meja
                </button>
              </footer>
            </div>
          </ModalDialog>,
          document.body,
        )}
    </>
  )
}
