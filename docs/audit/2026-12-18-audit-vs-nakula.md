# Audit Kinghouse vs nakula.com (18 Des 2026)

Branch `perf/brand-loader-seo-a11y` @ `2a7786f`. Lanjutan audit 12 Des (`2026-12-12-audit-menyeluruh.md`): dokumen ini tidak mengulang semuanya, hanya (1) memverifikasi ulang temuan lama di kode hari ini, (2) audit baru keamanan CMS/API, (3) selisih terhadap referensi nakula.com.

Metode: baca kode (auth, proxy, 12 route API, rate limiter, Supabase SQL, markdown renderer, next.config), grep temuan lama, `npm audit`, `vitest run`, render lokal beranda 1211px, ringkasan nakula.com dari fetch (markdown saja, tanpa `<head>`).

Yang **tidak** dicek: Lighthouse baru (angka 12 Des dipakai), Safari/Firefox, header produksi Vercel, route `erp/expenses` dan `erp/dynamic-pricing` baris demi baris (hanya lewat `tests/api-access-control.test.ts`), dashboard admin saat login, dan `<head>` nakula (title, meta, JSON-LD tidak terlihat oleh alat fetch).

## 1. Status temuan audit 12 Des

Terverifikasi **sudah beres** di kode hari ini:

| Temuan lama | Bukti |
|---|---|
| JSON-LD lewat `next/script` (hilang di HTML server) | tidak ada lagi file yang memakai `ld+json` bersama `next/script` |
| `aggregateRating` Airbnb di schema | dihapus, ada komentar alasannya di `lib/utils.ts:92` |
| Form kontak menelan pesan + PII ke GA | sekarang membuka WhatsApp; event GA tanpa nama/email (`contact/page.tsx:32`) |
| Urgensi palsu "3 guests viewing" | string sudah tidak ada |
| URL villa duplikat 200 | `dynamicParams = false` di area, villa, event, stay |
| robots memblokir `/login`, `/stay/*` | dihapus dari disallow |
| `lastModified = new Date()` di sitemap | hanya blog yang memakai tanggal artikel |
| Overlay bukan dialog | ada `components/ui/modal-dialog.tsx` (belum dicek dipakai di 4 overlay) |
| Smooth scroll mengabaikan reduced-motion | tidak ada lagi `behavior: "smooth"` |
| Dependensi | `npm audit --omit=dev`: 0 kerentanan; 305 tes lulus (38 file) |

Masih **terbuka**:

