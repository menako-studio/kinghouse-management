"use client"

import { useLocalization } from "@/lib/context/localization-context"

/** Price in the visitor's chosen currency. The rest of the stay cards stay server-rendered. */
export function StayPrice({ idr }: { idr: number }) {
  const { formatPrice } = useLocalization()
  return <>{formatPrice(idr)}</>
}
