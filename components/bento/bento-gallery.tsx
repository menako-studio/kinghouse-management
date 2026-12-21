"use client"

import { useState } from "react"
import Image from "next/image"
import { LayoutGrid } from "lucide-react"
import { PhotoLightboxModal } from "./photo-lightbox-modal"
import { useLocalization } from "@/lib/context/localization-context"

interface BentoGalleryProps {
  images: {
    url: string
    caption: string
    category: "exterior" | "living" | "bedroom" | "pool" | "bathroom" | "dining" | "garden" | "kitchen"
  }[]
  propertyName: string
}

/** Villa photos: one large and four small; any photo opens the lightbox at that photo. */
export function BentoGallery({ images, propertyName }: BentoGalleryProps) {
  const { tc } = useLocalization()
  const [openAt, setOpenAt] = useState<number | null>(null)

  return (
    <>
      <div className="vd-gal">
        {images.slice(0, 5).map((image, i) => {
          const caption = image.caption ? tc(image.caption) : `${propertyName} ${i + 1}`
          return (
            <button key={image.url} type="button" onClick={() => setOpenAt(i)} aria-label={tc("Open photo: {caption}", { caption })}>
              <Image
                src={image.url}
                alt=""
                fill
                sizes={i === 0 ? "(max-width: 1023px) 100vw, 600px" : "(max-width: 1023px) 50vw, 300px"}
                preload={i === 0}
                fetchPriority={i === 0 ? "high" : "auto"}
              />
            </button>
          )
        })}
        <button type="button" className="vd-all" onClick={() => setOpenAt(0)}>
          <LayoutGrid aria-hidden="true" />
          {tc("Show all {count} photos", { count: images.length })}
        </button>
      </div>

      <PhotoLightboxModal
        isOpen={openAt !== null}
        onClose={() => setOpenAt(null)}
        images={images}
        initialIndex={openAt ?? 0}
        propertyName={propertyName}
      />
    </>
  )
}
