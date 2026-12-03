# Dua villa baru: Santorini Private Pool dan Villa Nature Ciwidey

Status: dibangun. Ukuran: kecil (data + penyesuaian UI untuk villa tanpa Airbnb dan tanpa harga).

## Tujuan
Reizky meminta dua villa tampil di website dengan data dari daftar fasilitas dan foto yang ia kirim. Keduanya dijual langsung lewat WhatsApp, belum punya listing Airbnb.

## Keputusan dari Anda
- Villa Nature Ciwidey belum punya harga: tampil **"Hubungi untuk harga"**.
- Lokasi Santorini tidak disebut: dipakai **Bandung, Jawa Barat**; kedua villa masuk satu area baru `bandung`.

## Keputusan saya (bisa dikoreksi)
1. `airbnbUrl` jadi opsional. Tombol Airbnb/Agoda dan teks "Airbnb Superhost" hanya muncul bila ada.
2. Flag `priceOnRequest`: harga 0 tidak pernah ditampilkan, dan JSON-LD tidak membuat Offer harga 0.
3. Santorini Rp 3.700.000 diperlakukan sebagai **per malam, all in** (biaya kebersihan dan service fee 0).
4. Jumlah tempat tidur tidak disebut: Santorini 3, Ciwidey 2 (asumsi, mohon dicek).
5. Tidak ada data jarak ke tempat sekitar, luas bangunan, atau aturan rumah selain jam check-in/out: bagian itu dikosongkan, bukan diisi karangan.
6. Tawaran antar-jemput bandara Jakarta disembunyikan untuk villa Bandung.
7. Villa tanpa ulasan menampilkan "New Listing", bukan "5.0 (10 Reviews)" (ikut memperbaiki Bright & Airy).
8. Foto dioptimasi ke WebP (<=1400px). Foto Santorini berisi orang dan screenshot WhatsApp tidak dipakai.

## Bukan tujuan
Panduan tamu digital (`/stay/[slug]`), benchmark dynamic pricing, dan sinkronisasi iCal untuk dua villa ini.