| Temuan | Data hari ini |
|---|---|
| `transition-all` | 162 pemakaian |
| Loop dekoratif (`animate-bounce/ping/pulse`) | 8 pemakaian |
| Kebocoran design token | 115 warna hex berbeda di `app/` + `components/`; belum ada `PRODUCT.md`/`DESIGN.md` |
| Video hero 134 dtk / 14 MB | menunggu keputusan owner (open question #1); home laptop 4,3-5,1 MB |
| "Concierge Online" (`conciergeOnline` di `lib/i18n/ui/*`) | belum dicek apakah mengikuti jam kerja |
| Blog: 23 dari 24 artikel berbahasa Indonesia di bawah chrome Inggris | keputusan `/id/blog` belum diambil |
| 4 pertanyaan owner (testimoni, Superhost, consent GA, bahasa blog) | belum terjawab |

## 2. Audit keamanan CMS dan API (baru)

Yang kuat dan dipertahankan: env secret fail-closed (`ADMIN_PASSWORD` >= 12, `AUTH_SECRET` >= 32), perbandingan constant-time, cookie `HttpOnly` + `Secure` + `SameSite=Lax`, cek Origin untuk write berbasis cookie, `CRON_SECRET` bearer, RLS Supabase dengan `REVOKE` untuk anon, markdown blog di-escape sebelum `dangerouslySetInnerHTML` dan hanya mengizinkan skema http(s)/mailto/tel, `serializeJsonLd` meng-escape, `poweredByHeader: false`, HSTS, CODEOWNERS, Dependabot.

| # | Sev | Temuan | Dampak konkret | Perbaikan terkecil |
|---|---|---|---|---|
| S1 | Tinggi | Rate limiter berupa `Map` di memori (`lib/security/rate-limiter.ts`). Di Vercel tiap instance serverless punya Map sendiri. Dipakai login (5/menit), `/api/leads`, `/api/availability`. | Batas 5 percobaan login tidak berlaku lintas instance; satu password bersama untuk seluruh CMS; `/api/leads` bisa dibanjiri spam (honeypot `website` sudah ada di skema; captcha belum). | Limiter berbasis penyimpanan bersama (Upstash/Vercel KV atau tabel Supabase), kunci per IP + per email, backoff; honeypot + Turnstile di form lead. |
| S2 | Tinggi | Sesi stateless 7 hari (`SESSION_MAX_AGE`), tanpa `jti`/versi; logout hanya menghapus cookie; satu akun admin bersama tanpa MFA dan tanpa jejak siapa mengubah apa. | Token yang bocor (log, perangkat bersama) tetap sah 7 hari, tidak bisa dicabut kecuali ganti `AUTH_SECRET` (logout semua). | TTL 8-12 jam + klaim `sv` yang dibandingkan dengan env `AUTH_SESSION_VERSION` (cabut global tanpa ganti secret). Lanjutan: Supabase Auth per pengguna + MFA + tabel audit. |
| S3 | Sedang | Tulis ke Supabase gagal diam-diam: `reservations` POST memakai id `RES-${acak 4 digit}` (9.000 nilai, tabrakan nyata), error insert ditelan lalu data masuk Map memori dan API membalas 201 "Reservasi berhasil". `lib/supabase/server.ts` juga diam-diam jatuh ke anon key bila service-role hilang. Pola fallback serupa di blog. | Admin melihat "berhasil", data hilang saat instance berganti. Untuk data keuangan owner ini kehilangan data senyap. | `crypto.randomUUID()`; bila Supabase terkonfigurasi dan insert gagal, balas 502 dan jangan fallback; fallback memori hanya saat Supabase memang tidak dikonfigurasi (dev). |
| S4 | Sedang | `POST/PUT /api/blog` tanpa skema zod: `status`, `category`, `tags`, `heroImage`, ukuran `content` tidak divalidasi; slug di PUT tidak lewat `isSafeIdentifier`. | Hanya admin yang bisa menulis, jadi bukan eksploit anonim; tapi kesalahan/kompromi akun bisa menaruh `heroImage` ke domain mana pun (masuk OG/JSON-LD), tag bertipe aneh, atau konten raksasa. | `BlogPostSchema` zod (panjang maks, enum status/kategori, `heroImage` hanya path situs atau host allowlist), pakai di POST dan PUT. |
| S5 | Sedang | Tidak ada `script-src` di CSP (`next.config.ts` mengakui ini). | Pertahanan lapis kedua XSS tidak ada; sinks saat ini sudah di-escape, jadi risiko sisa kecil. | CSP berbasis nonce memaksa semua halaman dirender dinamis (kehilangan cache statis dan skor PageSpeed), jadi ditunda; pertimbangkan CSP berbasis hash atau hanya untuk `/dashboard` dan `/login`. |
| S6 | Sedang | Repo **publik** memuat 4 URL iCal Airbnb bertoken (`lib/ical/feeds.ts:14-21`) dan password WiFi tamu; sudah di riwayat git. Keputusan owner (`03d863c`) mempertahankannya. | Siapa pun dapat membaca tanggal terisi tiap listing dan menyalin feed. Tidak membocorkan data tamu, tapi memetakan okupansi pesaing-ready. Halaman `/stay/*` hanya `noindex`, bukan kontrol akses. | Hormati keputusan owner, tetapi catat risikonya: pindahkan ke env, regenerasi link di Airbnb, dan beri password WiFi halaman stay token per tamu. |
| S7 | Rendah | Rate limit memakai elemen pertama `x-forwarded-for`; aman di Vercel, bisa dipalsukan di host lain. Login tidak memeriksa Origin (login CSRF). Pesan galat login membuka sisa percobaan. | Minor. | Pakai header IP platform; tolak Origin asing di `/api/auth/login`. |
| S8 | Info | `X-XSS-Protection: 1; mode=block` di `proxy.ts` sudah usang. | Tidak berbahaya. | Hapus saat menyentuh file. |

## 3. Selisih terhadap nakula.com

Nakula (properti Bali, 70+ unit) dibaca dari konten body; keterbatasan: `<head>` tidak terbaca, jadi perbandingan SEO teknis tidak dilakukan di sana.

**Kinghouse sudah lebih baik:** hreflang en/id/x-default resiprokal (sitemap nakula tanpa hreflang, `changefreq daily` di semua entri, gambar diminta `w=3840` untuk ikon 50 px); Lighthouse mobile 0,97-0,99; bahasa Indonesia sungguhan; hero poster sebagai LCP; tanpa klaim palsu lagi.

**Yang nakula punya dan Kinghouse belum:**

| Area | Nakula | Kinghouse hari ini | Usulan |
|---|---|---|---|
| Hero | Bar pencarian (tujuan, tanggal, tipe) di atas gambar | Dua CTA: "Find a stay", "Manage my property"; tidak ada pencarian di hero | Pencarian ringkas di hero yang benar-benar memfilter `/villas` (cek tanggal ke `/api/availability`) |
| Alasan pesan langsung | 4 kartu konkret (sarapan, jaminan harga, reward) | Tidak ada blok manfaat; hanya gerbang "Stay / Events / Manage" | Blok "Kenapa pesan di Kinghouse" berisi hanya klaim yang owner bisa buktikan |
| Destinasi | 5 area, gambar + satu kalimat + "Explore More" | Area ada di `/locations` tetapi tidak jadi bagian beranda | Kartu Jakarta Selatan, Tangerang, Cikarang, Bandung/Ciwidey di beranda |
| Event | Tipe acara + kapasitas + harga mulai | Halaman `/events` terpisah | Teaser event dengan kapasitas nyata dan "mulai dari" |
| Kartu listing | Tag: Breakfast Incl., Suitable for Event, Close to Beach | Kartu villa tanpa tag fitur | Tag dari data villa (private pool, event-friendly, dekat stasiun) |
| Halaman villa | Anchor nav (Gallery, Amenities, Availability, Reviews, Location), baris statistik, "Things to know" (check-in/out, pembatalan) | Belum diverifikasi ulang | Anchor nav sticky + blok aturan; periksa `villa-detail-view.tsx` |
| Bukti sosial | ±10 testimoni Instagram, logo mitra | Testimoni palsu sudah dihapus (benar); belum ada penggantinya | Review Airbnb asli dengan izin + link ke listing |
| Konten | 3 kartu blog di beranda, blog 100+ artikel | Blog ada, tidak ditautkan dari beranda/villa/area | Kartu blog di beranda + tautan konteks dari halaman area |
| Retensi | Newsletter, program member | Tidak ada | Newsletter ringan (opsional; perlu keputusan consent) |
| Copy | Emosional ("spaces made for your moments"), 2 sisi | Jelas dan berorientasi manfaat ("Private villas in Jakarta & Bandung, ready to book.") | Pertahankan kejelasan; tambahkan satu baris gaya hidup per villa, bukan mengganti H1 |

Catatan visual (render 1211px): hero kuat dan tenang (serif + italic, kapsul Superhost), tetapi beranda hanya ±4.070 px dengan 4 section; nakula bercerita ±10 section. Ruang tumbuhnya ada di kedalaman beranda, bukan di hero.

## 4. Prioritas yang disarankan

1. **Keamanan CMS** (S1, S2, S3, S4): satu PR, ±1 hari, risiko rendah, semua tertutup tes.
2. **Fondasi desain**: `/impeccable init` -> `PRODUCT.md`, lalu `document` -> `DESIGN.md`; syarat sebelum perubahan visual besar.
3. **Beranda ala nakula**: pencarian hero, blok manfaat, destinasi, event, blog; perlu jawaban owner (klaim apa yang boleh, review asli).
4. **Animasi dan performa**: ganti `transition-all`, hapus loop dekoratif, potong video hero (butuh pilihan 10 detik dari owner), CSP report-only.
5. **SEO lanjutan**: keputusan `/id/blog`, OG 1200x630 per villa, tautan internal ke blog.

## 5. Status perbaikan keamanan CMS (18 Des)

Dikerjakan: S1 (limiter bersama via fungsi Supabase `rate_limit_hit`, batas per-IP dan per-akun untuk login, fallback ke memori), S2 (sesi 12 jam + `AUTH_SESSION_VERSION` untuk cabut semua sesi), S3 (ID UUID, 502 bila DB menolak tulis/hapus, blog tidak lagi "terbit" tanpa tersimpan), S4 (`BlogWriteSchema`), S7 (cek Origin di login, tanpa sisa percobaan, header `X-XSS-Protection` dihapus). Tes: `tests/cms-hardening.test.ts`.

Belum: S5 (CSP `script-src`, lihat catatan trade-off di atas), S6 (keputusan owner), MFA/akun per pengguna, penyimpanan override harga dinamis (`lib/pricing/store.ts` hanya di memori instance, jadi override hilang di serverless; perlu tabel Supabase).
