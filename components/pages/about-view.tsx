import Image from "next/image"
import Link from "@/components/ui/localized-link"
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  Clock,
  Home,
  Key,
  LayoutGrid,
  MessageCircle,
  PanelTop,
  Package,
  Ruler,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react"
import { Reveal } from "@/components/home/reveal"
import { IndustryTags } from "@/components/content/industry-tags"
import { CURATED_VILLAS } from "@/lib/data"
import { SITE_RATING } from "@/lib/constants"
import type { SiteLocale } from "@/lib/i18n/site"
import "@/components/villas/villa-catalog.css"
import "@/components/content/content.css"

const GBP_URL = "https://share.google/WHLcKlmJf8zZo27gO"
const GLINTS_URL = "https://glints.com/id/en/companies/pt-kreasi-usman-gosse/351bd7d6-fff5-4a77-a91b-f69918d3b2fe"
const MAPS_URL = "https://maps.google.com/?q=18+Office+Park+Building+Jl.+TB+Simatupang+Kav.+18+Jakarta+Selatan+12520"
const CLEANING_URL = "https://www.kinghousecleaning.id/"

const PILLAR_ICONS: LucideIcon[] = [Search, MessageCircle, Sparkles, ShieldCheck]
const SERVICE_ICONS: LucideIcon[] = [Building2, Home, Key, Package, Users, Ruler, CalendarDays, Clock, LayoutGrid, PanelTop, ShieldCheck]

