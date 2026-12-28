import { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import { SearchConsoleNote } from "@/components/dashboard/search-console-note"
import { getBlogPosts } from "@/lib/blog/service"
import { isScheduled } from "@/lib/blog/schedule"
import { CURATED_VILLAS } from "@/lib/data"
import { summarizePayouts } from "@/lib/earnings/case-study"
import { getSearchConsole, WEEKS } from "@/lib/google/search-console"
import { CASE_STUDIES } from "@/lib/marketing-data"
import { articleTargets } from "@/lib/seo/article-targets"
import { formatPosition, villaPerformance } from "@/lib/seo/villa-performance"
import { formatCurrency } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Performa villa di Google — Kinghouse CMS",
  description: "Klik, tayangan, artikel dan pendapatan per villa.",
}

const shortName = (name: string) => name.split(/ • | With /)[0]
const num = (n: number) => n.toLocaleString("id-ID")
const date = (iso: string, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) =>
  new Date(iso).toLocaleDateString("id-ID", { ...options, timeZone: "UTC" })
const dayMonth = (iso: string) => date(iso, { day: "numeric", month: "short" })
const monthYear = (month: string) => date(`${month}-01`, { month: "long", year: "numeric" })

function WeeklyChart({ id, title, hint, unit, values, start }: {
  id: string
  title: string
  hint: string
  unit: string
  values: number[]
  start: string
}) {
  const max = Math.max(...values)
  const weekStart = (i: number) => dayMonth(new Date(Date.parse(start) + i * 7 * 86_400_000).toISOString())
  const cols = { gridTemplateColumns: `repeat(${WEEKS},minmax(0,1fr))` }
  return (
    <section className="kd-panel" aria-labelledby={id}>
      <header>
        <div>
          <h2 id={id}>{title}</h2>
          <p>{hint}</p>
        </div>
      </header>
      {max === 0 ? (
        <p className="kd-empty">Belum ada {unit} dalam {WEEKS} minggu terakhir.</p>
      ) : (
        <>
          <div
            className="kd-chart"
            style={cols}
            role="img"
            aria-label={`${title}: ${values.map((v, i) => `mulai ${weekStart(i)} ${num(v)}`).join(", ")}`}
          >
            {values.map((v, i) => (
              <div key={i} className="kd-col" style={{ "--c": i } as React.CSSProperties} title={`Minggu mulai ${weekStart(i)}: ${num(v)} ${unit}`}>
                {v === max && values.indexOf(max) === i && <b className="kd-num">{num(v)}</b>}
                {v > 0 && <i style={{ height: `${(v / max) * 100}%` }} />}
              </div>
            ))}
          </div>
          <div className="kd-axis" aria-hidden="true">
            <span>{weekStart(0)}</span>
            <span>{weekStart(Math.floor(WEEKS / 2))}</span>
            <span>{weekStart(WEEKS - 1)}</span>
          </div>
        </>
      )}
    </section>
  )
}

function Payouts({ slug }: { slug: string }) {
  const payouts = summarizePayouts(slug)
  // The website already shows these villas' payouts to owners; the others have not been cleared.
  const isPublic = CASE_STUDIES.some((c) => c.propertySlug === slug)
  return (
    <section className="kd-panel" aria-labelledby="h-pay">
      <header>
        <h2 id="h-pay">Pendapatan dari Airbnb</h2>
        {payouts && isPublic && <span className="kd-tag ok">Boleh dibagikan</span>}
      </header>
      {payouts && isPublic ? (
        <>
          <dl className="kd-pay">
            <div>
              <dt>Rata-rata per bulan</dt>
              <dd>{formatCurrency(payouts.averageIdr, "IDR")}</dd>
            </div>
            <div>
              <dt>Bulan terbaik, {monthYear(payouts.best.month)}</dt>
              <dd>{formatCurrency(payouts.best.idr, "IDR")}</dd>
            </div>
          </dl>
          <p className="kd-ch-f kd-sub">
            {monthYear(payouts.months[0])} sampai {monthYear(payouts.months[payouts.months.length - 1])}, setelah biaya
            Airbnb. Angka yang sama tampil di{" "}
            <a href="/owner-services#case-studies" target="_blank" rel="noopener noreferrer" className="kd-lnk">
              halaman jasa kelola<span className="sr-only"> (tab baru)</span>
            </a>
            .
          </p>
        </>
      ) : (
        <p className="kd-empty">
          {payouts ? (
            <>
              Pendapatan villa ini belum pernah dipublikasikan, jadi tidak ditampilkan di sini. Untuk keperluan internal,
              buka{" "}
              <Link href="/dashboard/pricing" className="kd-lnk">
                Harga dan promo
              </Link>
              .
            </>
          ) : (
            "Belum ada data pendapatan untuk villa ini."
          )}
        </p>
      )}
    </section>
  )
}

