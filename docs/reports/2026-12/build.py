#!/usr/bin/env python3
"""Builds the two progress decks (16 Nov - 16 Dec 2026) as HTML next to this file.
Numbers come from GA4 + Search Console (property "Kinghouse Management") pulled on 15 Dec 2026.
Run: python3 build.py && ./render.sh"""
import pathlib

OUT = pathlib.Path(__file__).parent
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?'
         'family=Inter:wght@400;500;600&family=Montserrat:wght@500;700&family=JetBrains+Mono:wght@400;500&display=swap">')
SCALE = "<script>function f(){document.documentElement.style.setProperty('--z',Math.min(1,innerWidth/1984));document.querySelectorAll('.slide').forEach(s=>s.style.zoom=Math.min(1,innerWidth/1984))}f();addEventListener('resize',f)</script>"


def idn(x):
    return f"{x:,}".replace(",", ".")


def delta(prev, cur):
    d = round((cur - prev) / prev * 100)
    return (f"+{d}%" if d > 0 else f"{d}%".replace("-", "−")), ("" if d > 2 else ("flat" if d >= -2 else "down"))


def sg(*shapes):
    return "".join(f'<div class="sg {c}" style="left:{x}px;top:{y}px;width:{s}px;height:{s}px"></div>' for x, y, s, c in shapes)


def slide(tag, inner, cls="", logo=True):
    top = (f'<header class="top"><span class="tag">{tag}</span><img src="assets/logo-secondary.svg" alt="menako studio"></header>'
           if logo else '<header class="top"><span></span><img src="assets/logo-secondary.svg" alt="menako studio"></header>')
    return (f'<section class="slide {cls}">{top}<div class="main">{inner}</div>'
            '<footer class="foot"><span>{N}</span><span class="w">menako studio</span></footer></section>')


def pair(label, sub, prev, cur):
    m = max(prev, cur)
    t, c = delta(prev, cur)
    return (f'<div class="pair"><div class="lbl">{label}<span>{sub}</span></div><div class="bars">'
            f'<div class="brow"><div class="bar p" style="width:{prev / m * 82:.1f}%"></div>{idn(prev)}</div>'
            f'<div class="brow"><div class="bar b" style="width:{cur / m * 82:.1f}%"></div>{idn(cur)}</div></div>'
            f'<div class="delta {c}">{t}</div></div>')


LEGEND = '<div class="legend"><span><i class="p"></i>16 Okt – 15 Nov (bulan lalu)</span><span><i class="b"></i>16 Nov – 16 Des (periode ini)</span></div>'


def hbar(label, n, mx):
    return (f'<div class="hbar"><div class="l">{label}</div><div class="brow"><div class="bar" style="width:{n / mx * 78:.1f}%"></div>{n}</div></div>')


def item(h, p):
    return f'<div class="item"><h3>{h}</h3><p>{p}</p></div>'


def todo(n, h, p, chip=""):
    c = f'<span class="chip">{chip}</span>' if chip else ""
    return f'<div class="todo"><div class="n">{n}</div><div><h3>{h}{c}</h3><p>{p}</p></div></div>'


def src_slide():
    ga = "https://analytics.google.com/analytics/web/#/a406479586p552232172/reports/reportinghub"
    gtm = "https://tagmanager.google.com/#/container/accounts/6374439870/containers/262862304/workspaces/4"
    gsc = "https://search.google.com/search-console"
    def L(u): return f'<a href="{u}" style="color:#14609A;word-break:break-all;font:500 22px/1.4 \'JetBrains Mono\',monospace">{u}</a>'
    return slide("Cek data sendiri", (
        '<h2 class="title">Sumber data, bisa Anda cek sendiri</h2><div class="grid2">'
        + item("Google Analytics 4", "Properti Kinghouse Management (kinghousemanagement.com), ID properti 552232172. Atur tanggal 16 Nov – 16 Des 2026, bandingkan dengan 16 Okt – 15 Nov.<br>" + L(ga))
        + item("Google Tag Manager", "Container GTM-PH9N4N7H (Kinghouse Management Website), tempat pelacakan klik WhatsApp, cek ketersediaan, dan formulir dipasang.<br>" + L(gtm))
        + item("Google Search Console", "Klik, tampil, dan posisi di Google. Pilih properti kinghousemanagement.com, lalu Performa → Kueri atau Halaman.<br>" + L(gsc))
        + item("Cara mencocokkan angka", "Pengunjung per sumber: GA4 → Laporan → Acquisition → Traffic acquisition. Klik WhatsApp dan cek ketersediaan: Laporan → Engagement → Events.")
        + '</div><p class="small" style="margin-top:24px">Link hanya terbuka untuk akun Google yang sudah diberi akses. Kirim email akun Anda, kami tambahkan sebagai pembaca (Viewer).</p>'))


