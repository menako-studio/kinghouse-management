"use client"

import { useState, useMemo } from "react"
import { MessageCircle, Minus, Plus } from "lucide-react"
import { UpsellService } from "@/lib/guest-guide/types"
import {
  calculateUpsellOrder,
  generateUpsellWhatsAppUrl,
  SelectedUpsellItem,
} from "@/lib/guest-guide/calculations"

interface UpsellMenuProps {
  services: UpsellService[]
  propertySlug: string
  propertyName: string
  whatsappPhone: string
}

export function UpsellMenu({
  services,
  propertySlug,
  propertyName,
  whatsappPhone,
}: UpsellMenuProps) {
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [guestName, setGuestName] = useState("")
  const [notes, setNotes] = useState("")

  // Filter services applicable to this property
  const availableServices = useMemo(() => {
    return services.filter(
      (s) => !s.applicableSlugs || s.applicableSlugs.includes(propertySlug)
    )
  }, [services, propertySlug])

  const selectedItems: SelectedUpsellItem[] = useMemo(() => {
    return Object.entries(quantities)
      .filter(([, qty]) => qty > 0)
      .map(([serviceId, quantity]) => ({ serviceId, quantity }))
  }, [quantities])

  const orderSummary = useMemo(() => {
    return calculateUpsellOrder(selectedItems)
  }, [selectedItems])

  const handleIncrement = (id: string) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1,
    }))
  }

  const handleDecrement = (id: string) => {
    setQuantities((prev) => {
      const current = prev[id] || 0
      if (current <= 1) {
        const copy = { ...prev }
        delete copy[id]
        return copy
      }
      return { ...prev, [id]: current - 1 }
    })
  }

  const whatsappUrl = useMemo(() => {
    return generateUpsellWhatsAppUrl(
      whatsappPhone,
      propertyName,
      guestName,
      orderSummary,
      notes
    )
  }, [whatsappPhone, propertyName, guestName, orderSummary, notes])

  const formatIdr = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val)
  }

  return (
    <div>
      <h2 className="rm-h">Layanan tambahan.</h2>
      <p className="rm-sub-p">Pesan langsung ke tim Kinghouse lewat WhatsApp, tanpa biaya platform.</p>

      <div className="rm-exs">
        {availableServices.map((service) => {
          const qty = quantities[service.id] || 0
          return (
            <div key={service.id} className="rm-ex">
              <div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>
              <div className="rm-ex-r">
                <b>{formatIdr(service.priceIdr)}</b>
                <span>/ {service.unit}</span>
                {qty > 0 ? (
                  <div className="rm-qty">
                    <button type="button" aria-label={`Kurangi ${service.title}`} onClick={() => handleDecrement(service.id)}>
                      <Minus aria-hidden="true" className="h-4 w-4" />
                    </button>
                    <output aria-live="polite">{qty}</output>
                    <button type="button" aria-label={`Tambah ${service.title}`} onClick={() => handleIncrement(service.id)}>
                      <Plus aria-hidden="true" className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <button type="button" className="vl-btn vl-btn-line" onClick={() => handleIncrement(service.id)}>
                    Tambah
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {orderSummary.items.length > 0 && (
        <div className="rm-order">
          <p className="rm-total">
            {orderSummary.items.length} layanan dipilih <b>{formatIdr(orderSummary.totalAmountIdr)}</b>
          </p>
          <label>
            Nama tamu (opsional)
            <input type="text" value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Contoh: Budi Santoso" autoComplete="name" />
          </label>
          <label>
            Catatan waktu atau permintaan
            <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Contoh: Siapkan sebelum jam 17:00" />
          </label>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="vl-btn rm-wa">
            <MessageCircle aria-hidden="true" className="h-4 w-4" />
            Kirim pesanan lewat WhatsApp
          </a>
        </div>
      )}
    </div>
  )
}
