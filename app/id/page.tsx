import HomePage from "@/app/(site)/page"
import { idPageMetadata } from "@/lib/i18n/site"

export const metadata = idPageMetadata({
  path: "/",
  title: "Sewa Villa & Jasa Kelola Airbnb Jakarta | Kinghouse",
  description:
    "Villa privat dan apartemen harian pilihan di Jabodetabek (Jagakarsa, Tangerang, Palmerah, Cikarang), plus jasa kelola Airbnb & villa untuk pemilik properti.",
  keywords: [
    "sewa villa jakarta selatan",
    "villa private pool jakarta",
    "jasa kelola airbnb",
    "apartemen harian tangerang",
    "sewa villa jagakarsa",
  ],
})

export default function IndonesianHomePage() {
  return <HomePage locale="id" />
}
