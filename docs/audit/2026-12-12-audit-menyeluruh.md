# Audit menyeluruh: UI/UX, animasi, SEO, performa (12 Des 2026)

Branch `fix/b2b-b2c-line-audit` @ `127b67c`. Metode: build produksi lokal (`next build` + `next start`), crawl 74 URL sitemap, axe-core di 12 halaman yang belum dicakup audit 6 Des, detector `impeccable` (source + 5 halaman render), screenshot 375px dan 1440px, plus 4 review kode paralel (SEO, UI/UX+a11y, motion, performa React/Next). Skill: impeccable (audit, animate), ui-ux-pro-max, vercel-react-best-practices, superpowers.

Temuan bertanda **[cek langsung]** sudah saya reproduksi di build lokal; sisanya terverifikasi di kode.

## Skor

| # | Dimensi | Skor | Temuan kunci |
|---|---|---|---|
| 1 | Aksesibilitas | 2/4 | 4 overlay bukan dialog yang benar, focus ring < 3:1, DatePicker rusak di keyboard |
| 2 | Performa | 3/4 | Inti bagus (Lighthouse 0.97–1.0); bocor: hydration mismatch villa, zod/data/i18n di bundle klien, payload /blog |
| 3 | Theming | 1/4 | Token `@theme` dipakai 0 kali; 1.659 literal hex, 104 warna, 5 varian charcoal |
| 4 | Responsif | 3/4 | svh, safe-area, 44px OK; modal terpotong di layar pendek, kartu booking sticky lebih tinggi dari layar laptop |
| 5 | Integritas implementasi | 1/4 | Form kontak tidak mengirim apa pun, urgensi palsu, filter yang diabaikan, testimoni berfoto stok |
| **Total** | | **10/20** | **Acceptable: perlu kerja signifikan** |

Skor tambahan: SEO teknis 3/4 (fondasi canonical/hreflang/sitemap kuat; structured data bermasalah), Motion 2/4.

**Verdict integritas: GAGAL.** Beberapa kontrol terlihat bekerja padahal tidak (form kontak, filter tanggal, parameter pencarian, tombol "Apply for plan"), dan ada klaim yang tidak bisa dibuktikan (urgensi "3 guests viewing", "Concierge Online" 24/7, testimoni, Superhost, rating ganda).

Jumlah: **P0: 2 · P1: 17 · P2: ±35 · P3: ±12**

---

## P0: perbaiki hari ini

**1. Form kontak tidak mengirim pesan, dan mengirim nama + email ke Google Analytics**
- `app/(site)/contact/page.tsx:29-38` (juga `/id/contact`). `handleSubmit` hanya `trackEvent(... sender_name, sender_email ...)` lalu `setSubmitted(true)`. Tidak ada fetch.
- Dampak: setiap inquiry hilang padahal pengunjung melihat "Message Dispatched". PII ke GA melanggar kebijakan Google dan berisiko di UU PDP.
- Perbaikan: kirim lewat `submitLead` → `/api/leads` seperti form owner/event, dengan state pending/error; hapus `sender_name`/`sender_email` dari event.

**2. URL iCal Airbnb privat (dengan token) terbuka publik** [cek langsung]
- `lib/data.ts:17-23` (fallback hardcoded), mengalir ke klien lewat `villas/page.tsx`, `events/page.tsx`, `thanks/page.tsx`, dan `<BookingSidebar villa={villa} />` (objek `Villa` utuh ke client component). Ada di **9 chunk JS statis** dan HTML/RSC halaman villa. Juga ada di git history sejak `2b27f31`.
- Dampak: siapa pun bisa membaca kalender okupansi setiap unit. Mengisi env var tidak menolong karena nilainya tetap terserialisasi ke payload RSC.
- Perbaikan: pindahkan field iCal ke modul server-only, kirim ke klien hanya field yang dipakai, hapus fallback. **Rotate/reset link iCal di Airbnb** (yang lama sudah ada di deploy dan git).

## P1: sebelum rilis berikutnya

