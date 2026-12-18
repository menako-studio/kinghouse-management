"use client"

import { useEffect, useId, useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { ModalDialog } from "@/components/ui/modal-dialog"
import { useLocalization } from "@/lib/context/localization-context"

export interface LightboxPhoto {
  src: string
  /** Short group label shown above the caption (e.g. "Ceremony"). Already translated. */
  label?: string
  caption: string
}

/** Full-screen photo viewer for the events pages: previous/next, arrow keys, Esc (from ModalDialog). Mount only while open. */
export function EventLightbox({ photos, start, onClose }: { photos: LightboxPhoto[]; start: number; onClose: () => void }) {
  const { tc } = useLocalization()
  const [i, setI] = useState(start)
  const titleId = useId()
  const n = photos.length
  const photo = photos[i]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setI((x) => (x + 1) % n)
      if (e.key === "ArrowLeft") setI((x) => (x - 1 + n) % n)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [n])

  return (
    <ModalDialog onClose={onClose} aria-labelledby={titleId} className="evlb">
      <div className="evlb-in">
        <button type="button" className="evlb-x" onClick={onClose} aria-label={tc("Close photo")}>
          <X aria-hidden="true" />
        </button>
        <div className="evlb-img">
          <Image key={photo.src} src={photo.src} alt="" fill sizes="(max-width: 1100px) 100vw, 1100px" />
        </div>
        <div className="evlb-bar">
          <div>
            {photo.label && <b>{photo.label}</b>}
            <span id={titleId}>{photo.caption}</span>
          </div>
          {n > 1 && (
            <div className="evlb-nav">
              <button type="button" onClick={() => setI((x) => (x - 1 + n) % n)} aria-label={tc("Previous photo")}>
                <ChevronLeft aria-hidden="true" />
              </button>
              <span aria-live="polite">
                {i + 1} / {n}
              </span>
              <button type="button" onClick={() => setI((x) => (x + 1) % n)} aria-label={tc("Next photo")}>
                <ChevronRight aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </ModalDialog>
  )
}
