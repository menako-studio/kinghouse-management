# Peak Season Pricing di Booking Sidebar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Harga widget booking villa Versatile House mengikuti musim (peak 27 Des–3 Jan, weekend Jumat/Sabtu, weekday) dan konfigurasi kamar dari jumlah tamu, sesuai daftar harga.

**Architecture:** Fungsi murni di `lib/pricing/stay-rates.ts` menghitung harga per malam dan total. `BookingSidebar` memakainya bila villa punya `stayConfigurations`; villa lain tetap memakai harga flat.

**Tech Stack:** TypeScript, React (Next.js), vitest.

**Spec:** [docs/superpowers/specs/2026-12-03-peak-season-pricing-design.md](../specs/2026-12-03-peak-season-pricing-design.md)

## Global Constraints

- Peak season: 27 Desember sampai 3 Januari, berulang tiap tahun (`from: "12-27"`, `to: "01-03"`).
- Malam yang jatuh di rentang peak (tanggal malam, inklusif) memakai `peakSeasonPriceIdr`; peak mengalahkan weekend.
- Weekend = malam Jumat (5) dan Sabtu (6), hari dari `getUTCDay()` pada tanggal ISO.
- Konfigurasi = yang `maxGuests` terkecil yang memuat jumlah tamu; di atas semua, pakai yang terbesar.
- Extra guest (`extraGuestPriceIdr`) tidak ditambahkan.
- Jangan commit.

## Review Focus

- Check-out 3 Jan: malam terakhir 2 Jan, bukan 3 Jan. Tes: 31 Des–3 Jan = 3 malam (31, 1, 2), semua peak.
- Rentang melintas tahun: malam 28 Des dan 2 Jan keduanya peak; 26 Des dan 4 Jan tidak.
- Tamu 0 atau tamu lebih dari 12: tidak crash, memakai konfigurasi terkecil / terbesar.
- Villa tanpa `stayConfigurations`: total tetap `villa.price.idr * malam`.
- Check-in tanpa check-out valid (malam < 1): total 0, tidak NaN.

---

### Task 1: Fungsi harga musiman

**Files:**
- Create: `lib/pricing/stay-rates.ts`
- Modify: `lib/types.ts` (tambah `PeakSeasonRange` dan field opsional `peakSeasonRanges?` pada `Villa`)
- Test: `tests/stay-rates.test.ts`

**Interfaces:**
- Consumes: `RoomStayConfiguration` dari `lib/types.ts`; `nightsBetween`, `addDays` dari `lib/funnel/availability.ts`.
- Produces:
  - `export interface PeakSeasonRange { from: string; to: string } // "MM-DD"`
  - `export function isPeakNight(isoDate: string, ranges: PeakSeasonRange[]): boolean`
  - `export function pickStayConfiguration(configs: RoomStayConfiguration[], guests: number): RoomStayConfiguration`
  - `export function nightRateIdr(isoDate: string, config: RoomStayConfiguration, ranges: PeakSeasonRange[]): number`
  - `export function stayTotalIdr(checkIn: string, checkOut: string, guests: number, configs: RoomStayConfiguration[], ranges: PeakSeasonRange[]): { nights: number; configuration: RoomStayConfiguration; nightlyIdr: number[]; baseTotalIdr: number }`

- [ ] **Step 1: Tulis tes yang gagal**

`tests/stay-rates.test.ts` harus memuat tes berikut (nilai dari daftar harga):

```ts
const ranges = [{ from: "12-27", to: "01-03" }]
const configs = [
  { bedrooms: 2, maxGuests: 4, weekdayPriceIdr: 1900000, weekendPriceIdr: 2490000, peakSeasonPriceIdr: 3500000, extraGuestPriceIdr: 300000 },
  { bedrooms: 3, maxGuests: 6, weekdayPriceIdr: 2600000, weekendPriceIdr: 3490000, peakSeasonPriceIdr: 4750000, extraGuestPriceIdr: 300000 },
  // ...4BR, 5BR, 6BR sesuai lib/data.ts
]
```