### Integritas dan kepercayaan
3. **Form lead melaporkan sukses walau lead gagal disimpan.** `lib/funnel/client.ts:42-80`: error jaringan ditelan `catch {}`, respons 500 dianggap OK, `stored:false` dari API diabaikan. Akibatnya /thanks bilang "kami akan menghubungi" padahal tidak ada yang tercatat. Perbaikan: `!res.ok`/throw/`stored===false` = belum terkirim; tampilkan varian /thanks dengan "Kirim via WhatsApp" sebagai aksi utama.
4. **Urgensi dan status palsu.** `booking-channel-modal.tsx:130-137` ("High demand in this season", "👁️ 3 guests viewing right now", hardcoded + pulse); `floating-whatsapp.tsx` selalu "Concierge Online" padahal jam kantor Sen–Jum 08–18. Hapus, atau isi dari data nyata/jam kerja.
5. **Testimoni perlu dikonfirmasi.** `lib/marketing-data.ts:7-53`: 4 testimoni dengan avatar stok Unsplash dan nama generik ("Budi Santoso" juga dipakai sebagai placeholder di `upsell-menu.tsx:237`), diberi badge "Verified Villa Owner". Kalau tidak nyata, ganti dengan review Airbnb asli (dengan izin) atau hapus.
6. **Klaim rating/Superhost tidak konsisten.** Hero dan owner-services menampilkan "Official Airbnb Superhost ★ 4.5", halaman villa "4.90 (68 reviews)", dan semua villa di `lib/data.ts` punya `superhost: false`. Ini masih open question #4 dari audit 6 Des.

### SEO
7. **JSON-LD sitewide tidak ada di HTML server.** [cek langsung] `<Script>` dari `next/script` (strategi `afterInteractive`) render `null` di server. Kena di `root-document.tsx:365` (Organization/WebSite/LocalBusiness untuk semua halaman), `faq-schema.tsx:21`, `villas-schema.tsx:26`, `events-schema.tsx:25`, `owner-services-view.tsx:63`, `contact/layout.tsx:60`, `management-inquiry/layout.tsx:80`. Crawl: `/`, `/villas`, `/faq`, `/events`, `/owner-services`, `/about`, `/contact` = 0 tag JSON-LD. Bing, crawler AI, dan validator tidak melihatnya. Perbaikan: ganti dengan `<script type="application/ld+json" dangerouslySetInnerHTML=...>` seperti halaman villa/area/blog (sesuai `node_modules/next/dist/docs/01-app/02-guides/json-ld.md`).
8. **`aggregateRating` dari Airbnb dipasang di LocalBusiness semua halaman.** `root-document.tsx:224`, `lib/utils.ts:91-99`. Pedoman review snippet Google melarang rating self-serving dan rating yang diambil dari situs lain; ini berisiko manual action. Hapus keduanya.

### Fungsi dan UX
9. **Pencarian dan filter yang diabaikan.** `/villas` hanya membaca `?area` (`villas/page.tsx:207-212`). Check-in/check-out/tamu dari pencarian home, filter "Availability", link mega menu `?bedrooms=4/5`, dan "Monthly offers" (→ `/villas`) [cek langsung] menampilkan daftar yang sama. Tamu mengira hasil itu tersedia di tanggal mereka. Sambungkan ke `/api/availability`, atau hapus kontrol dan link yang tidak berfungsi.
10. **"Book Direct with Perks" membuang tanggal dan jumlah tamu yang sudah diisi.** `booking-channel-modal.tsx:99`, `booking-sidebar.tsx:449`. Melanggar WCAG 3.3.7 (Redundant Entry). Teruskan `checkIn/checkOut/guests` sebagai props dan pakai `stayWhatsAppMessage`.
11. **Funnel owner: "Apply for {plan}" tidak memilih paket.** `tiered-pricing-table.tsx:134` hanya `href="#owner-form"`; form menampilkan "Service: Not sure yet" dan lead salah tag. Panggil `setService` dan jadikan service field yang bisa diubah. Juga ada 3 seksi paket berturut-turut yang CTA-nya saling bersaing.
12. **Mega menu "Our Properties" mendorong halaman 262px.** [cek langsung] `header.tsx:332`: menu in-flow di header sticky; `main` turun dari 97px ke 359px lalu snap balik saat `mouseleave`. Jadikan `absolute inset-x-0 top-full`, tetap mounted, toggle opacity/translate.
13. **Hydration mismatch di halaman villa setiap hari setelah deploy.** `booking-sidebar.tsx:44-45` `useState(() => localIsoDate(14))` dihitung saat build (HTML berisi "26 Dec 2026"); `footer.tsx:37` `getFullYear()` akan mismatch di semua halaman mulai 1 Jan 2027. React 19 membuang HTML server dan render ulang di klien: long task, flicker di halaman konversi utama. Mulai dengan tanggal kosong di server, isi di effect; tahun footer render di klien.

