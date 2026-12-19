"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AlertCircle, RefreshCw } from "lucide-react"

export default function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  const [busy, setBusy] = useState(false)
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="kd-page">
      <section className="kd-panel kd-err" role="alert">
        <span className="kd-tag warn">
          <AlertCircle className="kd-i" aria-hidden="true" style={{ width: 16, height: 16 }} />
          Gagal dimuat
        </span>
        <h1>Halaman ini gagal dimuat.</h1>
        <p>Bisa karena koneksi terputus atau server sedang sibuk. Data Anda tidak berubah.</p>
        <div className="kd-ph-a">
          <button
            type="button"
            className="kd-btn kd-btn-dark"
            onClick={() => {
              // retry() gives no completion signal; spin briefly, then allow another try.
              setBusy(true)
              setTimeout(() => setBusy(false), 1500)
              retry()
            }}
          >
            <RefreshCw className={`kd-i${busy ? " kd-spin" : ""}`} aria-hidden="true" />
            Coba lagi
          </button>
          <Link href="/dashboard" className="kd-btn kd-btn-line">
            Kembali ke Ringkasan
          </Link>
        </div>
        {digest && (
          <p className="kd-sub">
            Kode kesalahan: <b>{digest}</b>. Sebutkan kode ini ke developer bila masalah berulang.
          </p>
        )}
      </section>
    </div>
  )
}
