import HomePage from "@/app/(site)/page"
import { idPageMetadata } from "@/lib/i18n/site"

export const metadata = idPageMetadata({
  path: "/",
  title: "Jasa Kelola Airbnb & Sewa Villa Privat di Jakarta & Bandung | Kinghouse",
  description:
    "Kinghouse memasarkan, mengelola, dan membersihkan villa atau apartemen Anda di Airbnb, di Jakarta dan Bandung. Mencari tempat menginap? Pesan villa private pool langsung di Jagakarsa, Tangerang, Cikarang, dan Ciwidey.",
  keywords: [
    "sewa villa jakarta selatan",
    "villa private pool jakarta",
    "jasa kelola airbnb",
    "apartemen harian tangerang",
    "sewa villa jagakarsa",
    "sewa villa ciwidey",
  ],
})

export default function IndonesianHomePage() {
  return <HomePage locale="id" />
}
