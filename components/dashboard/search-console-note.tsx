import { AlertCircle, Info } from "lucide-react"
import type { SearchConsoleResult } from "@/lib/google/search-console"

/** What to do while Google's numbers are missing. Shows nothing once they are in. */
export function SearchConsoleNote({ result }: { result: SearchConsoleResult }) {
  if (result.state === "ok") return null
  if (result.state === "error")
    return (
      <p className="kd-note warn" role="status">
        <AlertCircle className="kd-i" aria-hidden="true" />
        <span>Angka Google belum bisa ditampilkan. {result.message}</span>
      </p>
    )
  return (
    <div className="kd-note">
      <Info className="kd-i" aria-hidden="true" />
      <div>
        <strong>Hubungkan Search Console untuk melihat klik dan tayangan.</strong> Cukup sekali:
        <ol className="kd-setup">
          <li>Di Google Cloud, aktifkan Google Search Console API, buat service account, lalu unduh kuncinya (JSON).</li>
          <li>
            Pemilik properti membuka Search Console, bagian Settings lalu Users and permissions, dan menambahkan email
            service account itu dengan izin Restricted.
          </li>
          <li>Di Vercel, simpan isi file JSON sebagai GOOGLE_SERVICE_ACCOUNT_JSON (Sensitive), lalu deploy ulang.</li>
        </ol>
      </div>
    </div>
  )
}