### Aksesibilitas
14. **Booking modal, events lightbox, photo lightbox, QR modal bukan dialog.** `booking-channel-modal.tsx:103-120`, `events/page.tsx:788-800`, `photo-lightbox-modal.tsx:75`, `qr-modal.tsx:44-51`: tidak ada role/label, focus tidak masuk/terkunci/kembali, Esc tidak menutup (kecuali photo lightbox), tombol close QR tanpa nama. FAB WhatsApp (`z-50`, di DOM sesudahnya) tergambar di atas modal. Perbaikan: native `<dialog>` + `showModal()` (gratis Esc, top layer, inert), atau ekstrak pola `whatsapp-chooser.tsx:65-96` jadi hook. WCAG 4.1.2, 2.4.3, 2.4.11.
15. **Focus ring < 3:1.** Outline `#987635` di footer (`#62583F`, ±1.7:1) dan mega menu (`#776B4E`, ±1.2:1); override `ring-[#8C7F5F]/40` (±1.6:1) adalah satu-satunya penanda fokus di Select/DatePicker/ChoiceChips (`select.tsx:280`, `date-picker.tsx:201`, `form-fields.tsx:75`); FAB `ring-[#25D366]/30`. WCAG 1.4.11, 2.4.7.
16. **DatePicker.** `date-picker.tsx:141-144, 248-283`: `role="grid"` tanpa `row`; tanggal lampau `disabled` tapi tetap di-`.focus()`, jadi Enter memilih tanggal lama dan pindah bulan menjatuhkan fokus ke body; `aria-label="Check-in Date"` menimpa tanggal terpilih; di booking card `<label>` tanpa `htmlFor` sehingga kedua picker hanya terbaca "26 Dec 2026". WCAG 4.1.2, 1.3.1, 2.1.1.
17. **Kartu galeri events tidak bisa dibuka dengan keyboard.** `events/page.tsx:704-707` `<div onClick>`. WCAG 2.1.1 (A).
18. **Form event menerima tanggal "required" kosong** lalu menampilkan error umum di bawah. `event-lead-form.tsx:84-87, 214`. Validasi per field dengan `aria-invalid` + `aria-describedby`, fokus ke field pertama yang salah.

### Performa
19. **zod (32 KB gz) dikirim ke halaman owner/events hanya untuk satu regex.** `owner-lead-form.tsx:16`, `event-lead-form.tsx:20` mengimpor `isValidWhatsAppNumber` dari `lib/validations/index.ts` yang membangun skema zod. Pindahkan ke `lib/validations/phone.ts` tanpa zod.
20. **/blog mengirim seluruh isi artikel**: `blog.html` 363 KB (61 KB gz) dan `blog.rsc` 130 KB yang di-prefetch dari link footer di setiap halaman (`blog/page.tsx:122`, `select("*")`). Artikel `/blog/[slug]` `force-dynamic` + 2 query berurutan, jadi tidak di-prefetch dan tidak di-cache. Map ke field kartu saja; artikel `revalidate = 300` + `Promise.all`.

---

## P2: iterasi berikutnya

