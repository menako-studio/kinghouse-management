"use client"

import { useId, useState } from "react"
import Image from "next/image"
import { CheckCircle2, AlertCircle, Info } from "lucide-react"
import { CURATED_VILLAS } from "@/lib/data"
import { Villa } from "@/lib/types"
import type { VillaSeoOverride } from "@/lib/seo/villa-seo"
import { useNotifications } from "@/components/dashboard/notification-context"

const shortName = (name: string) => name.split(/ • | With /)[0]
const villaPath = (v: Villa) => `/locations/${v.areaSlug}/villas/${v.slug}`

function initial(v: Villa, s?: VillaSeoOverride) {
  return {
    focusKeyword: s?.focusKeyword ?? v.seoMeta?.focusKeyword ?? "",
    metaTitle: s?.metaTitle ?? v.seoMeta?.metaTitle ?? `${v.name} — ${v.area} | Kinghouse`,
    metaDescription: s?.metaDescription ?? v.seoMeta?.metaDescription ?? "",
    canonicalUrl: s?.canonicalUrl ?? `https://www.kinghousemanagement.com${villaPath(v)}`,
  }
}

type Fields = ReturnType<typeof initial>

// Ranges here are the ones the counters show; keep them in one place.
const TITLE = [40, 65] as const
const DESC = [120, 165] as const

function runChecks(f: Fields) {
  const kw = f.focusKeyword.toLowerCase().trim()
  const inRange = (n: number, [a, b]: readonly [number, number]) => n >= a && n <= b
  return [
    { label: "Panjang judul pas", passed: inRange(f.metaTitle.length, TITLE) },
    { label: "Panjang deskripsi pas", passed: inRange(f.metaDescription.length, DESC) },
    { label: "Kata kunci ada di judul", passed: kw.length > 0 && f.metaTitle.toLowerCase().includes(kw) },
    { label: "Kata kunci ada di deskripsi", passed: kw.length > 0 && f.metaDescription.toLowerCase().includes(kw) },
    // Every villa page renders <SchemaMarkup> (VacationRental JSON-LD) from villa-detail-view.tsx.
    { label: "Data villa terbaca Google", note: "Schema VacationRental", passed: true },
    { label: "Alamat utama memakai https", passed: f.canonicalUrl.startsWith("https://") },
  ]
}

