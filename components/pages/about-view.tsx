import Image from "next/image"
import Link from "@/components/ui/localized-link"
import {
  ArrowRight,
  Sparkles,
  Building2,
  CheckCircle2,
  HeartHandshake,
  MapPin,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  Clock,
  Briefcase,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { SITE_RATING } from "@/lib/constants"
import type { SiteLocale } from "@/lib/i18n/site"

interface ServiceItem {
  name: string
  desc: string
}

interface PillarItem {
  icon: typeof TrendingUp
  title: string
  desc: string
}

/** Server-rendered About page; `locale` comes from the route (/about or /id/about). */
export function AboutView({ locale }: { locale: SiteLocale }) {
  const isId = locale === "id"

  const content = isId
    ? {
        heroBadge: "PT Kreasi Usman Gosse • Berdiri Sejak 2020",
        heroTitleStart: "Dari Komitmen Kebersihan Berdaya Sosial,",
        heroTitleHighlight: "Menuju Pengelolaan Properti Menyeluruh.",
        heroDesc:
          "Kinghouse Management hadir sebagai mitra co-hosting dan pengelolaan properti profesional terpercaya di Jabodetabek. Menghubungkan keunggulan operasional kebersihan berakar sejak 2020 dengan strategi pendapatan modern untuk villa, apartemen, dan rumah liburan Anda.",
        legalEntity: "Badan Hukum: PT Kreasi Usman Gosse",
        locationBadge: "Tangerang Selatan & Jabodetabek",

        visionEyebrow: "Layanan Manajemen Menyeluruh",
        visionTitle: "Maksimalkan Pendapatan Sewa Properti Anda Secara Pasif",
        visionHighlight:
          "Kinghouse Management adalah penyedia layanan pengelolaan properti dan co-hosting profesional khusus untuk villa, apartemen, dan rumah liburan (Airbnb & sewa harian). Kami membantu pemilik properti memaksimalkan pendapatan sewa secara pasif melalui manajemen menyeluruh—mulai dari optimasi listing, strategi harga harian, komunikasi tamu 24/7, hingga operasional kebersihan dan perawatan unit.",
        visionDesc:
          "Bagi banyak pemilik, mengelola sewa harian seringkali menguras waktu dan tenaga: merespons chat di larut malam, memastikan unit bersih tepat waktu sebelum tamu baru tiba, hingga mengatasi komplain. Percayakan pengelolaan properti Anda pada Kinghouse Management untuk menghadirkan pengalaman menginap berkualitas tinggi bagi para tamu tanpa menyita waktu berharga Anda.",
        btnFeeSplit: "Lihat Layanan & Fee Pengelolaan",
        btnViewPortfolio: "Lihat Portofolio Unit",
        photoTag: "Hospitality Standar Superhost",
        photoTitle: "Versatile House With Garden, Jagakarsa",
        photoReviews: `${SITE_RATING.value.toFixed(1)} ★ Superhost • ${SITE_RATING.reviewCount} Ulasan Tamu di Airbnb`,

        pillars: [
          {
            icon: TrendingUp,
            title: "Optimasi Listing & Dynamic Pricing",
            desc: "Fotografi editorial arsitektural, copywriting berbasis SEO, serta algoritma penyesuaian harga harian untuk memaksimalkan okupansi dan yield pendapatan sewa.",
          },
          {
            icon: Clock,
            title: "Komunikasi Tamu 24/7",
            desc: "Respon multilingual instan dalam hitungan menit, koordinasi self check-in dengan smart lock, dan layanan concierge sepanjang masa menginap.",
          },
          {
            icon: Sparkles,
            title: "Kebersihan & Linen Hotel Bintang 5",
            desc: "Didukung langsung oleh divisi Kinghouse Cleaning; standar inspeksi berlapis, pencucian linen higienis, dan restock amenities premium.",
          },
          {
            icon: ShieldCheck,
            title: "Perawatan & Proteksi Aset Menyeluruh",
            desc: "Preventative maintenance berkala (AC, plumbing, kelistrikan), inventarisasi berkala, serta laporan keuangan transparan setiap bulan bagi pemilik.",
          },
        ] as PillarItem[],

        heritageEyebrow: "Sejarah Awal • Social Enterprise Berkelanjutan",
        heritageTitle: "Kinghouse Cleaning:",
        heritageQuote: "Membersihkan Bukan Sekadar Kebersihan, Melainkan Kesempatan untuk Memulai Kembali.",
        heritageBio1:
          "Didirikan pada tahun 2020, Kinghouse Cleaning adalah perusahaan jasa kebersihan profesional berbasis di Jakarta yang lahir dengan misi sosial untuk memberdayakan komunitas lokal. Sebagai wirausaha sosial (social enterprise), Kinghouse Cleaning berfokus memberikan keterampilan kerja, pelatihan teknis berstandar tinggi, serta dukungan kewirausahaan kepada para karyawannya—sebagian besar merupakan single mothers dan perempuan kepala rumah tangga—sehingga mereka dapat meningkatkan taraf dan kualitas hidup keluarga mereka secara mandiri dan bermartabat.",
        heritageBio2:
          "Kinghouse Cleaning meyakini bahwa tindakan membersihkan bukan sekadar menjaga kebersihan fisik, melainkan kesempatan untuk memulai lembaran baru (opportunity to start over). Prinsip inilah yang menumbuhkan dedikasi tanpa kompromi dalam memberikan standar kebersihan tertinggi dan perhatian pada setiap detail terkecil bagi setiap klien.",
        heritageBtn: "Kunjungi Situs Resmi Kinghouse Cleaning",
        impactTitle: "Dampak Sosial Nyata",
        impactSubtitle: "Pemberdayaan Komunitas Berkelanjutan",
        impactCheck1Title: "Pelatihan Keterampilan: ",
        impactCheck1Desc:
          "Pembekalan standard operating procedure (SOP) sanitasi hotel internasional dan sertifikasi higienitas.",
        impactCheck2Title: "Pendapatan Adil & Bermartabat: ",
        impactCheck2Desc:
          "Memberikan upah kompetitif serta jaminan kesejahteraan yang menopang ekonomi keluarga.",
        impactCheck3Title: "Fondasi Co-Hosting Kinghouse: ",
        impactCheck3Desc:
          "Keahlian tim turnover inilah yang menjaga rating kebersihan 4.9★ di seluruh listing Airbnb kami.",

        servicesTitle: "Layanan Kebersihan & Operasional",
        servicesSubtitle: "11 Layanan Khusus Berstandar Hospitality",
        cleaningServices: [
          { name: "Kebersihan Komersial", desc: "Kantor komersial, ritel, & ruang publik" },
          { name: "Kebersihan Hunian", desc: "Perumahan, hunian tapak, & private residence" },
          { name: "Kebersihan Properti Sewa (Airbnb)", desc: "Turnover kilat standar hotel 5-bintang" },
          { name: "Kebersihan Pindahan", desc: "Deep cleaning transisi penyewa baru" },
          { name: "Kebersihan Area Bersama", desc: "Area lobi, koridor, & fasilitas bersama" },
          { name: "Kebersihan Pasca-Renovasi", desc: "Pembersihan sisa renovasi & serah terima" },
          { name: "Kebersihan Acara", desc: "Pembersihan sebelum & sesudah pesta / wedding" },
          { name: "Petugas Kebersihan Harian", desc: "Staf kebersihan on-site harian berdedikasi" },
          { name: "Perawatan Lantai & Karpet", desc: "Treatment marmer, vinil, & cuci karpet" },
          { name: "Pembersihan Kaca", desc: "Pembersihan kaca luar & dalam bebas noda" },
          { name: "Disinfeksi", desc: "Sterilisasi uap & disinfektan bersertifikasi" },
        ] as ServiceItem[],

        industriesTitle: "Sektor Industri yang Dilayani",
        industriesSubtitle: "13 Portofolio Klien & Fasilitas Komersial",
        industriesServed: [
          "Properti sewa harian (Airbnb)",
          "Hotel & resort butik",
          "Real estate & developer",
          "Ritel & showroom",
          "Restoran & kafe",
          "Gedung perkantoran",
          "Kantor & studio produksi",
          "Studio rekaman & editing",
          "Gudang",
          "Pusat distribusi",
          "Fasilitas medis & klinik",
          "Rumah ibadah",
          "Gedung pemerintahan",
        ],

        corpEyebrow: "Badan Hukum & Entitas Perusahaan",
        corpCompany: "PT Kreasi Usman Gosse",
        corpAddressLabel: "Kantor Operasional & Virtual Office Resmi:",
        corpAddress:
          "18 Office Park Building 21th Floor Unit C. Jl. TB Simatupang Kav. 18, Jakarta Selatan, 12520",
        btnGbp: "Google Business Profile",
        btnCareers: "Karir di Glints",

        ctaTitle: "Siap Mentransformasi Properti Anda Bersama Kinghouse?",
        ctaDesc:
          "Dapatkan audit potensi pendapatan sewa gratis untuk villa atau apartemen Anda di Jabodetabek, dan biarkan tim profesional kami menangani seluruh operasional harian Anda.",
        ctaBtnPrimary: "Ajukan Audit Properti Gratis",
        ctaBtnSecondary: "Hubungi Concierge Kami",
      }
    : {
        heroBadge: "PT Kreasi Usman Gosse • Established 2020",
        heroTitleStart: "From Socially-Empowered Cleaning Roots,",
        heroTitleHighlight: "Towards Full-Spectrum Property Stewardship.",
        heroDesc:
          "Kinghouse Management stands as a trusted professional co-hosting and short-stay property asset management partner in Greater Jakarta. Bridging operational cleaning excellence established in 2020 with modern dynamic yield strategies for your luxury villas, apartments, and vacation retreats.",
        legalEntity: "Legal Entity: PT Kreasi Usman Gosse",
        locationBadge: "South Tangerang & Greater Jakarta",

        visionEyebrow: "Full-Spectrum Asset Management",
        visionTitle: "Maximize Your Property Rental Yield Passively",
        visionHighlight:
          "Kinghouse Management is a professional property management and co-hosting service provider specializing in luxury villas, boutique apartments, and vacation homes (Airbnb & short-stay rentals). We help property owners maximize rental revenue passively through end-to-end management—from listing optimization and dynamic pricing algorithms to 24/7 guest communications, 5-star cleaning, and proactive maintenance.",
        visionDesc:
          "For many owners, managing short-term rentals is demanding and time-consuming: responding to late-night guest inquiries, ensuring turnover cleaning finishes before the next check-in, and handling on-site maintenance. Entrust your property to Kinghouse Management to deliver exceptional guest experiences while safeguarding your valuable time.",
        btnFeeSplit: "See Services & Management Fees",
        btnViewPortfolio: "View Unit Portfolio",
        photoTag: "Superhost Hospitality",
        photoTitle: "Versatile House With Garden, Jagakarsa",
        photoReviews: `${SITE_RATING.value.toFixed(1)} ★ Superhost • ${SITE_RATING.reviewCount} Airbnb Guest Reviews`,

        pillars: [
          {
            icon: TrendingUp,
            title: "Listing Optimization & Dynamic Pricing",
            desc: "Architectural editorial photography, SEO-driven copywriting, and real-time algorithmic daily rate adjustments to maximize occupancy and rental yield.",
          },
          {
            icon: Clock,
            title: "24/7 Multilingual Guest Communications",
            desc: "Instant multilingual responses within minutes, seamless smart-lock self check-in coordination, and dedicated concierge care throughout the guest stay.",
          },
          {
            icon: Sparkles,
            title: "5-Star Hotel Cleaning & Linen Care",
            desc: "Powered directly by Kinghouse Cleaning; multi-tier inspection protocols, commercial hygienic linen laundering, and premium luxury amenities replenishment.",
          },
          {
            icon: ShieldCheck,
            title: "Comprehensive Asset Care & Protection",
            desc: "Routine preventative maintenance (HVAC, plumbing, electrical), periodic inventory audits, and transparent monthly financial reporting for owners.",
          },
        ] as PillarItem[],

        heritageEyebrow: "Origins & Heritage • Sustainable Social Enterprise",
        heritageTitle: "Kinghouse Cleaning:",
        heritageQuote: "Cleaning is More Than Hygiene, It’s an Opportunity to Start Over.",
        heritageBio1:
          "Founded in 2020, Kinghouse Cleaning is a professional cleaning service enterprise based in Jakarta born with a vibrant social mission: empowering local communities. As a dedicated social enterprise, Kinghouse Cleaning equips its team members—principally single mothers and women heads of household—with market-ready professional skills, international hotel-standard sanitation training, and entrepreneurial empowerment, enabling them to elevate their families' livelihoods with pride and dignity.",
        heritageBio2:
          "Kinghouse Cleaning firmly believes that cleaning is more than physical hygiene; it represents an opportunity to start over. This philosophy drives an uncompromising dedication to delivering the highest sanitation standards and meticulous attention to every detail for every client.",
        heritageBtn: "Visit Kinghouse Cleaning Official Website",
        impactTitle: "Tangible Social Impact",
        impactSubtitle: "Sustainable Community Empowerment",
        impactCheck1Title: "Vocational Training: ",
        impactCheck1Desc:
          "International hotel sanitation standard operating procedures (SOP) and certified hygiene protocols.",
        impactCheck2Title: "Fair & Dignified Income: ",
        impactCheck2Desc:
          "Competitive living wages and comprehensive welfare assurances supporting domestic family stability.",
        impactCheck3Title: "Kinghouse Co-Hosting Foundation: ",
        impactCheck3Desc:
          "This meticulous turnover workforce maintains our 4.9★ cleanliness rating across all managed listings.",

        servicesTitle: "Specialized Cleaning & Operations",
        servicesSubtitle: "11 Hospitality-Grade Cleaning Services",
        cleaningServices: [
          { name: "Commercial Cleaning", desc: "Commercial offices, retail, & public facilities" },
          { name: "Residential Cleaning", desc: "Private estates, landed residences, & apartments" },
          { name: "Rental Cleaning (Airbnb)", desc: "Rapid 5-star hotel-standard turnover cleaning" },
          { name: "Move Out / In Cleaning", desc: "Comprehensive deep sanitization for tenant transitions" },
          { name: "Common Area Cleaning", desc: "Lobbies, corridors, & shared resident amenities" },
          { name: "Construction Cleaning", desc: "Post-renovation debris clearing & handover prep" },
          { name: "Event Cleaning", desc: "Pre- and post-celebration event & wedding venue care" },
          { name: "Day Porter Services", desc: "Dedicated on-site daily cleanliness stewards" },
          { name: "Floor & Carpet Care", desc: "Marble restoration, vinyl polishing, & steam carpet wash" },
          { name: "Window Washing Services", desc: "Streak-free exterior & interior architectural glass care" },
          { name: "Disinfecting Services", desc: "Certified electrostatic misting & thermal steam sterilization" },
        ] as ServiceItem[],

        industriesTitle: "Industries & Facilities Served",
        industriesSubtitle: "13 Client Portfolios & Commercial Spaces",
        industriesServed: [
          "Short-term rentals (Airbnb)",
          "Hospitality & Boutique Resorts",
          "Real-Estate & Developer",
          "Retail & Showrooms",
          "Restaurant & Cafe",
          "Office Buildings",
          "Production Offices & Studios",
          "Record Studios & Editing Suites",
          "Warehouse Facilities",
          "Distribution Centers",
          "Medical & Clinic Facilities",
          "Religious Facilities",
          "Municipalities & Gov Buildings",
        ],

        corpEyebrow: "Legal Entity & Corporate Governance",
        corpCompany: "PT Kreasi Usman Gosse",
        corpAddressLabel: "Official Corporate Headquarters & Virtual Office:",
        corpAddress:
          "18 Office Park Building 21th Floor Unit C. Jl. TB Simatupang Kav. 18, Jakarta Selatan, 12520",
        btnGbp: "Google Business Profile",
        btnCareers: "Careers on Glints",

        ctaTitle: "Ready to Transform Your Property with Kinghouse?",
        ctaDesc:
          "Request a complimentary rental revenue audit for your villa or apartment in Greater Jakarta, and let our professional team handle end-to-end daily operations.",
        ctaBtnPrimary: "Request Free Property Audit",
        ctaBtnSecondary: "Contact Our Concierge",
      }

  return (
    <main className="min-h-screen bg-[#FAF7F1] text-brand-charcoal pb-24 selection:bg-brand-sandstone selection:text-brand-charcoal">
      {/* 1. EDITORIAL HERO SECTION */}
      <section className="relative overflow-hidden bg-brand-charcoal text-[#FAF7F1] pt-20 sm:pt-28 pb-20 border-b border-[#3D352E] supergraphic-blueprint-charcoal">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(203,190,160,0.18),transparent_65%)] pointer-events-none" />
        
        <div className="relative mx-auto max-w-7xl px-6 lg:px-12">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center space-x-2.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-xs text-xs tracking-wider uppercase text-brand-gold-light">
              <span className="h-2 w-2 rounded-full bg-brand-gold-light" />
              <span>{content.heroBadge}</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl text-white font-normal leading-[1.1] tracking-tight">
              {content.heroTitleStart} <br />
              <span className="italic text-brand-sandstone">{content.heroTitleHighlight}</span>
            </h1>

            <p className="text-base sm:text-lg text-[#D6CEBE] font-light leading-relaxed">
              {content.heroDesc}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-brand-sandstone">
              <div className="flex items-center space-x-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg">
                <Building2 className="h-3.5 w-3.5 text-brand-gold-light" />
                <span>{content.legalEntity}</span>
              </div>
              <div className="flex items-center space-x-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg">
                <MapPin className="h-3.5 w-3.5 text-brand-gold-light" />
                <span>{content.locationBadge}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supergraphic Architectural Divider */}
      <div className="supergraphic-divider" />

      {/* 2. THE EXPANDED VISION: KINGHOUSE MANAGEMENT */}
      <section className="py-20 bg-white border-b border-border-subtle">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <span className="text-xs uppercase tracking-[0.22em] font-semibold text-bronze">
                  {content.visionEyebrow}
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl text-brand-charcoal font-normal leading-tight">
                  {content.visionTitle}
                </h2>
              </div>

              <div className="space-y-4 text-sm sm:text-base text-brand-warm-stone font-light leading-relaxed">
                <p className="bg-[#FAF7F1] p-5 rounded-xl border-l-4 border-[#8C7F5F] text-brand-charcoal font-normal leading-relaxed">
                  {content.visionHighlight}
                </p>
                <p>
                  {content.visionDesc}
                </p>
              </div>

              <div className="pt-2 flex flex-wrap gap-4">
                <Button size="lg" asChild className="bg-brand-charcoal hover:bg-[#3D352E] text-white shadow-xs">
                  <Link href="/owner-services">
                    {content.btnFeeSplit} <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="border-brand-sandstone text-brand-charcoal hover:bg-[#FAF7F1]">
                  <Link href="/villas">
                    {content.btnViewPortfolio}
                  </Link>
                </Button>
              </div>
            </div>

            {/* Photo Illustration */}
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-border-subtle shadow-md group">
                <Image
                  src="/properties/versatile-house/new/VersatileHouse_06_Dining_Chandelier.jpg"
                  alt="Versatile House Jagakarsa managed by Kinghouse Management"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6 text-white">
                  <span className="text-xs uppercase tracking-wider text-brand-gold-light font-semibold">
                    {content.photoTag}
                  </span>
                  <p className="font-serif text-xl font-normal">
                    {content.photoTitle}
                  </p>
                  <p className="text-xs text-[#FAF7F1]/80 font-light mt-1">
                    {content.photoReviews}
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* 4 Pillars Grid */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {content.pillars.map((pillar, idx) => {
              const Icon = pillar.icon
              return (
                <div
                  key={idx}
                  className="p-6 rounded-xl bg-[#FAF7F1] border border-border-subtle hover:border-[#8C7F5F] hover:shadow-subtle transition-all duration-300 space-y-3"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-nakula-khaki-dark text-white">
                    <Icon className="h-5 w-5 text-[#FAF7F1]" />
                  </div>
                  <h3 className="font-serif text-lg text-brand-charcoal font-semibold">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-brand-warm-stone font-light leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Supergraphic Architectural Divider */}
      <div className="supergraphic-divider" />

      {/* 3. THE FOUNDATIONAL ROOTS: KINGHOUSE CLEANING (EST. 2020) */}
      <section className="py-20 bg-white border-b border-border-subtle">
        <div className="mx-auto max-w-7xl px-6 lg:px-12 space-y-12">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <div className="inline-flex items-center space-x-2 text-xs uppercase tracking-widest text-bronze font-semibold">
                  <HeartHandshake className="h-4 w-4 text-bronze" />
                  <span>{content.heritageEyebrow}</span>
                </div>
                <h2 className="font-serif text-3xl sm:text-4xl text-brand-charcoal font-normal leading-tight">
                  {content.heritageTitle} <br />
                  <span className="italic text-brand-warm-stone">{content.heritageQuote}</span>
                </h2>
              </div>

              <div className="space-y-4 text-sm sm:text-base text-brand-warm-stone font-light leading-relaxed">
                <p>
                  {content.heritageBio1}
                </p>
                <p>
                  {content.heritageBio2}
                </p>
              </div>

              <div className="pt-2">
                <a
                  href="https://www.kinghousecleaning.id/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 px-5 py-3 rounded-full bg-nakula-khaki-dark hover:bg-[#665B41] text-white text-xs font-semibold transition-colors shadow-xs"
                >
                  <span>{content.heritageBtn}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Social Impact Metric Card */}
            <div className="lg:col-span-5">
              <div className="p-8 rounded-3xl bg-[#FAF7F1] border border-border-subtle space-y-6 supergraphic-blueprint-bone">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 rounded-xl bg-brand-charcoal flex items-center justify-center text-white">
                    <Users className="h-5 w-5 text-brand-gold-light" />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl text-brand-charcoal font-semibold">
                      {content.impactTitle}
                    </h3>
                    <p className="text-xs text-brand-warm-stone">{content.impactSubtitle}</p>
                  </div>
                </div>

                <div className="space-y-4 text-xs text-brand-warm-stone leading-relaxed">
                  <div className="flex items-start space-x-3">
                    <CheckCircle2 className="h-4 w-4 text-bronze shrink-0 mt-0.5" />
                    <p>
                      <strong className="text-brand-charcoal">{content.impactCheck1Title}</strong>
                      {content.impactCheck1Desc}
                    </p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <CheckCircle2 className="h-4 w-4 text-bronze shrink-0 mt-0.5" />
                    <p>
                      <strong className="text-brand-charcoal">{content.impactCheck2Title}</strong>
                      {content.impactCheck2Desc}
                    </p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <CheckCircle2 className="h-4 w-4 text-bronze shrink-0 mt-0.5" />
                    <p>
                      <strong className="text-brand-charcoal">{content.impactCheck3Title}</strong>
                      {content.impactCheck3Desc}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 5. SERVICES & INDUSTRIES SERVED BREAKDOWN */}
          <div className="pt-8 border-t border-border-subtle space-y-10">
            
            {/* Services List */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <h3 className="font-serif text-2xl text-brand-charcoal">
                  {content.servicesTitle}
                </h3>
                <span className="text-xs text-brand-warm-stone">{content.servicesSubtitle}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {content.cleaningServices.map((service, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#FAF7F1] border border-border-subtle hover:border-[#8C7F5F] transition-all duration-200 space-y-1"
                  >
                    <span className="text-xs font-semibold text-brand-charcoal block">
                      {service.name}
                    </span>
                    <span className="text-xs text-brand-warm-stone block font-light">
                      {service.desc}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Industries Served */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <h3 className="font-serif text-2xl text-brand-charcoal">
                  {content.industriesTitle}
                </h3>
                <span className="text-xs text-brand-warm-stone">{content.industriesSubtitle}</span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {content.industriesServed.map((industry, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#FAF7F1] border border-border-subtle text-xs font-medium text-brand-warm-stone shadow-2xs hover:border-[#8C7F5F] transition-colors"
                  >
                    &bull; {industry}
                  </span>
                ))}
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Supergraphic Architectural Divider */}
      <div className="supergraphic-divider" />

      {/* 6. CORPORATE TRANSPARENCY & CREDENTIALS */}
      <section className="py-16 bg-[#FAF7F1] border-b border-border-subtle">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="p-8 sm:p-10 rounded-3xl bg-white border border-border-subtle shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 items-center">
              
              <div className="lg:col-span-7 space-y-3">
                <div className="inline-flex items-center space-x-2 text-xs uppercase tracking-wider text-bronze font-semibold">
                  <Building2 className="h-4 w-4" />
                  <span>{content.corpEyebrow}</span>
                </div>
                <h3 className="font-serif text-2xl text-brand-charcoal font-semibold">
                  {content.corpCompany}
                </h3>
                <p className="text-xs sm:text-sm text-brand-warm-stone font-light leading-relaxed">
                  {content.corpAddressLabel} <br />
                  <span className="font-medium text-brand-charcoal">
                    {content.corpAddress}
                  </span>
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:justify-end gap-3">
                <a
                  href="https://share.google/WHLcKlmJf8zZo27gO"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-[#FAF7F1] hover:bg-white border border-brand-sandstone text-xs font-medium text-brand-charcoal transition-all group"
                >
                  <MapPin className="h-3.5 w-3.5 text-bronze" />
                  <span>{content.btnGbp}</span>
                  <ExternalLink className="h-3 w-3 opacity-60 group-hover:opacity-100" />
                </a>

                <a
                  href="https://glints.com/id/en/companies/pt-kreasi-usman-gosse/351bd7d6-fff5-4a77-a91b-f69918d3b2fe"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-brand-charcoal hover:bg-[#3D352E] text-white text-xs font-semibold transition-all shadow-xs"
                >
                  <Briefcase className="h-3.5 w-3.5 text-brand-gold-light" />
                  <span>{content.btnCareers}</span>
                  <ExternalLink className="h-3 w-3 opacity-80" />
                </a>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* 7. BOTTOM CTA */}
      <section className="pt-20">
        <div className="mx-auto max-w-5xl px-6 text-center space-y-6">
          <h2 className="font-serif text-3xl sm:text-5xl text-brand-charcoal font-normal leading-tight">
            {content.ctaTitle}
          </h2>
          <p className="text-sm sm:text-base text-brand-warm-stone font-light max-w-2xl mx-auto leading-relaxed">
            {content.ctaDesc}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Button size="lg" asChild className="bg-brand-charcoal hover:bg-[#3D352E] text-white shadow-xs">
              <Link href="/management-inquiry">
                {content.ctaBtnPrimary} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="border-brand-sandstone text-brand-charcoal hover:bg-white">
              <Link href="/contact">
                {content.ctaBtnSecondary}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  )
}