Asersi:
- `stayTotalIdr("2026-12-31", "2027-01-02", 2, configs, ranges)`: nights 2, nightlyIdr `[3500000, 3500000]`, baseTotalIdr `7000000`.
- `stayTotalIdr("2026-12-31", "2027-01-03", 2, configs, ranges).nights` = 3.
- `isPeakNight("2026-12-26", ranges)` false; `"2026-12-27"` true; `"2027-01-03"` true; `"2027-01-04"` false.
- `stayTotalIdr("2026-12-10", "2026-12-12", 2, ...)`: 10 Des Kamis (weekday, 1.900.000), 11 Jumat (weekend, 2.490.000): baseTotalIdr `4390000`.
- `pickStayConfiguration(configs, 2).bedrooms` = 2; `(configs, 5).bedrooms` = 3; `(configs, 12).bedrooms` = 6; `(configs, 0).bedrooms` = 2.
- Check-out sama dengan check-in: nights 0, baseTotalIdr 0.

- [ ] **Step 2: Jalankan tes, pastikan gagal**

Run: `npx vitest run tests/stay-rates.test.ts`
Expected: FAIL, modul `@/lib/pricing/stay-rates` belum ada.

- [ ] **Step 3: Implementasi fungsi di `lib/pricing/stay-rates.ts` dan tipe di `lib/types.ts`**

Pendekatan: `isPeakNight` membandingkan `isoDate.slice(5)` (MM-DD) dengan `from`/`to`; jika `from > to` rentang melintas tahun, cek `>= from || <= to`. `nightRateIdr` urutan: peak, lalu weekend (5/6), lalu weekday. `stayTotalIdr` memakai `nightsBetween` dan `addDays` untuk membuat daftar malam `checkIn … checkOut-1`.

- [ ] **Step 4: Jalankan tes, pastikan lulus**

Run: `npx vitest run tests/stay-rates.test.ts`
Expected: PASS, semua tes.

---

### Task 2: Data peak season untuk Versatile House

**Files:**
- Modify: `lib/data.ts` (blok villa `versatile-house-jagakarsa`, sejajar dengan `stayConfigurations`)

**Interfaces:**
- Consumes: `PeakSeasonRange` dari Task 1.
- Produces: `peakSeasonRanges: [{ from: "12-27", to: "01-03" }]` pada villa `versatile-house-jagakarsa`.

- [ ] **Step 1: Tambahkan field `peakSeasonRanges`** di villa Versatile House setelah blok `stayConfigurations`.

- [ ] **Step 2: Verifikasi tipe**

Run: `npx tsc --noEmit`
Expected: tidak ada error baru di file yang diubah.

---

### Task 3: Pakai fungsi baru di `BookingSidebar`

**Files:**
- Modify: `components/villas/booking-sidebar.tsx` (baris perhitungan `baseTotal`, sekitar baris 74–79, dan baris rincian harga)

**Interfaces:**
- Consumes: `stayTotalIdr` dari Task 1; `villa.stayConfigurations`, `villa.peakSeasonRanges` dari Task 2.

- [ ] **Step 1: Ganti perhitungan `baseTotal`**

Jika `villa.stayConfigurations` ada, `baseTotal = stayTotalIdr(checkIn, checkOut, Number(guestCount), villa.stayConfigurations, villa.peakSeasonRanges ?? []).baseTotalIdr`. Jika tidak, `villa.price.idr * nights` seperti sekarang.

- [ ] **Step 2: Rincian harga**

Baris pertama rincian tetap menampilkan `nightsLabel` dan `baseTotal`. Label `{formatPrice(villa.price.idr)} × {nightsLabel}` diganti dengan `nightsLabel` saja untuk villa dengan konfigurasi, agar tidak menampilkan harga weekday sebagai harga tetap.

- [ ] **Step 3: Verifikasi**

Run: `npx tsc --noEmit` dan `npx vitest run`
Expected: tes lama dan tes baru lulus. Jika ada tes lama yang bergantung pada `villa.price.idr * nights` untuk Versatile House, catat dan perbaiki hanya bila memang mencerminkan perilaku lama.

- [ ] **Step 4: Cek hasil yang dilaporkan**

Dengan check-in 31 Des 2026, check-out 2 Jan 2027, 2 tamu, `baseTotal` harus 7.000.000 dan estimasi total 8.330.000 (cleaning 350.000 + service fee 14% 980.000).