### SEO
- **FAQ schema tidak cocok dengan konten terlihat.** `/faq` server HTML hanya merender tab tamu (4 dari 10) dan jawaban hanya muncul saat dibuka; FAQ di `villa-detail-view.tsx:116` tidak dirender sama sekali. Render semua Q&A sebagai `<details>` (seperti `housekeeping-content.tsx:110`) atau hapus schema-nya.
- **Data terstruktur saling bertentangan.** `priceRange` Sky House Rp 320.000 vs Offer 299.000; Skyline 350.000 vs 450.000; LocalBusiness tanpa Bandung; EventVenue 150 tamu vs halaman "Up to 50 Guests Seated" (`events-schema.tsx:14,22`); fee 15–20% vs `MANAGEMENT_FEES` 15–18%/23% (`management-inquiry/layout.tsx:64`). Bangun semua dari `lib/data.ts`/`MANAGEMENT_FEES`.
- **VacationRental**: URL gambar relatif, `name` berisi "| Kinghouse", tidak ada `containsPlace`/`identifier`, 4 dari 6 villa < 8 foto; schema tetap bahasa Inggris di `/id` (`lib/utils.ts:38-71`).
- **URL villa duplikat 200.** [cek langsung] `/locations/tangerang/villas/versatile-house-jagakarsa` → 200. `notFound()` bila `villa.areaSlug !== area`, dan `export const dynamicParams = false` di route area/villa/event/stay.
- **Kartu sosial.** `/owner-services` tanpa `openGraph` sehingga og:url/title = homepage; `twitter.*` root diwarisi semua halaman yang tidak menimpanya; anak `openGraph` menghapus `og:locale`/`og:site_name`. Sisakan hanya `card` di root twitter, sebar objek OG dasar.
- **OG image salah ukuran dan berat.** [cek langsung] `DEFAULT_OG_IMAGES` dideklarasikan 1200×630, filenya 1400×933 dan 710 KB; OG villa dideklarasikan 1200×800, padahal 5 dari 6 potret dan 3 berformat webp. WhatsApp adalah kanal utama; buat JPG 1200×630 < 200 KB per villa/event atau `opengraph-image.tsx`.
- **`lastModified` sitemap = `new Date()`** (`app/sitemap.ts:24`) berubah tiap jam, sehingga Google belajar mengabaikannya. Pakai tanggal nyata atau hilangkan. BlogPosting `dateModified = publishedAt` dan `image` relatif.
- **robots.txt memblokir `/login` dan `/stay/*`** yang sudah noindex, jadi Google tidak pernah melihat noindex-nya ("Indexed, though blocked"). Hapus dari disallow. Catatan keamanan: `/stay/[slug]` menampilkan password WiFi; noindex bukan kontrol akses.
- **Link rusak**: [cek langsung] Villa Nature Ciwidey menautkan `/stay/villa-nature-ciwidey` → 404.
- **H1 /villas** [cek langsung]: "LARGE PRIVATE VILLAS WITH OVER 5 BEDROOMS KINGHOUSE" (`villas/page.tsx:344-350`), padahal katalog berisi apartemen 1BR, tanpa kata kunci lokasi, dan diketik kapital (pakai `uppercase` CSS). Samakan dengan intent title ("Villa & apartemen harian di Jakarta").
- **Blog**: 23 dari 24 artikel berbahasa Indonesia di bawah chrome Inggris (`<html lang="en">`, `<main lang="id">` sudah benar); tidak ada `/id/blog`; halaman villa/area/owner tidak menautkan ke blog; mega menu tidak memuat Bandung (`header.tsx:395-422`). Putuskan: pindahkan blog ke `/id/blog` dengan hreflang, atau samakan meta dan chrome.
- **Blog bisa 404 saat Supabase lambat** (`lib/blog/service.ts:189`): fallback timeout mengembalikan `null` → `notFound()`. Lempar error (5xx) agar Google tidak menghapus URL.

