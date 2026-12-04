"use client"

import { useEffect } from "react"
import { trackViewItem } from "@/lib/analytics"
import { currentProperty } from "@/lib/funnel/page-context"

interface PropertyViewTrackerProps {
  propertyId: string
  propertyName: string
  area: string
  price: number
  currency?: string
}

export function PropertyViewTracker({
  propertyId,
  propertyName,
  area,
  price,
  currency = "IDR",
}: PropertyViewTrackerProps) {
  useEffect(() => {
    trackViewItem({
      propertyId,
      propertyName,
      area,
      price,
      currency,
    })
  }, [propertyId, propertyName, area, price, currency])

  // Let the floating WhatsApp button name this villa; clear it when the visitor leaves the page.
  useEffect(() => {
    currentProperty.set(propertyName)
    return () => currentProperty.set(undefined)
  }, [propertyName])

  return null
}