def doc(title, slides):
    total = len(slides)
    body = "".join(s.replace("{N}", f"{i:02d} / {total:02d}") for i, s in enumerate(slides, 1))
    return (f'<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{title}</title>{FONTS}<link rel="stylesheet" href="deck.css"></head><body>{body}{SCALE}</body></html>')


# ───────────────────────── Deck 1: laporan untuk Reizky ─────────────────────────
A = []
A.append(
    '<section class="slide cover">' + sg((1230, 90, 150, "b"), (1480, 760, 190, "p"), (1640, 190, 90, "p"), (1020, 840, 80, "b"), (1700, 520, 60, "b"))
    + '<header class="top"><img src="assets/logo-secondary.svg" alt="menako studio"><span></span></header>'
    '<div class="main"><h1>Website Kinghouse, sebulan pertama</h1>'
    '<p class="lead">Apa yang sudah dikerjakan, apa hasilnya di Google, dan apa yang perlu Anda putuskan.</p>'
    '<p class="date">16 November – 16 Desember 2026</p></div>'
    '<img class="hero-icon" src="assets/icon.svg" alt="">'
    '<footer class="foot"><span>Disiapkan untuk Reizky · 15 Desember 2026</span><span class="w">menako studio</span></footer></section>')

A.append(slide("Ringkasan", (
    '<h2 class="title">Sebulan ini website lebih siap, dan Google lebih sering menampilkan Kinghouse</h2>'
    '<div class="split"><div><p class="lead">Kami menyelesaikan lebih dari 40 pekerjaan. Sebagian besar baru tayang 4–14 Desember, jadi dampak penuhnya belum terlihat.</p></div>'
    '<div>'
    '<div class="stat"><b>+58<small>%</small></b><div><h3>Klik dari hasil pencarian Google</h3><p>60 klik naik menjadi 95 klik</p></div></div>'
    '<div class="stat"><b>+47<small>%</small></b><div><h3>Kunjungan yang datang lewat Google</h3><p>85 kunjungan naik menjadi 125</p></div></div>'
    '<div class="stat"><b>33</b><div><h3>Klik tombol WhatsApp</h3><p>Dari 30 pengunjung. Baru bisa diukur bulan ini, jadi ini angka awal.</p></div></div>'
    '</div></div>'
    '<div class="note" style="margin-top:28px">Total kunjungan stabil: <b>292</b> dibanding 295 bulan lalu. Yang bergeser adalah asalnya. Google naik, kunjungan dari asisten AI seperti ChatGPT turun.</div>')))

A.append(slide("Pekerjaan", (
    '<h2 class="title">Yang kami kerjakan</h2><div class="grid2">'
    + item("Mudah dihubungi", "Tombol WhatsApp membuka nomor yang tepat. Formulir kontak yang dulu tidak mengirim pesan sudah diperbaiki.")
    + item("Cepat di HP", "Beranda memuat separuh data dibanding sebelumnya. Tombol dan tulisan lebih mudah dipakai.")
    + item("Mudah ditemukan Google", "Judul, deskripsi, dan data villa di Google dirapikan agar sama dengan isi website. 74 halaman diperiksa.")
    + item("Villa, harga, dan artikel", "2 villa baru. Harga musim ramai dan jumlah tamu masuk ke kalkulator booking. 6 artikel untuk pemilik properti dijadwalkan.")
    + item("Aman dan jujur", "Link kalender Airbnb tidak lagi bisa dilihat umum. Klaim yang tidak bisa dibuktikan dihapus.")
    + item("Pengukuran yang benar", "Google Analytics dibereskan: halaman admin tidak ikut terhitung, klik WhatsApp dan formulir tercatat.")
    + '</div>')))