### UI/UX
- **Kontras** [cek langsung, axe + detector]: link artikel blog `#B8934C` di putih 2.9:1; `/press` `#777777` (12 node); `/faq`, `/stay`, placeholder pencarian `/villas` `#a59877` 2.7:1; `#6f6659` di `#222222` 2.8:1.
- **Judul kartu villa bocor di mobile** [cek langsung]: `villa-card.tsx:84` `py-2.5 -my-2.5 ... line-clamp-1`; padding membuat baris kedua mengintip di atas tagline. Pindahkan padding hit-area ke wrapper.
- **Kartu testimoni di mobile** [cek langsung]: ikon kutip `absolute top-8 right-8` (`trust-social-proof.tsx:108`) menimpa bintang; pill "Verified Villa Owner" patah 2 baris; tinggi kartu berubah per testimoni sehingga tombol Next melompat. Stack semua testimoni di satu grid cell.
- **Lokasi di kartu villa hanya muncul saat hover** (`villa-card.tsx:70`), jadi pengguna HP tidak pernah melihatnya. Tampilkan statis.
- **Kartu villa mobile** [cek langsung]: harga "Rp 1.900.000 / night" dan CTA "Choose where to book" patah dua baris; FAB menutupi ujung CTA.
- **Header**: tidak ada `aria-expanded`/`aria-current`; mega menu di DOM setelah currency/bahasa/sign-in; drawer mobile tanpa focus management/scroll lock; "SIGN IN" (login admin) di nav publik membingungkan tamu. Kapitalisasi nav tidak konsisten ("Owner Services" vs "EVENTS").
- **Kartu booking sticky** ±800–1.100px di layar 1366×768, sehingga total harga di bawah lipatan (`booking-sidebar.tsx:146`). Tambah `lg:max-h-[calc(100dvh-8rem)] overflow-y-auto` atau naikkan ringkasan harga.
- **Kejelasan harga dan CTA**: "Rp X / night" tanpa "mulai dari" padahal ada harga musiman; fee Airbnb 14% hanya muncul di breakdown sementara modal menjanjikan "zero OTA commission markup"; satu kartu punya 6 aksi booking/WA; "Agoda Inquire" membuka WhatsApp.
- **Bahasa Inggris di halaman /id** pada momen konversi: seluruh booking modal, lightbox, sebagian header; `router.push` tanpa `localizeHref` (`search-filter-bar.tsx:26`, `owner-lead-form.tsx:79`, `event-lead-form.tsx:126`) memantulkan pengguna /id ke /villas lalu kembali.
- **State tidak diumumkan**: toggle/tab tanpa `aria-pressed`/`aria-selected`, accordion tanpa `aria-expanded`, jumlah hasil filter dan hasil kalkulator tanpa `role="status"`.
- **Modal terpotong** di layar pendek/landscape (`items-center` + konten > viewport); kalender DatePicker tanpa max-height.
- **Lebar baris artikel blog** ±98 karakter (`max-w-4xl`); batasi teks ke ±68ch.
- **Heading menggantung** (detector: 15+ "straggler"/"unbalanced"). Satu baris global: `h1,h2,h3 { text-wrap: balance }`.
- **Design system bocor**: 1.659 hex literal, 104 warna, 25 shadow sekali pakai, 0 pemakaian token; prefix `sana-*` sisa template lain berdampingan dengan `kh-*`; `NakulaVillaCard` menduplikasi `VillaCard`. Petakan ke token semantik (`ink`, `bone`, `accent`, `muted`, `line`), codemod 15 hex teratas, tambah `color-scheme: light`.
- **Tanda template di /owner-services** (detector): 6× kicker kecil di atas heading, 3× ikon-dalam-kotak di atas judul kartu, kartu di dalam kartu. Belum termasuk P1, tetapi inilah yang membuat halaman B2B terasa generik.

