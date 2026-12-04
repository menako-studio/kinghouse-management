# Peak Season Pricing di Booking Sidebar — Design

Status: menunggu persetujuan
Ukuran: kecil (satu komponen, satu file data)

## Tujuan (why)

Widget booking di halaman villa menghitung semua malam dengan harga flat `villa.price.idr` (Rp 1.900.000). Akibatnya periode tahun baru tampil dengan harga weekday, padahal daftar harga resmi punya kolom Peak Season. Feedback Reizky: tahun baru harus masuk peak season. Tujuannya: total di widget sama dengan yang dihitung dari daftar harga.

## Tujuan dan non-tujuan

- Tujuan: harga per malam di widget mengikuti musim (peak / weekend / weekday) dan konfigurasi kamar dari daftar harga.
- Bukan tujuan: mengubah dynamic pricing engine (`lib/pricing/`), mengubah tabel harga di halaman event, atau mengubah biaya extra guest.
- Anti-tujuan: total yang tampil di widget tidak boleh berbeda dengan daftar harga untuk malam yang sama.

## Keputusan dari Anda

- Peak season: **27 Desember sampai 3 Januari**.

## Keputusan saya (bisa dikoreksi)

1. **Berulang setiap tahun.** Rentang disimpan sebagai tanggal bulan-hari (27/12 – 03/01), bukan tanggal tahun 2026 saja. Jika tidak, aturan kedaluwarsa setelah 2027.
2. **Malam dihitung per tanggal malam.** Malam yang jatuh di 27 Des s/d 3 Jan memakai harga peak. Check-out 3 Jan berarti malam terakhir 2 Jan.
3. **Weekend = malam Jumat dan Sabtu**, sama dengan asumsi di `lib/pricing/engine.ts`. Peak mengalahkan weekend jika keduanya berlaku.
4. **Konfigurasi kamar dari jumlah tamu.** Pakai konfigurasi terkecil yang `maxGuests`-nya memuat jumlah tamu. Di atas 12 tamu, pakai 6BR dan beri catatan ke tamu lewat WhatsApp. Default 2 tamu tetap 2BR, sehingga tampilan awal tidak berubah.
5. **Extra guest (Rp 300.000/pax) tidak ditambahkan** di perubahan ini. Saya catat sebagai pekerjaan terpisah karena daftar harga belum menjelaskan kapan biaya itu berlaku.

## Pendekatan

- **A. Hitung di komponen (dipilih).** Tambah fungsi murni `nightlyRateIdr(date, stayConfig, peakRanges)` dan `stayTotal(checkIn, checkOut, guests)` di `lib/funnel/` atau `lib/pricing/stay-rates.ts`, lalu panggil dari `BookingSidebar`. Perubahan kecil dan mudah diuji.
- B. Lewat dynamic pricing engine. Ditolak: engine menghitung per villa dengan multiplier, bukan harga kamar, dan mengubah hasilnya akan memengaruhi dashboard.
- C. Lewat API baru. Ditolak: tidak ada kebutuhan server, dan widget sudah menghitung di klien.

## Bagian yang berubah

- `lib/data.ts`: tambah `peakSeasonRanges` (27/12 – 03/01) pada data villa. Tidak mengubah angka harga.
- `lib/pricing/stay-rates.ts` (baru): fungsi harga per malam dan total. Murni, tanpa efek samping.
- `components/villas/booking-sidebar.tsx`: ganti `villa.price.idr * nights` dengan total dari fungsi baru. Label harga per malam menampilkan rata-rata atau rincian per kategori.
- Test unit untuk fungsi baru: malam peak, malam weekend, rentang melintas tahun, konfigurasi dari jumlah tamu.

## Contoh hasil

Check-in 31 Des 2026, check-out 2 Jan 2027, 2 tamu (2BR):
- 31 Des dan 1 Jan keduanya peak: 2 × 3.500.000 = 7.000.000
- Cleaning 350.000, service fee 14% = 980.000
- Total: **8.330.000** (sebelumnya 4.682.000)

## Yang belum diputuskan

Tidak ada. Persetujuan Anda atas desain ini mencakup keputusan 1–5.