A.append(slide("Mudah dihubungi", (
    '<h2 class="title">Tamu lebih mudah menghubungi Kinghouse</h2>'
    '<table class="cmp"><thead><tr><th></th><th>Sebelumnya</th><th>Sekarang</th></tr></thead><tbody>'
    '<tr><td>Formulir kontak</td><td>Terlihat terkirim, tetapi pesan tidak pernah masuk.</td><td class="now">Pesan diteruskan ke WhatsApp tim.</td></tr>'
    '<tr><td>Tombol WhatsApp</td><td>Tamu harus memilih jalur WhatsApp dulu.</td><td class="now">Langsung membuka nomor yang sesuai: tamu atau pemilik properti.</td></tr>'
    '<tr><td>Formulir gagal kirim</td><td>Tamu tetap melihat tulisan berhasil.</td><td class="now">Tamu ditawari kirim lewat WhatsApp.</td></tr>'
    '<tr><td>Halaman villa di HP</td><td>Harga tidak selalu terlihat saat layar digulir.</td><td class="now">Bar harga dan cek ketersediaan tetap terlihat di bawah layar.</td></tr>'
    '<tr><td>Untuk pemilik properti</td><td>Belum ada kalkulator pendapatan.</td><td class="now">Ada kalkulator pendapatan dan formulir khusus pemilik.</td></tr>'
    '</tbody></table>')))

A.append(slide("Cepat di HP", (
    '<h2 class="title">Beranda di HP kini memuat separuh data</h2>'
    '<div class="split even"><div>'
    '<div class="stat" style="grid-template-columns:330px 1fr"><b>−49<small>%</small></b><div><h3>Data saat membuka beranda di HP</h3><p>1,07 MB menjadi 0,54 MB</p></div></div>'
    '<div class="stat" style="grid-template-columns:330px 1fr"><b>−53<small>%</small></b><div><h3>Data saat membuka halaman villa di HP</h3><p>0,95 MB menjadi 0,45 MB</p></div></div>'
    '<div class="stat" style="grid-template-columns:330px 1fr"><b>0,99</b><div><h3>Skor kecepatan Google (maksimal 1,0)</h3><p>Sudah bagus sejak awal dan tetap terjaga</p></div></div>'
    '</div><div>'
    + item("Mudah disentuh", "Semua tombol di halaman publik minimal 44 piksel, ukuran yang nyaman untuk jempol.")
    + item("Tulisan lebih jelas", "Warna teks dinaikkan sampai kontrasnya mudah dibaca, termasuk di footer dan tombol emas.")
    + item("Tidak terpotong", "Bagian atas beranda pas di layar HP. Video latar hanya dimainkan di perangkat yang kuat.")
    + '</div></div>')))

A.append(slide("Ditemukan di Google", (
    '<h2 class="title">Cara Google membaca Kinghouse dirapikan</h2><div class="grid2">'
    + item("Judul dan deskripsi baru", "Ditulis dengan bahasa manfaat untuk tamu, bukan istilah pengelolaan aset.")
    + item("Data villa sesuai kenyataan", "Harga, telepon, dan daftar tanya-jawab disamakan dengan isi website. Rating Airbnb dihapus karena aturan Google melarangnya.")
    + item("Satu alamat untuk satu halaman", "Alamat ganda atau salah, misalnya villa Jagakarsa di bawah area Tangerang, kini tidak ditemukan sehingga Google tidak bingung.")
    + item("Dua bahasa tersambung", "Versi Indonesia dan Inggris saling dikenali. Halaman Indonesia mulai muncul di hasil pencarian.")
    + item("Audit menyeluruh 12 Desember", "74 halaman diperiksa untuk SEO, kecepatan, dan kemudahan akses. Hasilnya dikerjakan sampai 14 Desember.")
    + item("Artikel untuk pemilik properti", "6 artikel dijadwalkan terbit November–Desember, dimulai dari biaya jasa kelola Airbnb.")
    + '</div>')))