### Animasi
- **Overlay muncul dengan fade tetapi hilang seketika** (semua modal di-unmount saat close; booking modal fade bersarang). Pakai `<dialog>` + Tailwind v4 `starting:` + `transition-discrete`, atau pola keep-mounted + `inert` dari `mobile-booking-bar.tsx:53-57`; exit ±150ms ease-in. Jangan unmount via `onAnimationEnd` (di reduced-motion animasinya `none`, event tidak pernah datang).
- **Loop dekoratif tanpa henti**: chevron `animate-bounce` (`hero-dock.tsx:70`), `animate-ping` (peta), `animate-pulse` (3×), `sana-float`. Bertentangan dengan brand yang tenang, dan pulse memperkuat urgensi palsu. Hapus.
- **Reduced motion all-or-nothing** (`globals.css:364-383`): fade dialog ikut hilang. Pertahankan fade 150ms; global 0.01ms tetap jadi jaring pengaman.
- **`scrollIntoView({behavior:"smooth"})` dipaksa** (`owner-service-cards.tsx:34`, `event-type-cards.tsx:19`) mengabaikan reduced motion. Hapus `behavior`.
- **Accordion snap** dan item yang dibuka melompat di bawah pointer (`faq/page.tsx:92`, `villas/page.tsx:772`, `housekeeping-content.tsx:111`). `grid-rows-[0fr]→[1fr]` + `inert`, atau `interpolate-size` + `::details-content`.
- **Video hero tetap decode setelah di-scroll lewat** (`hero-video.tsx`). IntersectionObserver untuk pause/play (±8 baris).
- **Tanpa token motion**: 8 durasi, 5 easing; zoom hover 1.03/1.05/1.08 tergantung halaman; `.hover-editorial-zoom` tidak dipakai; `.animate-sana-glow/shimmer` mati. Tambahkan `--ease-quiet`, `--transition-duration-{quick,base,slow}` di `@theme`.
- **`transition-all` 161×**, termasuk di `Button`/`Card`; lebar bar kalkulator dianimasikan (`width`), `font-weight` berubah di segmented control. Ganti dengan `transition` biasa; bar pakai `scale`.

