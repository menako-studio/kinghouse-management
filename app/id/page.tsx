import HomePage from "@/app/(site)/page"
import { idPageMetadata } from "@/lib/i18n/site"

export const metadata = idPageMetadata({
  path: "/",
  title: "Jasa Kelola Airbnb & Sewa Villa Jakarta, Bandung | Kinghouse",
  description:
    "Kinghouse mengelola dan membersihkan villa atau apartemen Anda di Airbnb, di Jakarta dan Bandung. Mencari tempat menginap? Pesan villa langsung di sini.",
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