A.append(slide("Villa dan harga", (
    '<h2 class="title">Dua villa baru dan harga yang lebih tepat</h2>'
    '<div class="split even"><div>'
    + item("Santorini Private Pool, Bandung", "Halaman dan galeri foto sudah tayang. Sudah dilihat 19 kali di bulan ini.")
    + item("Villa Nature Ciwidey, Bandung", "Foto yang miring sudah ditegakkan, dan harga Rp 6.000.000 per malam dari price list pemilik sudah tampil (sebelumnya Hubungi untuk harga). Villa titip jual: ketersediaan dikonfirmasi lewat WhatsApp, tanpa sinkron kalender Airbnb.")
    + '</div><div>'
    + item("Harga musim ramai dan per tamu", "Widget booking kini menghitung harga musim ramai dan jumlah tamu. Artikel Tahun Baru kini memuat tarif lengkap 2–6 kamar, dan jumlah kamar Versatile House dibetulkan menjadi 6.")
    + item("Paket wedding", "Hanya Full Board, agar penawaran jelas dan tidak membingungkan calon pengantin.")
    + '</div></div>')))

A.append(slide("Aman dan jujur", (
    '<h2 class="title">Yang kami amankan dan kami hapus</h2>'
    + todo("1", "Link kalender Airbnb kini tersimpan di server", "Sebelumnya link iCal bisa dibaca siapa saja lewat kode website, sehingga orang luar bisa melihat kalender okupansi tiap villa. Link lama sudah terlanjur terbuka, jadi perlu dibuat ulang di Airbnb.", "PERLU TINDAKAN ANDA")
    + todo("2", "Nama dan email pengisi formulir tidak lagi dikirim ke Google Analytics", "Mengirim data pribadi ke Google melanggar kebijakan Google dan berisiko terhadap UU Pelindungan Data Pribadi.")
    + todo("3", "Klaim yang tidak bisa dibuktikan dihapus", "Misalnya tulisan 3 tamu sedang melihat villa dan Concierge Online yang selalu menyala padahal jam kantor Senin–Jumat.")
    + todo("4", "Pengecekan otomatis", "Setiap perubahan kini dicek otomatis (kualitas kode, uji, dan build) sebelum tayang."))))

A.append(slide("Hasil di Google", (
    '<h2 class="title">Hasil di Google: tampil dan diklik lebih banyak</h2>' + LEGEND
    + pair("Klik dari Google", "orang yang menekan hasil pencarian", 60, 95)
    + pair("Tampil di Google", "berapa kali Kinghouse muncul di hasil pencarian", 3874, 6092)
    + pair("Kunjungan lewat Google", "sesi yang datang dari pencarian Google", 85, 125)
    + '<div class="note" style="margin-top:24px">Posisi rata-rata di Google bergeser dari 8,8 ke 9,9. Itu wajar karena Kinghouse kini muncul di lebih banyak jenis pencarian. Perbaikan 12–14 Desember baru mulai diproses Google, dampaknya biasanya terlihat dalam beberapa minggu.</div>')))

A.append(slide("Kunjungan website", (
    '<h2 class="title">Total kunjungan stabil, asalnya bergeser</h2>' + LEGEND
    + pair("Lewat Google", "pencarian organik", 85, 125)
    + pair("Langsung", "mengetik alamat atau tersimpan", 100, 117)
    + pair("Asisten AI", "ChatGPT dan sejenisnya", 97, 49)
    + '<div class="note" style="margin-top:24px">Total 292 kunjungan dari 215 orang, 81% dari Indonesia. Kunjungan dari asisten AI turun, tetapi yang datang lebih serius: <b>69%</b> benar-benar membaca (sebelumnya 65%) dan <b>33%</b> melakukan aksi penting (sebelumnya 12%).</div>')))

_ev = [("Klik tombol WhatsApp", 33), ("Membuka pilihan WhatsApp", 31), ("Cek ketersediaan", 26), ("Mulai mengisi formulir", 8),
       ("Klik Owner Services", 6), ("Membuka kalkulator pendapatan", 5), ("Membuka pilihan booking", 3), ("Formulir terkirim", 2)]
