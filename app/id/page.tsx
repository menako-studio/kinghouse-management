import HomePage from "@/app/(site)/page"
import { idPageMetadata } from "@/lib/i18n/site"

export const metadata = idPageMetadata({
  path: "/",
  title: "Sewa Villa & Apartemen Harian di Jakarta | Kinghouse",
  description:
    "Sewa villa privat atau apartemen harian di Jabodetabek (Jagakarsa, Tangerang, Palmerah, Cikarang). Punya properti? Kinghouse mengelolanya di Airbnb.",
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
