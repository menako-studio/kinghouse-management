import { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { SeoEditor } from "@/components/dashboard/seo-editor"
import { BLOG_POSTS } from "@/lib/data"
import { getVillaSeoOverrides } from "@/lib/seo/villa-seo"

export const metadata: Metadata = {
  title: "Status Google — Kinghouse CMS",
  description: "Periksa judul dan deskripsi villa yang tampil di hasil pencarian Google.",
}

// Dashboard labels for the blog category slugs (the public journal uses English labels).
const CATEGORY_ID: Record<string, string> = {
  "owner-tips": "Tips pemilik",
  "airbnb-seo": "SEO Airbnb",
  "revenue-management": "Strategi pendapatan",
  "jabodetabek-guide": "Panduan Jabodetabek",
  "guest-experience": "Pengalaman tamu",
}

export default async function SeoManagerPage() {
  const saved = await getVillaSeoOverrides()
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

      <section className="kd-panel" aria-labelledby="h-kw">
        <header>
          <div>
            <h2 id="h-kw">Kata kunci artikel</h2>
            <p>Diambil dari tiap artikel. Ubah lewat Artikel blog.</p>
          </div>
          <Link href="/dashboard/blog" className="kd-lnk">
            Buka Artikel blog
          </Link>
        </header>
        <div className="kd-tw" role="region" aria-label="Tabel SEO artikel" tabIndex={0}>
          <table className="kd-tbl">
            <thead>
              <tr>
                <th scope="col">Artikel</th>
                <th scope="col">Kategori</th>
                <th scope="col">Kata kunci utama</th>
              </tr>
            </thead>
            <tbody>
              {BLOG_POSTS.map((post) => (
                <tr key={post.id}>
                  <td>
                    <div className="kd-pn">
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ maxWidth: 520 }}>{post.title}</strong>
                        <em>/blog/{post.slug}</em>
                      </div>
                    </div>
                  </td>
                  <td data-l="Kategori">{CATEGORY_ID[post.category] ?? post.category}</td>
                  <td data-l="Kata kunci">
                    <span style={{ display: "inline-flex", flexWrap: "wrap", gap: 6 }}>
                      {post.seoKeywords.slice(0, 2).map((kw) => (
                        <span key={kw} className="kd-tag">
                          {kw}
                        </span>
                      ))}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