A.append(slide("Tamu yang menghubungi", (
    '<h2 class="title">Pengunjung lebih memilih WhatsApp</h2><div class="split" style="grid-template-columns:7fr 5fr"><div>'
    + "".join(hbar(l, n, 33) for l, n in _ev) + '</div><div>'
    '<p class="lead" style="margin-bottom:24px">Ini angka awal. Pelacakan klik dan formulir baru dipasang 18 November dan dirapikan 12 Desember, jadi belum ada pembanding dengan bulan lalu.</p>'
    '<p class="small">Google Tag Manager (GTM-PH9N4N7H) aktif dan sehat. Saat ini pelacakan berjalan lewat kode website, container GTM belum berisi tag.</p>'
    '</div></div>')))

A.append(slide("Keputusan", (
    '<h2 class="title">Empat hal yang kami butuhkan dari Anda</h2>'
    + todo("1", "Buat ulang link iCal di Airbnb untuk tiap villa yang dikelola penuh", "Tidak berlaku untuk villa titip jual di Bandung. Sekitar 10 menit per villa, oleh pemilik akun Airbnb. Setelah itu kirim link baru ke kami agar dipasang.", "MENDESAK")
    + todo("2", "Konfirmasi status Superhost", "Website menulis Official Airbnb Superhost, tetapi data tiap villa menyatakan bukan Superhost. Jika benar, kirim tangkapan layar profil Airbnb sebagai bukti. Jika tidak, tulisan itu kami ganti.")
    + todo("3", "Villa Putih: foto dan detail untuk ditayangkan", "Price list pemilik (Rp 4.800.000 per malam, 12 tamu) sudah kami terima, tetapi villa belum tayang di website karena belum ada foto dan keterangan lengkap. Kirim foto resolusi asli. Karena titip jual, ketersediaan tetap lewat WhatsApp.")
    + todo("4", "Pilih prioritas bulan depan", "Fokus ke tamu liburan, acara (wedding dan retreat), atau pemilik properti yang menitipkan villa.")
)))

A.append(slide("Usulan bulan depan", (
    '<h2 class="title">Usulan untuk periode berikutnya</h2><div class="grid2">'
    + item("Pantau dampak perbaikan Desember", "Laporan singkat tiap minggu: klik, tampil, dan posisi di Google.")
    + item("Dorong halaman acara ke halaman 1 Google", "Garden wedding dan corporate retreat kini di peringkat 10–25. Konten dan tautan antar halaman diperkuat.")
    + item("Terbitkan artikel sesuai jadwal", "Sambungkan tiap artikel ke halaman villa dan halaman pemilik properti.")
    + item("Perkuat kepercayaan", "Kumpulkan ulasan tamu asli dan lengkapi profil Google Bisnis Kinghouse.")
    + '</div><p class="small" style="margin-top:28px">Semua butir di atas masih usulan. Kami mengerjakannya setelah Anda memilih prioritas.</p>')))

# ───────────────────────── Deck 2: SEO Villa Jagakarsa ─────────────────────────
B = []
B.append(
    '<section class="slide cover">' + sg((1010, 700, 140, "b"), (1790, 90, 110, "p"), (90, 880, 90, "p"), (1000, 120, 70, "b"))
    + '<header class="top"><img src="assets/logo-secondary.svg" alt="menako studio"><span></span></header>'
    '<div class="main"><h1>Laporan SEO Villa Jagakarsa</h1>'
    '<p class="lead">Versatile House Jagakarsa di Google: apa yang dioptimasi, kata kunci yang membawa tamu, dan peluang berikutnya.</p>'
    '<p class="date">16 November – 16 Desember 2026</p></div>'
    '<img class="photo" src="assets/villa-jagakarsa.webp" alt="Kolam renang dan kebun Versatile House Jagakarsa">'
    '<footer class="foot"><span>Kinghouse Management · 15 Desember 2026</span><span class="w">menako studio</span></footer></section>')