### Performa
- `/villas` dan `/events` seluruhnya client page + seluruh `lib/data.ts` (+24 / +64 KB gz). Jadikan server component, lalu satu island `<VillaCatalog>`.
- `/thanks` membawa 9 kamus bahasa + data villa (45 KB gz).
- `sizes` salah: thumbnail lightbox 64px memakai `100vw/50vw`, sehingga membuka lightbox mengunduh semua foto 640–1200w; hero blog (LCP) malah 50vw.
- Video hero 134 s / 14,4 MB untuk loop latar. Potong 10–15 s (lihat open question #1 di `open-questions.md`); 128 MB video sumber di `public/` masih ikut setiap deploy (open question #2).
- File `/public` disajikan `Cache-Control: public, max-age=0` [cek langsung]. Tambah header `max-age=2592000, stale-while-revalidate` untuk `/properties/*` dan `/brand/*`.
- Pengunjung yang menyimpan bahasa ID memuat halaman dua kali (redirect setelah hydrate, `localization-context.tsx:132-135`).
- GA: `ad_storage`/`analytics_storage` `granted` default tanpa consent gate, GTM dan gtag sama-sama dimuat (risiko double page_view), dan `preconnect crossOrigin` tidak bisa dipakai ulang.

## P3
- `next-intl` terpasang tapi 0 import; `images.qualities: [75, 85, 100]` padahal hanya 75 terpakai; `remotePatterns` Unsplash `/**` (9 gambar blog masih Unsplash).
- Root chunk membawa kamus EN+ID; value `LocalizationProvider` tidak di-`useMemo`.
- robots: grup Googlebot duplikat dan `Host:` (hanya Yandex).
- Title villa Santorini 67 karakter, Ciwidey 71; deskripsi event dipotong di tengah kata (`.slice(0,155)`).
- Tidak ada `@id` bersama di schema; `/contact` punya dua LocalBusiness; NAP tidak konsisten (meta "Tangerang Selatan" vs alamat Jakarta Selatan; geo meta vs geo schema).
- `SearchAction` mengarah ke `/villas?search=` yang tidak dibaca; breadcrumb terlihat melewati level area; breadcrumb tanpa `aria-label`/`ol`/`aria-current`.

## Yang sudah bagus (pertahankan)
- Canonical absolut + hreflang en/id/x-default yang resiprokal; sitemap 74 URL lengkap, tanpa dashboard/stay/thanks; post terjadwal tersembunyi sampai tayang.
- `/id` benar-benar diterjemahkan (304 string `tc` ada di `ID_CONTENT`), bukan duplikat bahasa Inggris.
- Semua slug tak dikenal → 404 asli; `/villas/[slug]` dan `/services` 308 ke URL kanonis; satu `<h1>` per halaman; alt galeri deskriptif.
- axe bersih di 7 halaman audit sebelumnya + `/id`, `/id/villas`, `/about`, `/locations/jagakarsa`, event detail, `/airbnb-cleaning-jakarta`, 404.
- Hero: poster server-rendered sebagai LCP, video menunggu idle dan dilewati untuk Save-Data/perangkat lemah/reduced motion, ada tombol pause.
- `mobile-booking-bar.tsx` dan `whatsapp-chooser.tsx` adalah pola acuan (transform-only, `inert`, focus trap, Esc, dvh + safe-area). `Select` adalah listbox yang benar.
- `serializeJsonLd` meng-escape `<`, `>`, `&`, U+2028/2029; security headers lengkap; `proxy.ts` hanya menyentuh `/dashboard` dan `/login`, jadi halaman publik tetap statis.

## Urutan kerja yang disarankan

1. **[P0] /impeccable harden**: form kontak ke `submitLead`, error handling `lib/funnel/client.ts`, dan iCal ke server-only (+ rotate link di Airbnb).
2. **[P1] Integritas**: hapus urgensi palsu dan "Concierge Online"; konfirmasi testimoni/Superhost/rating; hapus `aggregateRating` sitewide.
3. **[P1] SEO cepat**: `<Script>` → `<script>` di 7 tempat (±15 menit), `dynamicParams = false` + cek area, perbaiki link Ciwidey.
4. **[P1] /impeccable harden + adapt**: hook dialog bersama atau `<dialog>` untuk 4 overlay (+ z-index FAB), focus ring, DatePicker, kartu galeri events.
5. **[P1] /impeccable clarify**: sambungkan atau hapus filter/link yang mati; teruskan tanggal ke "Book Direct"; perbaiki "Apply for plan".
6. **[P1] /impeccable optimize**: hydration tanggal, split zod, payload /blog + `revalidate`.
7. **[P2] /impeccable animate**: mega menu overlay, exit motion, accordion, hapus loop, token motion; opsional morph foto kartu ke halaman villa dengan `<ViewTransition>` (React 19.3.1 sudah mengekspornya; Next 16.4 tanpa config).
8. **[P2] /impeccable document**: belum ada `PRODUCT.md`/`DESIGN.md`. Jalankan `/impeccable init`, lalu `document` untuk memetakan palet ke token sebelum codemod hex.
9. **[P2] SEO lanjutan**: schema dari data, OG 1200×630, sitemap dates, twitter/OG inheritance, keputusan `/id/blog`, internal link ke blog.
10. **/impeccable polish** sebagai langkah akhir.

## Pertanyaan untuk owner
1. Apakah 4 testimoni di `lib/marketing-data.ts` nyata? Kalau ya, apakah ada izin dan foto aslinya?
2. Apakah akun host Superhost? Rating 4.5 (10 review) itu rating host, sedangkan 4.90 (68) rating listing, benar?
3. Consent analytics: apakah perlu banner (UU PDP) sebelum GA/GTM aktif?
4. Blog: tetap satu bahasa di `/blog`, atau pindah ke `/id/blog`?

Tidak dicek: Lighthouse performa ulang (MCP DevTools sedang dipakai sesi lain; angka 6 Des masih berlaku untuk halaman yang sama), perilaku di Safari/Firefox, perangkat fisik, header produksi Vercel, dashboard admin.
