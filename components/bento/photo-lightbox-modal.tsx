"use client"

import { useEffect, useId, useRef, useState, useCallback } from "react"
import Image from "next/image"
import { X, ChevronLeft, ChevronRight } from "lucide-react"
import { ModalDialog } from "@/components/ui/modal-dialog"
import { useLocalization } from "@/lib/context/localization-context"
import "@/components/ui/dialog.css"

interface PhotoLightboxModalProps {
  isOpen: boolean
  onClose: () => void
  images: {
    url: string
    caption: string
    category: string
  }[]
  initialIndex?: number
  propertyName: string
}

/** Full-screen photo viewer: arrows (buttons or keys) step through, the strip jumps, Esc closes. */
export function PhotoLightboxModal({ isOpen, onClose, images, initialIndex = 0, propertyName }: PhotoLightboxModalProps) {
  const { tc } = useLocalization()
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const [lastInitialIndex, setLastInitialIndex] = useState(initialIndex)
  const titleId = useId()
  const stripRef = useRef<HTMLDivElement>(null)

  // Reset to the requested photo when reopened at a new index (state adjusted during render).
  if (initialIndex !== lastInitialIndex) {
    setLastInitialIndex(initialIndex)
    setCurrentIndex(initialIndex)
  }

  const nextPhoto = useCallback(() => setCurrentIndex((i) => (i + 1) % images.length), [images.length])
  const prevPhoto = useCallback(() => setCurrentIndex((i) => (i - 1 + images.length) % images.length), [images.length])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      // Esc is handled by the native dialog.
      if (e.key === "ArrowRight") nextPhoto()
      if (e.key === "ArrowLeft") prevPhoto()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [isOpen, nextPhoto, prevPhoto])

  // Keep the current thumbnail in view.
  useEffect(() => {
    stripRef.current?.children[currentIndex]?.scrollIntoView({ block: "nearest", inline: "center" })
  }, [currentIndex, isOpen])

  if (!isOpen) return null

  const current = images[currentIndex]
  const caption = current.caption ? tc(current.caption) : `${propertyName} ${currentIndex + 1}`

  return (
    <ModalDialog onClose={onClose} aria-labelledby={titleId} className="vd-lb">
      <header>
        <h2 id={titleId}>
          <span className="sr-only">{propertyName}, </span>
          {currentIndex + 1} / {images.length}
        </h2>
        <span className="c">{caption}</span>
        <button type="button" className="vd-x" onClick={onClose} aria-label={tc("Close photos")}>
          <X aria-hidden="true" />
        </button>
      </header>

      <figure className="vd-lb-fig">
        <Image key={current.url} src={current.url} alt={caption} fill sizes="100vw" />
      </figure>
      <button type="button" className="vd-nav p" onClick={prevPhoto} aria-label={tc("Previous photo")}>
        <ChevronLeft aria-hidden="true" />
      </button>
      <button type="button" className="vd-nav n" onClick={nextPhoto} aria-label={tc("Next photo")}>
        <ChevronRight aria-hidden="true" />
      </button>

      <div className="vd-th" ref={stripRef}>
        {images.map((img, idx) => (
          <button
            key={img.url}
            type="button"
            onClick={() => setCurrentIndex(idx)}
            aria-current={idx === currentIndex}
            aria-label={tc("View photo {n}", { n: idx + 1 })}
          >
            <Image src={img.url} alt="" fill sizes="76px" />
          </button>
        ))}
      </div>
    </ModalDialog>
  )
}