B.append(slide("Ringkasan", (
    '<h2 class="title">Villa Jagakarsa lebih sering tampil dan lebih sering diklik di Google</h2>'
    '<div class="split"><div><p class="lead">Angka di sini menghitung semua halaman yang alamatnya memuat jagakarsa: villa, acara, artikel, dan halaman area, dalam dua bahasa.</p></div><div>'
    '<div class="stat"><b>+47<small>%</small></b><div><h3>Klik dari Google</h3><p>17 klik naik menjadi 25 klik</p></div></div>'
    '<div class="stat"><b>+70<small>%</small></b><div><h3>Tampil di hasil pencarian</h3><p>407 kali naik menjadi 690 kali</p></div></div>'
    '<div class="stat"><b>204</b><div><h3>Halaman Jagakarsa dilihat</h3><p>26% dari semua halaman yang dilihat di website (778)</p></div></div>'
    '</div></div>')))

B.append(slide("Optimasi", (
    '<h2 class="title">Yang kami optimasi untuk Villa Jagakarsa</h2><div class="grid2">'
    + item("Judul dan deskripsi di Google", "Judul: Versatile House With Garden — Jagakarsa. Deskripsi menonjolkan 6 kamar, 12 tamu, kebun dan kolam pribadi, serta cara memesan.")
    + item("Data untuk Google", "Harga, telepon tamu, dan gambar disamakan dengan data villa. Rating Airbnb yang berisiko dihapus. Data kini terbaca oleh Google, Bing, dan asisten AI.")
    + item("Satu alamat per halaman", "Alamat ganda villa ini di bawah area lain (Tangerang) kini tidak ditemukan, sehingga kekuatan halaman tidak terbagi.")
    + item("Dua bahasa", "Versi Inggris dan Indonesia saling terhubung. Halaman Indonesia sudah mendapat 6 klik dan 153 tampil.")
    + item("Halaman pendukung", "3 halaman acara (garden wedding, corporate retreat, ulang tahun), 2 artikel Jagakarsa, dan panduan villa private pool Jakarta Selatan.")
    + item("Kecepatan", "Halaman villa di HP memuat 53% lebih sedikit data. Skor kecepatan Google 0,99 dari 1,0.")
    + '</div>')))

B.append(slide("Kata kunci", (
    '<h2 class="title">Kata kunci yang membawa tamu</h2><div class="split" style="grid-template-columns:7fr 5fr"><div>'
    '<table class="tbl"><thead><tr><th>Kata kunci</th><th>Klik</th><th>Tampil</th><th>Posisi</th></tr></thead><tbody>'
    '<tr class="hi"><td>versatile house with beautiful garden beyond</td><td>4</td><td>45</td><td>3,2</td></tr>'
    '<tr><td>villa private pool jakarta</td><td>1</td><td>15</td><td>4,5</td></tr>'
    '<tr><td>villa jakarta private pool</td><td>1</td><td>9</td><td>15,3</td></tr>'
    '<tr><td>garden wedding venue jakarta</td><td>0</td><td>16</td><td>22,1</td></tr>'
    '<tr><td>event venue jakarta</td><td>0</td><td>4</td><td>25,0</td></tr>'
    '<tr><td>situs king house <small>nama brand</small></td><td>21</td><td>107</td><td>1,4</td></tr>'
    '<tr><td>kinghouse <small>nama brand</small></td><td>6</td><td>1.705</td><td>4,1</td></tr>'
    '</tbody></table></div><div>'
    '<p class="lead" style="margin-bottom:22px">Orang yang mencari nama villa langsung menemukannya di posisi 3.</p>'
    '<p class="small">Pencarian nama brand menunjukkan orang sudah mengenal Kinghouse. Pencarian umum seperti garden wedding dan event venue masih di peringkat 22–25, ini peluang terbesar.</p>'
    '<p class="small" style="margin-top:18px"><b>Di mana melihat sendiri:</b> Search Console → Performa → Kueri. Di Google Analytics: Laporan → Acquisition → Google organic search traffic.</p>'
    '<p class="small" style="margin-top:18px">Google menyembunyikan sebagian kata kunci demi privasi, jadi total di tabel lebih kecil dari total klik per halaman.</p>'
    '</div></div>')))

