import { Metadata } from "next"
import Link from "next/link"
import { AlertCircle, ArrowUpRight, ChevronDown } from "lucide-react"
import { SeoEditor } from "@/components/dashboard/seo-editor"
import { getBlogPosts } from "@/lib/blog/service"
import { formatPublishWib, isLive, isScheduled } from "@/lib/blog/schedule"
import { articleChecks, articleTargets, groupArticles, type ArticleGroup } from "@/lib/seo/article-targets"
import { getVillaSeoOverrides } from "@/lib/seo/villa-seo"
import type { BlogPost } from "@/lib/types"

export const metadata: Metadata = {
  title: "Status Google — Kinghouse CMS",
  description: "Periksa judul dan deskripsi villa yang tampil di hasil pencarian Google.",
}

const shortName = (name: string) => name.split(/ • | With /)[0]

const groupTitle = (g: ArticleGroup) =>
  g.villa ? shortName(g.villa.name) : g.audience === "owner" ? "Calon pemilik, semua area" : "Tamu, belum ada villa tujuan"

function ArticleStatus({ post }: { post: BlogPost }) {
  const date = formatPublishWib(post.publishedAt).split(",")[0]
  if (isLive(post)) return <span className="kd-tag ok">Tayang {date}</span>
  if (isScheduled(post)) return <span className="kd-tag">Terjadwal {date}</span>
  return <span className="kd-tag warn">Draf</span>
}

function ArticleGroupPanel({ group, all, open }: { group: ArticleGroup; all: BlogPost[]; open: boolean }) {
  // Guest articles bring visitors to the villa, so they come first.
  const rows = group.articles
    .map((post) => ({ post, audience: articleTargets(post).audience, checks: articleChecks(post, all) }))
    .sort((a, b) => a.audience.localeCompare(b.audience))
  const guest = rows.filter((r) => r.audience === "guest")
  const liveCount = rows.filter((r) => isLive(r.post)).length
  const toFix = rows.filter((r) => r.checks.some((c) => !c.passed)).length
  return (
    <details className="kd-panel kd-ag-g" open={open}>
      <summary>
        <span>
          <h3>{groupTitle(group)}</h3>
          <span className="kd-sub">
            {rows.length === 0
              ? "Belum ada artikel"
              : `${rows.length} artikel · ${liveCount} tayang · ${toFix} bisa dioptimalkan`}
          </span>
        </span>
        <ChevronDown className="kd-i" aria-hidden="true" />
      </summary>
      {group.villa && !guest.some((r) => isLive(r.post)) && (
        <p className="kd-note warn">
          <AlertCircle className="kd-i" aria-hidden="true" />
          <span>
            Belum ada artikel untuk tamu yang tayang. Tulis satu tentang menginap di {group.villa.area}, lalu tautkan ke
            halaman villa ini.
          </span>
        </p>
      )}
      {rows.length > 0 && (
        <div className="kd-tw" role="region" aria-label={`Artikel ${groupTitle(group)}`} tabIndex={0}>
          <table className="kd-tbl">
            <thead>
              <tr>
                <th scope="col">Artikel</th>
                <th scope="col">Untuk</th>
                <th scope="col">Status</th>
                <th scope="col">Cek lolos</th>
                <th scope="col">Yang bisa dioptimalkan</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ post, audience, checks }) => {
                const failed = checks.filter((c) => !c.passed)
                return (
                  <tr key={post.slug}>
                    <td>
                      <strong>{post.title}</strong>
                      <em>Kata kunci: {post.seoKeywords[0] ?? "belum diisi"}</em>
                    </td>
                    <td data-l="Untuk">{audience === "guest" ? "Tamu" : "Pemilik"}</td>
                    <td data-l="Status">
                      <ArticleStatus post={post} />
                    </td>
                    <td data-l="Cek lolos" className="kd-num">
                      {checks.length - failed.length} dari {checks.length}
                    </td>
                    <td data-l="Optimasi">
                      {failed.length === 0 ? (
                        "Semua cek lolos"
                      ) : (
                        <ul>
                          {failed.map((c) => (
                            <li key={c.id}>{c.fix}</li>
                          ))}
                        </ul>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </details>
  )
}

export default async function SeoManagerPage() {
  const [saved, allPosts] = await Promise.all([
    getVillaSeoOverrides(),
    getBlogPosts({ status: "all", visibility: "admin" }),
  ])
  const posts = allPosts.filter((p) => p.status !== "Archived")
  return (
    <div className="kd-page">
      <div className="kd-ph">
        <div>
          <h1>Status Google</h1>
          <p>Atur judul dan deskripsi yang muncul di hasil pencarian Google untuk tiap villa, lalu simpan.</p>
        </div>
        <div className="kd-ph-a">
          <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="kd-btn kd-btn-line">
            Peta situs
            <ArrowUpRight className="kd-i" aria-hidden="true" />
            <span className="sr-only"> (tab baru)</span>
          </a>
          <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="kd-btn kd-btn-line kd-hide-m">
            robots.txt
            <ArrowUpRight className="kd-i" aria-hidden="true" />
            <span className="sr-only"> (tab baru)</span>
          </a>
        </div>
      </div>

      <SeoEditor saved={saved} />

      <section className="kd-stack" aria-labelledby="h-kw">
        <div className="kd-ph">
          <div>
            <h2 id="h-kw">Artikel per properti</h2>
            <p>
              Dikelompokkan otomatis dari tautan dan kata kunci artikel. Cek ini menilai isi artikel, bukan posisi atau
              jumlah klik di Google.
            </p>
          </div>
          <Link href="/dashboard/blog" className="kd-lnk">
            Ubah di Artikel blog
          </Link>
        </div>
        {groupArticles(posts).map((g, i) => (
          <ArticleGroupPanel key={g.id} group={g} all={posts} open={i === 0} />
        ))}
      </section>
    </div>
  )
}