/** Every line of the page, in both languages. Services and pillars are index-matched to the icon lists above. */
const COPY = {
  en: {
    home: "Home",
    crumb: "About",
    title: "From a cleaning crew to full property care.",
    lead: "Run by PT Kreasi Usman Gosse. We began in 2020 as a cleaning business for women heads of household, and now manage and host villas, houses and apartments in Jakarta and Bandung.",
    heroAlt: "The covered patio and terrace at Versatile House, Jagakarsa",
    whoTitle: "One team for the owner and the guest.",
    whoText: "Owners hand us a villa, house or apartment and we run it end to end. Guests book the same properties directly or on Airbnb, so both land with the same people.",
    fees: "See services and fees",
    properties: "View our properties",
    glanceTitle: "Kinghouse at a glance",
    glance: (props: number, rating: string): [string, string][] => [
      ["Started", "2020, as Kinghouse Cleaning"],
      ["Company", "PT Kreasi Usman Gosse"],
      ["Properties", `${props} villas, houses and apartments we manage or host`],
      ["Areas", "Jagakarsa, Tangerang, Palmerah, Cikarang and Ciwidey"],
      ["On Airbnb", `Superhost, rated ${rating} by guests`],
    ],
    pillarsTitle: "Four jobs we do for every property.",
    pillars: [
      ["Listing and pricing", "Titles, photos and rates tuned to rank in Airbnb search and follow demand."],
      ["Guest messages", "Every enquiry and every guest in the house gets a reply at any hour."],
      ["Cleaning and linen", "Hotel-standard linen and a supervisor check at every turnover."],
      ["Care for the asset", "Photo inspection at check-out, held deposits and on-call repairs."],
    ],
    storyAlt: "The dining hall at Versatile House",
    storyTitle: "Cleaning is more than hygiene. It is a chance to start over.",
    storyText: "A social enterprise founded in 2020 that employs single mothers and women who head their households. It still sets the cleaning standard for every property.",
    impact: [
      ["Skills training", " from the first week"],
      ["Fair, steady pay", ""],
      ["4.9 cleanliness rating", " from Airbnb guests"],
    ],
    cleaningSite: "Visit the Kinghouse Cleaning website",
    coverTitle: "What Kinghouse Cleaning covers.",
    services: ["Commercial", "Residential", "Airbnb turnover", "Move-out", "Common areas", "Post-renovation", "Events", "Daily cleaner", "Floor and carpet", "Windows", "Disinfection"],
    placesTitle: "Places we clean",
    places: [
      "Short-stay rentals (Airbnb)",
      "Boutique hotels and resorts",
      "Real estate and developers",
      "Retail and showrooms",
      "Restaurants and cafés",
      "Office buildings",
      "Offices and production studios",
      "Recording and editing studios",
      "Warehouses",
      "Distribution centres",
      "Medical facilities and clinics",
      "Places of worship",
      "Government buildings",
    ],
    more: "+{n} more",
    less: "Show fewer",
    visitTitle: "Visit or write to the office.",
    visitLead: "Open on weekdays. Please message first if you plan to come by.",
    contactUs: "Contact us",
    address: "Address",
    addressLines: ["18 Office Park Building, 21st Floor, Unit C", "Jl. TB Simatupang Kav. 18, Jakarta Selatan 12520"],
    maps: "Open in Google Maps",
    hours: "Hours",
    hoursText: "Monday to Friday, 08:00 to 18:00 WIB",
    moreAbout: "More about us",
    gbp: "Google Business Profile",
    careers: "Careers on Glints",
    ctaTitle: "Own a villa or apartment in Greater Jakarta?",
    ctaText: "Get a free review of what your property could earn on Airbnb, and a clear offer for how we would run it.",
    ctaButton: "Get a free proposal",
  },
  id: {
    home: "Beranda",
    crumb: "Tentang",
    title: "Dari tim kebersihan menjadi perawatan properti menyeluruh.",
    lead: "Dikelola PT Kreasi Usman Gosse. Kami memulai pada 2020 sebagai usaha kebersihan bagi perempuan kepala keluarga, dan kini mengelola serta menjadi tuan rumah villa, rumah, dan apartemen di Jakarta dan Bandung.",
    heroAlt: "Teras dan patio beratap di Versatile House, Jagakarsa",
    whoTitle: "Satu tim untuk pemilik dan tamu.",
    whoText: "Pemilik menyerahkan villa, rumah, atau apartemen, dan kami mengelolanya dari awal sampai akhir. Tamu memesan properti yang sama langsung atau lewat Airbnb, sehingga keduanya dilayani orang yang sama.",
    fees: "Lihat layanan dan biaya",
    properties: "Lihat properti kami",
    glanceTitle: "Kinghouse sekilas",
    glance: (props: number, rating: string): [string, string][] => [
      ["Mulai", "2020, sebagai Kinghouse Cleaning"],
      ["Perusahaan", "PT Kreasi Usman Gosse"],
      ["Properti", `${props} villa, rumah, dan apartemen yang kami kelola atau kami huni sebagai tuan rumah`],
      ["Area", "Jagakarsa, Tangerang, Palmerah, Cikarang, dan Ciwidey"],
      ["Di Airbnb", `Superhost, dinilai ${rating} oleh tamu`],
    ],
    pillarsTitle: "Empat pekerjaan yang kami lakukan untuk setiap properti.",
    pillars: [
      ["Listing dan harga", "Judul, foto, dan tarif yang disetel agar muncul di pencarian Airbnb dan mengikuti permintaan."],
      ["Pesan tamu", "Setiap pertanyaan dan setiap tamu di rumah dibalas kapan saja."],
      ["Kebersihan dan linen", "Linen standar hotel dan pemeriksaan supervisor di setiap pergantian tamu."],
      ["Perawatan aset", "Inspeksi foto saat check-out, deposit yang ditahan, dan perbaikan siaga."],
    ],
    storyAlt: "Ruang makan di Versatile House",
    storyTitle: "Membersihkan lebih dari soal higienitas. Ini kesempatan untuk memulai kembali.",
    storyText: "Wirausaha sosial yang berdiri pada 2020 dan mempekerjakan ibu tunggal serta perempuan kepala keluarga. Hingga kini mereka menetapkan standar kebersihan di setiap properti.",
    impact: [
      ["Pelatihan keterampilan", " sejak minggu pertama"],
      ["Upah adil dan tetap", ""],
      ["Rating kebersihan 4,9", " dari tamu Airbnb"],
    ],
    cleaningSite: "Kunjungi situs Kinghouse Cleaning",
    coverTitle: "Yang dikerjakan Kinghouse Cleaning.",
    services: ["Komersial", "Hunian", "Turnover Airbnb", "Pindahan", "Area bersama", "Pasca-renovasi", "Acara", "Petugas harian", "Lantai dan karpet", "Kaca", "Disinfeksi"],
    placesTitle: "Tempat yang kami bersihkan",
    places: [
      "Properti sewa harian (Airbnb)",
      "Hotel dan resor butik",
      "Real estate dan developer",
      "Ritel dan showroom",
      "Restoran dan kafe",
      "Gedung perkantoran",
      "Kantor dan studio produksi",
      "Studio rekaman dan editing",
      "Gudang",
      "Pusat distribusi",
      "Fasilitas medis dan klinik",
      "Rumah ibadah",
      "Gedung pemerintahan",
    ],
    more: "+{n} lagi",
    less: "Tampilkan lebih sedikit",
    visitTitle: "Kunjungi atau tulis ke kantor.",
    visitLead: "Buka pada hari kerja. Mohon kirim pesan dulu jika ingin datang.",
    contactUs: "Hubungi kami",
    address: "Alamat",
    addressLines: ["18 Office Park Building, Lantai 21, Unit C", "Jl. TB Simatupang Kav. 18, Jakarta Selatan 12520"],
    maps: "Buka di Google Maps",
    hours: "Jam kerja",
    hoursText: "Senin sampai Jumat, 08.00 sampai 18.00 WIB",
    moreAbout: "Tentang kami lainnya",
    gbp: "Google Business Profile",
    careers: "Karier di Glints",
    ctaTitle: "Punya villa atau apartemen di Jabodetabek?",
    ctaText: "Dapatkan ulasan gratis tentang potensi pendapatan properti Anda di Airbnb, dan penawaran yang jelas tentang cara kami mengelolanya.",
    ctaButton: "Minta proposal gratis",
  },
} as const