B.append(slide("Halaman", (
    '<h2 class="title">Halaman Jagakarsa di hasil Google</h2>'
    '<table class="tbl"><thead><tr><th>Halaman</th><th>Klik</th><th>Tampil</th><th>Klik per tampil</th><th>Posisi</th></tr></thead><tbody>'
    '<tr class="hi"><td>Villa, versi Inggris <small>/locations/jagakarsa/villas/versatile-house-jagakarsa</small></td><td>7</td><td>117</td><td>6,0%</td><td>6,5</td></tr>'
    '<tr class="hi"><td>Villa, versi Indonesia <small>/id/locations/jagakarsa/villas/versatile-house-jagakarsa</small></td><td>6</td><td>153</td><td>3,9%</td><td>5,6</td></tr>'
    '<tr><td>Halaman area Jagakarsa, Indonesia <small>/id/locations/jagakarsa</small></td><td>4</td><td>117</td><td>3,4%</td><td>7,7</td></tr>'
    '<tr><td>Artikel ulang tahun dan family gathering <small>/blog/tempat-ulang-tahun-family-gathering-jagakarsa</small></td><td>3</td><td>58</td><td>5,2%</td><td>6,5</td></tr>'
    '<tr><td>Garden wedding, Inggris dan Indonesia <small>/events/garden-wedding-jagakarsa</small></td><td>4</td><td>81</td><td>4,9%</td><td>10,0–16,1</td></tr>'
    '<tr><td>Halaman area Jagakarsa, Inggris <small>/locations/jagakarsa</small></td><td>1</td><td>123</td><td>0,8%</td><td>25,9</td></tr>'
    '</tbody></table>')))

B.append(slide("Perbandingan", (
    '<h2 class="title">Dibanding bulan lalu</h2>' + LEGEND
    + pair("Klik dari Google", "semua halaman Jagakarsa", 17, 25)
    + pair("Tampil di Google", "semua halaman Jagakarsa", 407, 690)
    + '<div class="note" style="margin-top:28px">Halaman villa versi Indonesia naik dari 1 klik (39 tampil) menjadi 6 klik (153 tampil). Halaman villa versi Inggris tampil lebih jarang (209 menjadi 117) tetapi klik per tampilnya naik dari 2,9% ke 6,0%.</div>')))

B.append(slide("Perilaku pengunjung", (
    '<h2 class="title">Setelah sampai di halaman Jagakarsa</h2><div class="split" style="grid-template-columns:7fr 5fr"><div>'
    '<table class="tbl"><thead><tr><th>Halaman</th><th>Dilihat</th><th>Waktu baca</th></tr></thead><tbody>'
    '<tr><td>Corporate retreat Jagakarsa</td><td>41</td><td>40 dtk</td></tr>'
    '<tr class="hi"><td>Villa, versi Inggris</td><td>38</td><td>1 mnt 07 dtk</td></tr>'
    '<tr class="hi"><td>Villa, versi Indonesia</td><td>35</td><td>1 mnt 01 dtk</td></tr>'
    '<tr><td>Ulang tahun Jagakarsa</td><td>22</td><td>1 mnt 18 dtk</td></tr>'
    '<tr><td>Garden wedding, versi Indonesia</td><td>22</td><td>50 dtk</td></tr>'
    '<tr><td>Garden wedding, versi Inggris</td><td>14</td><td>56 dtk</td></tr>'
    '<tr><td>Artikel ulang tahun dan family gathering</td><td>14</td><td>32 dtk</td></tr>'
    '</tbody></table></div><div>'
    '<p class="lead" style="margin-bottom:22px">Halaman villa dibaca lebih dari satu menit, dan mencatat 9 aksi penting seperti klik WhatsApp dan cek ketersediaan.</p>'
    '<p class="small">Kami tidak membandingkan jumlah halaman dilihat dengan bulan lalu, karena pelacakan halaman baru dirapikan pada 18 November.</p>'
    '</div></div>')))