export default async function VillaPerformancePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const villa = CURATED_VILLAS.find((v) => v.slug === slug)
  if (!villa) notFound()

  const [google, posts] = await Promise.all([getSearchConsole(), getBlogPosts({ status: "all", visibility: "admin" })])
  const data = google.state === "ok" ? google.data : null
  const perf = villaPerformance(slug, data, posts)
  const scheduled = posts.filter((p) => {
    const target = articleTargets(p)
    return isScheduled(p) && target.audience === "guest" && target.villas.includes(slug)
  }).length

  return (
    <div className="kd-page">
      <div className="kd-stack">
        <Link href="/dashboard/seo" className="kd-back">
          <ArrowLeft className="kd-i" aria-hidden="true" />
          Status Google
        </Link>
        <div className="kd-ph">
          <div>
            <h1>{shortName(villa.name)}</h1>
            <p>
              Cara tamu menemukan villa ini di Google
              {data && `, ${dayMonth(data.start)} sampai ${date(data.end)}`}.
            </p>
          </div>
          <div className="kd-ph-a">
            <a href={`/villas/${slug}`} target="_blank" rel="noopener noreferrer" className="kd-btn kd-btn-line">
              Buka halaman villa
              <ArrowUpRight className="kd-i" aria-hidden="true" />
              <span className="sr-only"> (tab baru)</span>
            </a>
          </div>
        </div>
      </div>

      <SearchConsoleNote result={google} />

      {data && (
        <>
          <dl className="kd-panel kd-kpis">
            <div className="kd-kpi">
              <dt>Klik dari Google</dt>
              <dd className="kd-v">{num(perf.clicks)}</dd>
              <dd className="kd-m">{WEEKS} minggu sebelumnya {num(perf.previousClicks)}</dd>
            </div>
            <div className="kd-kpi">
              <dt>Tayangan</dt>
              <dd className="kd-v">{num(perf.impressions)}</dd>
              <dd className="kd-m">{WEEKS} minggu sebelumnya {num(perf.previousImpressions)}</dd>
            </div>
            <div className="kd-kpi">
              <dt>Posisi rata-rata</dt>
              <dd className="kd-v">{formatPosition(perf.position)}</dd>
              <dd className="kd-m">1 berarti paling atas</dd>
            </div>
            <div className="kd-kpi">
              <dt>Artikel tamu tayang</dt>
              <dd className="kd-v">{num(perf.liveArticles)}</dd>
              <dd className="kd-m">{scheduled > 0 ? `${num(scheduled)} lagi terjadwal` : "Tidak ada yang terjadwal"}</dd>
            </div>
          </dl>
          <div className="kd-grid2">
            <WeeklyChart
              id="h-clicks"
              title="Klik per minggu"
              hint="Orang yang membuka website dari hasil pencarian."
              unit="klik"
              values={perf.weeks.map((w) => w.clicks)}
              start={data.start}
            />
            <WeeklyChart
              id="h-views"
              title="Tayangan per minggu"
              hint="Berapa kali villa ini muncul di hasil pencarian."
              unit="tayangan"
              values={perf.weeks.map((w) => w.impressions)}
              start={data.start}
            />
          </div>
        </>
      )}

      <section className="kd-panel" aria-labelledby="h-pages">
        <header>
          <div>
            <h2 id="h-pages">Halaman dan artikel yang tayang</h2>
            <p>Halaman villa, halaman acara, dan artikel untuk tamu. Artikel untuk calon pemilik tidak dihitung di sini.</p>
          </div>
        </header>
        <div className="kd-tw" role="region" aria-label="Tabel halaman" tabIndex={0}>
          <table className="kd-tbl kd-perf">
            <thead>
              <tr>
                <th scope="col">Halaman</th>
                <th scope="col">Jenis</th>
                {data && (
                  <>
                    <th scope="col" className="r">Klik</th>
                    <th scope="col" className="r">Tayangan</th>
                    <th scope="col" className="r">Posisi</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {perf.pages.map((p) => (
                <tr key={p.path}>
                  <td>
                    <a href={p.path} target="_blank" rel="noopener noreferrer" className="kd-lnk">
                      {p.title}
                      <span className="sr-only"> (tab baru)</span>
                    </a>
                  </td>
                  <td data-l="Jenis">{p.kind}</td>
                  {data && (
                    <>
                      <td data-l="Klik" className="r kd-num">{num(p.clicks)}</td>
                      <td data-l="Tayangan" className="r kd-num">{num(p.impressions)}</td>
                      <td data-l="Posisi" className="r kd-num">{formatPosition(p.position)}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className={data ? "kd-two" : undefined}>
        {data && (
          <section className="kd-panel" aria-labelledby="h-terms">
            <header>
              <div>
                <h2 id="h-terms">Kata yang dicari tamu</h2>
                <p>Google menyembunyikan kata yang jarang dicari, jadi jumlahnya bisa lebih kecil dari total klik.</p>
              </div>
            </header>
            {perf.queries.length === 0 ? (
              <p className="kd-empty">Belum ada kata pencarian yang dilaporkan Google.</p>
            ) : (
              <div className="kd-tw" role="region" aria-label="Tabel kata pencarian" tabIndex={0}>
                <table className="kd-tbl kd-perf">
                  <thead>
                    <tr>
                      <th scope="col">Kata pencarian</th>
                      <th scope="col" className="r">Klik</th>
                      <th scope="col" className="r">Tayangan</th>
                      <th scope="col" className="r">Posisi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {perf.queries.slice(0, 10).map((q) => (
                      <tr key={q.query}>
                        <td>{q.query}</td>
                        <td data-l="Klik" className="r kd-num">{num(q.clicks)}</td>
                        <td data-l="Tayangan" className="r kd-num">{num(q.impressions)}</td>
                        <td data-l="Posisi" className="r kd-num">{formatPosition(q.position)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
        <Payouts slug={slug} />
      </div>
    </div>
  )
}