export function SeoEditor({ saved: initialSaved }: { saved: Record<string, VillaSeoOverride> }) {
  const uid = useId()
  const { showToast } = useNotifications()
  const [saved, setSaved] = useState(initialSaved)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [villa, setVilla] = useState<Villa>(CURATED_VILLAS[0])
  const [fields, setFields] = useState<Fields>(() => initial(CURATED_VILLAS[0], initialSaved[CURATED_VILLAS[0].slug]))
  const set = (k: keyof Fields) => (e: { target: { value: string } }) => setFields((f) => ({ ...f, [k]: e.target.value }))

  const checks = runChecks(fields)
  const tLen = fields.metaTitle.length
  const dLen = fields.metaDescription.length
  const okT = tLen >= TITLE[0] && tLen <= TITLE[1]
  const okD = dLen >= DESC[0] && dLen <= DESC[1]

  const save = async () => {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch("/api/erp/villa-seo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: villa.slug, ...fields }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan. Coba lagi.")
      setSaved((s) => ({ ...s, [villa.slug]: { slug: villa.slug, ...fields } }))
      showToast("Tersimpan", `${shortName(villa.name)} akan tampil dengan judul baru di Google.`, "success")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan. Coba lagi.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="kd-seo">
      <section className="kd-panel" aria-label="Pilih villa">
        <div className="kd-vl" role="group" aria-label="Villa">
          {CURATED_VILLAS.map((v) => {
            const passed = runChecks(v.id === villa.id ? fields : initial(v, saved[v.slug])).filter((c) => c.passed).length
            return (
              <button
                key={v.id}
                type="button"
                aria-pressed={v.id === villa.id}
                onClick={() => {
                  setVilla(v)
                  setFields(initial(v, saved[v.slug]))
                  setError(null)
                }}
              >
                <Image src={v.heroImage} alt="" width={44} height={44} sizes="44px" />
                <span style={{ minWidth: 0 }}>
                  <b>{shortName(v.name)}</b>
                  <em className={passed === 6 ? "ok" : "warn"}>{passed} dari 6 cek lolos</em>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="kd-panel" aria-labelledby={`${uid}-h`}>
        <header>
          <div>
            <h2 id={`${uid}-h`}>{shortName(villa.name)}</h2>
            <p>{villaPath(villa)}</p>
          </div>
        </header>
        <div className="kd-pb" style={{ paddingBottom: 0 }}>
          <p className="kd-note">
            <Info className="kd-i" aria-hidden="true" />
            <span>
              Ubah teks, cek pratinjau, lalu tekan Simpan. Halaman villa di website ikut diperbarui. Google butuh
              beberapa hari sampai berminggu-minggu untuk menampilkan teks baru.
            </span>
          </p>
        </div>
        <div className="kd-seo-ed">
          <div className="kd-pb kd-stack">
            <div className="kd-fld">
              <label htmlFor={`${uid}-kw`}>Kata kunci utama</label>
              <input id={`${uid}-kw`} className="kd-inp" value={fields.focusKeyword} onChange={set("focusKeyword")} />
            </div>
            <div className="kd-fld">
              <div className="kd-fld-h">
                <label htmlFor={`${uid}-title`}>Judul di Google</label>
                <span className={`kd-hint ${okT ? "ok" : "warn"}`}>
                  {tLen} dari {TITLE[0]}–{TITLE[1]} karakter
                </span>
              </div>
              <input id={`${uid}-title`} className="kd-inp" value={fields.metaTitle} onChange={set("metaTitle")} />
            </div>
            <div className="kd-fld">
              <div className="kd-fld-h">
                <label htmlFor={`${uid}-desc`}>Deskripsi di Google</label>
                <span className={`kd-hint ${okD ? "ok" : "warn"}`}>
                  {dLen} dari {DESC[0]}–{DESC[1]} karakter
                </span>
              </div>
              <textarea
                id={`${uid}-desc`}
                className="kd-inp"
                rows={4}
                value={fields.metaDescription}
                onChange={set("metaDescription")}
              />
            </div>
            <div className="kd-fld">
              <label htmlFor={`${uid}-can`}>Alamat utama (canonical)</label>
              <input id={`${uid}-can`} className="kd-inp" value={fields.canonicalUrl} onChange={set("canonicalUrl")} />
            </div>
          </div>

          <div className="kd-pb kd-stack">
            <div>
              <p className="kd-sub" style={{ marginBottom: 8 }}>
                Tampilan di Google
              </p>
              <div className="kd-serp">
                <p className="u">kinghousemanagement.com › locations › {villa.areaSlug}</p>
                <p className="h">{fields.metaTitle || "Judul belum diisi"}</p>
                <p className="d">{fields.metaDescription || "Deskripsi belum diisi."}</p>
              </div>
            </div>
            <ul className="kd-ck">
              {checks.map((c) => (
                <li key={c.label} className={c.passed ? "y" : "n"}>
                  {c.passed ? <CheckCircle2 aria-hidden="true" /> : <AlertCircle aria-hidden="true" />}
                  <span>
                    {c.label}
                    <span className="sr-only">{c.passed ? ": lolos" : ": belum"}</span>
                    {c.note && <em>{c.note}</em>}
                  </span>
                </li>
              ))}
            </ul>
            {error && <p className="kd-note warn" role="alert">{error}</p>}
            <button type="button" className="kd-btn kd-btn-dark" onClick={save} disabled={busy}>
              {busy ? "Menyimpan…" : "Simpan"}
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