B.append(slide("Kecepatan", (
    '<h2 class="title">Halaman villa cepat, dan sekarang lebih ringan</h2>'
    '<table class="cmp"><thead><tr><th></th><th>Sebelum</th><th>Sesudah</th></tr></thead><tbody>'
    '<tr><td>Data diunduh di HP</td><td>0,95 MB</td><td class="now">0,45 MB (turun 53%)</td></tr>'
    '<tr><td>Layar tersendat di HP</td><td>76 milidetik</td><td class="now">8 milidetik</td></tr>'
    '<tr><td>Skor kecepatan Google di HP</td><td>0,99</td><td class="now">0,99 (sudah maksimal)</td></tr>'
    '<tr><td>Waktu konten utama muncul</td><td>1,95 detik</td><td class="now">1,95 detik (tetap cepat)</td></tr>'
    '</tbody></table><p class="small" style="margin-top:24px">Hasil uji laboratorium Google Lighthouse pada profil HP, versi build produksi. Ukuran data di komputer: 0,55 MB menjadi 0,58 MB, tetap ringan.</p>')))

B.append(slide("Google Maps", (
    '<h2 class="title">Profil Google Maps bisa dioptimalkan</h2>'
    '<p class="lead" style="margin-bottom:22px">Ini usulan, belum dikerjakan. Hanya akun pemilik profil yang bisa mengubahnya.</p>'
    + todo("1", "Foto terbaru dan lengkap", "Kolam, kebun, tiap kamar, dan area acara. Profil dengan banyak foto lebih sering diklik.")
    + todo("2", "Data dasar terisi", "Kategori, jam, nomor WhatsApp, dan alamat sama persis dengan di website dan Airbnb.")
    + todo("3", "Ulasan tamu", "Minta tamu yang puas menulis ulasan dan balas semuanya, termasuk yang pendek.")
    + todo("4", "Link website diberi penanda", "Tambah ?utm_source=google&utm_medium=organic&utm_campaign=gbp di link profil agar Maps terpisah di Analytics. Angka Maps belum bisa kami laporkan.")
    )))

B.append(slide("Peluang", (
    '<h2 class="title">Usulan peluang berikutnya untuk Villa Jagakarsa</h2>'
    + todo("1", "Naikkan halaman acara dari peringkat 10–25 ke halaman 1", "Garden wedding venue Jakarta sudah tampil 16 kali di posisi 22. Tambah konten, foto acara, dan tautan dari artikel Jagakarsa.")
    + todo("2", "Perkuat halaman area Jagakarsa", "Dilihat 123 kali di Google tetapi di posisi 26 dan hanya 1 klik. Tambahkan panduan sekitar villa dan tautan ke villa serta acara.")
    + todo("3", "Samakan klik versi Indonesia dengan versi Inggris", "Versi Indonesia mendapat 3,9% klik per tampil, versi Inggris 6,0%. Judul versi Indonesia perlu diperjelas.")
    )))

B.append(slide("Catatan data", (
    '<h2 class="title">Sumber dan batasan data</h2><div class="grid2">'
    + item("Sumber", "Google Analytics 4 dan Search Console properti Kinghouse Management (kinghousemanagement.com), diambil 15 Desember 2026.")
    + item("Periode", "Periode ini 16 Nov – 16 Des 2026. Pembanding 16 Okt – 15 Nov 2026, dengan panjang hari yang sama.")
    + item("Cakupan halaman", "Halaman yang alamatnya memuat jagakarsa. Search Console juga mencatat halaman area, acara, dan artikel.")
    + item("Cara melihat sendiri", "Kata kunci: Search Console → Performa → Kueri, atau Google Analytics → Laporan → Acquisition → Google organic search traffic.")
    + item("Batasan", "Data Search Console tertunda 2–3 hari, dan perbaikan 12–14 Desember belum sepenuhnya terlihat. Angka kecil (satuan klik) mudah naik turun.")
    + '</div>')))

A.append(src_slide())
(OUT / "01-laporan-progres-reizky.html").write_text(doc("Laporan Progres Kinghouse 16 Nov – 16 Des 2026", A))
B.append(src_slide())
(OUT / "02-laporan-seo-villa-jagakarsa.html").write_text(doc("Laporan SEO Villa Jagakarsa 16 Nov – 16 Des 2026", B))
print(len(A), len(B))