/** Server-rendered About page; `locale` comes from the route (/about or /id/about). */
export function AboutView({ locale }: { locale: SiteLocale }) {
  const c = COPY[locale === "id" ? "id" : "en"]
  const rating = SITE_RATING.value.toFixed(1).replace(".", locale === "id" ? "," : ".")

  return (
    <main className="vl ct">
      <section className="ct-top">
        <div className="vl-wrap">
          <p className="vl-crumb">
            <Link href="/">{c.home}</Link> / {c.crumb}
          </p>
          <div className="ct-top-g">
            <h1>{c.title}</h1>
            <p className="ct-lead">{c.lead}</p>
          </div>
          <figure className="ct-fig">
            <Image
              src="/properties/versatile-house/new/VersatileHouse_04_Patio_Terrace.jpg"
              alt={c.heroAlt}
              fill
              priority
              sizes="(max-width: 1240px) 100vw, 1144px"
            />
          </figure>
        </div>
      </section>

      <section className="ct-sec">
        <div className="vl-wrap ct-who">
          <Reveal>
            <h2>{c.whoTitle}</h2>
            <p>{c.whoText}</p>
            <div className="ct-actions">
              <Link href="/owner-services" className="vl-btn vl-btn-dark">
                {c.fees}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link href="/villas" className="vl-link">
                {c.properties}
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <aside className="ct-glance" aria-label={c.glanceTitle}>
              <h3>{c.glanceTitle}</h3>
              <dl>
                {c.glance(CURATED_VILLAS.length, rating).map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </Reveal>
        </div>
      </section>

      <section className="ct-sec ct-warm">
        <div className="vl-wrap">
          <Reveal>
            <h2 className="ct-h">{c.pillarsTitle}</h2>
          </Reveal>
          <div className="ct-rows">
            {c.pillars.map(([title, text], i) => {
              const Icon = PILLAR_ICONS[i]
              return (
                <Reveal key={title} className="ct-row">
                  <h3>
                    <span className="ct-ic">
                      <Icon aria-hidden="true" />
                    </span>
                    {title}
                  </h3>
                  <p>{text}</p>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <section className="ct-sec">
        <div className="vl-wrap ct-origin">
          <Reveal>
            <figure>
              <Image
                src="/properties/versatile-house/new/VersatileHouse_06_Dining_Chandelier.jpg"
                alt={c.storyAlt}
                fill
                sizes="(max-width: 1000px) 100vw, 480px"
              />
            </figure>
          </Reveal>
          <Reveal delay={0.1}>
            <h2>{c.storyTitle}</h2>
            <p>{c.storyText}</p>
            <ul className="ct-impact">
              {c.impact.map(([bold, rest]) => (
                <li key={bold}>
                  <Check aria-hidden="true" />
                  <span>
                    <b>{bold}</b>
                    {rest}
                  </span>
                </li>
              ))}
            </ul>
            <div className="ct-actions">
              <a href={CLEANING_URL} target="_blank" rel="noopener noreferrer" className="vl-link">
                {c.cleaningSite}
                <ArrowRight aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="ct-sec ct-warm">
        <div className="vl-wrap">
          <Reveal>
            <h2 className="ct-h">{c.coverTitle}</h2>
          </Reveal>
          <Reveal>
            <ul className="ct-svc">
              {c.services.map((name, i) => {
                const Icon = SERVICE_ICONS[i]
                return (
                  <li key={name}>
                    <span className="ct-ic">
                      <Icon aria-hidden="true" />
                    </span>
                    {name}
                  </li>
                )
              })}
            </ul>
          </Reveal>
          <h3 className="ct-sub">{c.placesTitle}</h3>
          <IndustryTags items={[...c.places]} more={c.more} less={c.less} />
        </div>
      </section>

      <section className="ct-sec">
        <div className="vl-wrap ct-visit">
          <Reveal>
            <h2>{c.visitTitle}</h2>
            <p className="ct-lead">{c.visitLead}</p>
            <div className="ct-actions">
              <Link href="/contact" className="vl-btn vl-btn-dark">
                {c.contactUs}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="ct-visit-b">
              <div>
                <h3>{c.address}</h3>
                <p>
                  {c.addressLines[0]}
                  <br />
                  {c.addressLines[1]}
                </p>
                <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="vl-link">
                  {c.maps}
                  <ArrowRight aria-hidden="true" />
                </a>
              </div>
              <div>
                <h3>{c.hours}</h3>
                <p>{c.hoursText}</p>
              </div>
              <div>
                <h3>{c.moreAbout}</h3>
                <div className="ct-visit-links">
                  <a href={GBP_URL} target="_blank" rel="noopener noreferrer" className="vl-link">
                    {c.gbp}
                    <ArrowRight aria-hidden="true" />
                  </a>
                  <a href={GLINTS_URL} target="_blank" rel="noopener noreferrer" className="vl-link">
                    {c.careers}
                    <ArrowRight aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="ct-cta">
        <div className="vl-wrap">
          <div>
            <h2>{c.ctaTitle}</h2>
            <p>{c.ctaText}</p>
          </div>
          <Link href="/management-inquiry" className="vl-btn">
            {c.ctaButton}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  )
}
