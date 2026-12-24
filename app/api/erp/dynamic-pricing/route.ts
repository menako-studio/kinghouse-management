import { NextRequest, NextResponse } from "next/server"
import { generateDynamicPricing } from "@/lib/pricing/engine"
import { PricingStrategy } from "@/lib/pricing/types"
import {
  setPriceOverride,
  removePriceOverride,
  setPropertyRuleOverrides,
} from "@/lib/pricing/store"
import { getReservationsStore, setReservationsStore } from "@/lib/erp/store"
import { syncAllConfiguredProperties } from "@/lib/ical/sync"
import { getSupabaseServerClient } from "@/lib/supabase/server"
import { Reservation } from "@/lib/erp/types"
import { verifyAdminRequest } from "@/lib/auth-server"

export async function GET(request: NextRequest) {
  // Owner revenue, yield outlook and occupancy, and it can trigger an OTA sync: admin only.
  const admin = await verifyAdminRequest(request)
  if (!admin) {
    return NextResponse.json({ success: false, error: "Akses ditolak: Diperlukan sesi admin Kinghouse." }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const propertySlug = searchParams.get("propertySlug") || "versatile-house-jagakarsa"
    const strategy = (searchParams.get("strategy") || "balanced") as PricingStrategy
    const parsedHorizon = parseInt(searchParams.get("horizon") || "30", 10)
    const horizon = Number.isFinite(parsedHorizon) ? Math.min(Math.max(parsedHorizon, 1), 365) : 30
    const forceSync = searchParams.get("sync") === "true"

    // 1. Sync from Supabase PostgreSQL if configured
    const supabase = getSupabaseServerClient()
    if (supabase) {
      try {
        const { data, error } = await supabase.from("reservations").select("*")
        if (!error && data && data.length > 0) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mapped: Reservation[] = data.map((row: any) => ({
            id: row.id,
            propertyId: row.property_id,
            propertySlug: row.property_slug,
            propertyName: row.property_name,
            guestName: row.guest_name,
            guestPhone: row.guest_phone || undefined,
            guestEmail: row.guest_email || undefined,
            channel: row.channel,
            checkIn: typeof row.check_in === "string" ? row.check_in.split("T")[0] : row.check_in,
            checkOut: typeof row.check_out === "string" ? row.check_out.split("T")[0] : row.check_out,
            nights: Number(row.nights),
            guests: Number(row.guests),
            grossPayoutIdr: Number(row.gross_payout_idr),
            cleaningFeeIdr: Number(row.cleaning_fee_idr),
            feeTier: row.fee_tier,
            managementFeePercent: Number(row.management_fee_percent),
            managementFeeIdr: Number(row.management_fee_idr),
            netOwnerPayoutIdr: Number(row.net_owner_payout_idr),
            status: row.status,
            notes: row.notes || undefined,
            createdAt: row.created_at,
          }))
          // Replace, not merge: rows removed from the database must leave memory too.
          setReservationsStore(mapped)
        }
      } catch (err) {
        console.warn("Supabase query notice in dynamic pricing:", err)
      }
    }

    // 2. If store is empty or forced sync requested, proactively fetch actual Airbnb iCal feeds
    const currentStore = getReservationsStore()
    if (currentStore.length === 0 || forceSync) {
      try {
        await syncAllConfiguredProperties()
      } catch (err) {
        console.warn("iCal sync notice during dynamic pricing:", err)
      }
    }

    const pricingData = await generateDynamicPricing(propertySlug, strategy, horizon)

    return NextResponse.json({
      success: true,
      data: pricingData,
    })
  } catch (error: unknown) {
    // Log the detail server-side; never echo internal error text to the client.
    console.error("[dynamic-pricing]", error)
    return NextResponse.json({ success: false, error: "Failed to calculate dynamic pricing" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await verifyAdminRequest(request)
    if (!admin) {
      return NextResponse.json({ success: false, error: "Akses ditolak: Diperlukan sesi admin Kinghouse." }, { status: 401 })
    }

    const body = await request.json()
    const { action, propertySlug, date, overridePriceIdr, reason, rules } = body

    if (!propertySlug) {
      return NextResponse.json({ success: false, error: "propertySlug is required" }, { status: 400 })
    }

    if (action === "override") {
      if (!date || typeof overridePriceIdr !== "number" || overridePriceIdr <= 0) {
        return NextResponse.json(
          { success: false, error: "Valid date (YYYY-MM-DD) and positive overridePriceIdr required" },
          { status: 400 }
        )
      }

      setPriceOverride({
        propertySlug,
        date,
        overridePriceIdr: Math.round(overridePriceIdr),
        reason: reason || "Manual CMS Override",
        updatedAt: new Date().toISOString(),
      })

      return NextResponse.json({
        success: true,
        message: `Berhasil menetapkan override tarif Rp ${overridePriceIdr.toLocaleString("id-ID")} untuk tanggal ${date}`,
      })
    }

    if (action === "update-rules") {
      if (!rules || typeof rules !== "object") {
        return NextResponse.json({ success: false, error: "Invalid rules payload" }, { status: 400 })
      }

      setPropertyRuleOverrides(propertySlug, rules)

      return NextResponse.json({
        success: true,
        message: `Konfigurasi strategi tarif untuk ${propertySlug} berhasil diperbarui`,
      })
    }

    return NextResponse.json({ success: false, error: "Invalid action specified" }, { status: 400 })
  } catch (error: unknown) {
    // Log the detail server-side; never echo internal error text to the client.
    console.error("[dynamic-pricing]", error)
    return NextResponse.json({ success: false, error: "Failed to save pricing configuration" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const admin = await verifyAdminRequest(request)
    if (!admin) {
      return NextResponse.json({ success: false, error: "Akses ditolak: Diperlukan sesi admin Kinghouse." }, { status: 401 })
    }

    const body = await request.json()
    const { propertySlug, date } = body

    if (!propertySlug || !date) {
      return NextResponse.json(
        { success: false, error: "Both propertySlug and date are required" },
        { status: 400 }
      )
    }

    const removed = removePriceOverride(propertySlug, date)

    return NextResponse.json({
      success: true,
      removed,
      message: removed
        ? `Override tarif untuk tanggal ${date} berhasil dihapus. Kembali ke kalkulasi pintar.`
        : "Tidak ditemukan override untuk tanggal tersebut.",
    })
  } catch (error: unknown) {
    // Log the detail server-side; never echo internal error text to the client.
    console.error("[dynamic-pricing]", error)
    return NextResponse.json({ success: false, error: "Failed to delete pricing override" }, { status: 500 })
  }
}
