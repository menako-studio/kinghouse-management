import { NextRequest, NextResponse } from "next/server"
import { ReservationSchema, ReservationAmountSchema } from "@/lib/validations"
import { calculateReservationPayout } from "@/lib/erp/calculations"
import { Reservation } from "@/lib/erp/types"
import { getSupabaseServerClient } from "@/lib/supabase/server"
import {
  getReservationsStore,
  upsertReservationsToStore,
  deleteReservationFromStore,
} from "@/lib/erp/store"
import { syncAllConfiguredProperties } from "@/lib/ical/sync"
import { verifyAdminRequest } from "@/lib/auth-server"
import { isSafeIdentifier } from "@/lib/validations"

// Map snake_case database row to TypeScript domain model
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRowToReservation(row: any): Reservation {
  return {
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
    amountRecorded: row.amount_recorded ?? undefined,
    feeTier: row.fee_tier,
    managementFeePercent: Number(row.management_fee_percent),
    managementFeeIdr: Number(row.management_fee_idr),
    netOwnerPayoutIdr: Number(row.net_owner_payout_idr),
    status: row.status,
    notes: row.notes || undefined,
    createdAt: row.created_at,
  }
}

export async function GET(request: NextRequest) {
  // Guest contact details and owner finances: admin session only.
  const admin = await verifyAdminRequest(request)
  if (!admin) {
    return NextResponse.json({ error: "Akses ditolak: Diperlukan sesi admin Kinghouse." }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const propertyId = searchParams.get("propertyId")
  if (propertyId && !isSafeIdentifier(propertyId)) {
    return NextResponse.json({ error: "propertyId tidak valid." }, { status: 400 })
  }
  const channel = searchParams.get("channel")
  const forceSync = searchParams.get("sync") === "true"

  const supabase = getSupabaseServerClient()

  if (supabase) {
    try {
      let query = supabase.from("reservations").select("*").order("check_in", { ascending: false })

      if (propertyId) {
        query = query.or(`property_id.eq.${propertyId},property_slug.eq.${propertyId}`)
      }
      if (channel) {
        query = query.ilike("channel", channel)
      }

      const { data, error } = await query

      if (error) throw error
      if (data && data.length > 0) {
        const mapped = data.map(mapRowToReservation)
        upsertReservationsToStore(mapped)
        return NextResponse.json({
          success: true,
          source: "supabase",
          total: mapped.length,
          reservations: mapped,
        })
      }
    } catch (err) {
      // Database configured but unreadable: the memory store would show totals of Rp 0 as if they were real.
      console.error("Supabase reservations query failed:", err)
      return NextResponse.json({ error: "Data reservasi tidak bisa dimuat dari database. Coba lagi." }, { status: 502 })
    }
  }

  // If local store is empty or forced sync requested, automatically pull actual Airbnb iCal feeds
  let storeReservations = getReservationsStore()
  if (storeReservations.length === 0 || forceSync) {
    try {
      await syncAllConfiguredProperties()
      storeReservations = getReservationsStore()
    } catch (err) {
      console.warn("Auto iCal sync error:", err)
    }
  }

  let filtered = [...storeReservations]
  if (propertyId) {
    filtered = filtered.filter((r) => r.propertyId === propertyId || r.propertySlug === propertyId)
  }
  if (channel) {
    filtered = filtered.filter((r) => r.channel.toLowerCase() === channel.toLowerCase())
  }

  return NextResponse.json({
    success: true,
    source: "actual-sync",
    total: filtered.length,
    reservations: filtered,
  })
}

export async function POST(request: NextRequest) {
  try {
    const admin = await verifyAdminRequest(request)
    if (!admin) {
      return NextResponse.json({ error: "Akses ditolak: Diperlukan sesi admin Kinghouse." }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const parseResult = ReservationSchema.safeParse(body)

    if (!parseResult.success) {
      const firstError = parseResult.error.issues[0]?.message || "Data reservasi tidak valid."
      return NextResponse.json({ error: firstError, issues: parseResult.error.issues }, { status: 400 })
    }

    const data = parseResult.data

    // Automatically compute net payout and commission breakdown
    const payoutCalculations = calculateReservationPayout(
      data.grossPayoutIdr,
      data.cleaningFeeIdr,
      data.feeTier
    )

    const newReservation: Reservation = {
      id: `RES-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      propertyId: data.propertyId,
      propertySlug: data.propertyName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      propertyName: data.propertyName,
      guestName: data.guestName,
      guestPhone: data.guestPhone,
      guestEmail: data.guestEmail,
      channel: data.channel,
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      nights: data.nights,
      guests: data.guests,
      grossPayoutIdr: data.grossPayoutIdr,
      cleaningFeeIdr: data.cleaningFeeIdr,
      feeTier: data.feeTier,
      managementFeePercent: payoutCalculations.managementFeePercent,
      managementFeeIdr: payoutCalculations.managementFeeIdr,
      netOwnerPayoutIdr: payoutCalculations.netOwnerPayoutIdr,
      status: data.status,
      notes: data.notes,
      amountRecorded: true,
      createdAt: new Date().toISOString(),
    }

    const supabase = getSupabaseServerClient()

    if (supabase) {
      try {
        const { error } = await supabase.from("reservations").insert({
          id: newReservation.id,
          property_id: newReservation.propertyId,
          property_slug: newReservation.propertySlug,
          property_name: newReservation.propertyName,
          guest_name: newReservation.guestName,
          guest_phone: newReservation.guestPhone || null,
          guest_email: newReservation.guestEmail || null,
          channel: newReservation.channel,
          check_in: newReservation.checkIn,
          check_out: newReservation.checkOut,
          nights: newReservation.nights,
          guests: newReservation.guests,
          gross_payout_idr: newReservation.grossPayoutIdr,
          cleaning_fee_idr: newReservation.cleaningFeeIdr,
          fee_tier: newReservation.feeTier,
          management_fee_percent: newReservation.managementFeePercent,
          management_fee_idr: newReservation.managementFeeIdr,
          net_owner_payout_idr: newReservation.netOwnerPayoutIdr,
          status: newReservation.status,
          notes: newReservation.notes || null,
          amount_recorded: true,
          created_at: newReservation.createdAt,
        })

        if (error) throw error
        upsertReservationsToStore([newReservation])
        return NextResponse.json({
          success: true,
          source: "supabase",
          message: "Reservasi berhasil disimpan ke Supabase Database.",
          reservation: newReservation,
        }, { status: 201 })
      } catch (err) {
        // The database is configured but refused the write. Saving to the per-instance
        // memory store here would report success for data that disappears on the next deploy.
        console.error("Supabase reservation insert failed:", err)
        return NextResponse.json({ error: "Database gagal menyimpan data. Tidak ada yang tersimpan, coba lagi." }, { status: 502 })
      }
    }

    upsertReservationsToStore([newReservation])

    return NextResponse.json({
      success: true,
      source: "actual-store",
      message: "Reservasi berhasil ditambahkan ke kalender ERP.",
      reservation: newReservation,
    }, { status: 201 })
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses data reservasi." },
      { status: 500 }
    )
  }
}

/** Staff enter the real amounts for a reservation (typically an iCal one, which has none). */
export async function PATCH(request: NextRequest) {
  try {
    const admin = await verifyAdminRequest(request)
    if (!admin) {
      return NextResponse.json({ error: "Akses ditolak: Diperlukan sesi admin Kinghouse." }, { status: 401 })
    }

    const parsed = ReservationAmountSchema.safeParse(await request.json().catch(() => ({})))
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data nominal tidak valid." }, { status: 400 })
    }
    const { id, grossPayoutIdr, cleaningFeeIdr, feeTier } = parsed.data
    const payout = calculateReservationPayout(grossPayoutIdr, cleaningFeeIdr, feeTier)

    const supabase = getSupabaseServerClient()
    if (supabase) {
      const { data, error } = await supabase
        .from("reservations")
        .update({
          gross_payout_idr: grossPayoutIdr,
          cleaning_fee_idr: cleaningFeeIdr,
          fee_tier: feeTier,
          management_fee_percent: payout.managementFeePercent,
          management_fee_idr: payout.managementFeeIdr,
          net_owner_payout_idr: payout.netOwnerPayoutIdr,
          amount_recorded: true,
        })
        .eq("id", id)
        .select("*")
      if (error) {
        console.error("Supabase reservation amount update failed:", error)
        return NextResponse.json({ error: "Database gagal menyimpan nominal. Tidak ada yang berubah, coba lagi." }, { status: 502 })
      }
      if (!data?.length) {
        return NextResponse.json({ error: "Reservasi tidak ditemukan." }, { status: 404 })
      }
      const reservation = mapRowToReservation(data[0])
      upsertReservationsToStore([reservation])
      return NextResponse.json({ success: true, reservation })
    }

    const current = getReservationsStore().find((r) => r.id === id)
    if (!current) {
      return NextResponse.json({ error: "Reservasi tidak ditemukan." }, { status: 404 })
    }
    const reservation: Reservation = {
      ...current,
      grossPayoutIdr,
      cleaningFeeIdr,
      feeTier,
      managementFeePercent: payout.managementFeePercent,
      managementFeeIdr: payout.managementFeeIdr,
      netOwnerPayoutIdr: payout.netOwnerPayoutIdr,
      amountRecorded: true,
    }
    upsertReservationsToStore([reservation])
    return NextResponse.json({ success: true, reservation })
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan nominal." }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const admin = await verifyAdminRequest(request)
    if (!admin) {
      return NextResponse.json({ error: "Akses ditolak: Diperlukan sesi admin Kinghouse." }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "ID reservasi wajib diisi." }, { status: 400 })
    }

    const supabase = getSupabaseServerClient()
    if (supabase) {
      try {
        const { error } = await supabase.from("reservations").delete().eq("id", id)
        if (error) throw error
      } catch (err) {
        console.error("Supabase reservation delete failed:", err)
        return NextResponse.json({ error: "Database gagal menghapus data. Tidak ada yang dihapus, coba lagi." }, { status: 502 })
      }
    }

    deleteReservationFromStore(id)

    return NextResponse.json({
      success: true,
      message: `Reservasi #${id} berhasil dihapus.`,
    })
  } catch {
    return NextResponse.json({ error: "Gagal menghapus reservasi." }, { status: 500 })
  }
}
