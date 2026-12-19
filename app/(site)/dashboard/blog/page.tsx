"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { AlertCircle, ArrowLeft, ArrowUpRight, CheckCircle2, Eye, Pencil, Plus, RotateCcw, Search, Trash2, X } from "lucide-react"
import { CURATED_VILLAS } from "@/lib/data"
import { BlogPost } from "@/lib/types"
import { useNotifications } from "@/components/dashboard/notification-context"
import { Select } from "@/components/ui/select"
import { DatePicker, todayIso } from "@/components/ui/date-picker"
import { DEFAULT_PUBLISH_TIME_WIB, formatPublishWib, isScheduled, isoToWib, wibToIso } from "@/lib/blog/schedule"

type Status = "Published" | "Draft" | "Archived"
type Article = BlogPost & { status: Status }
type Filter = "all" | "live" | "scheduled" | "draft" | "trash"

/** Category slugs as stored on each post, with the labels the dashboard shows. */
const CATEGORIES: Record<string, string> = {
  "owner-tips": "Tips pemilik",
  "airbnb-seo": "SEO Airbnb",
  "revenue-management": "Strategi pendapatan",
  "jabodetabek-guide": "Panduan Jabodetabek",
  "guest-experience": "Pengalaman tamu",
}
/** Older rows stored the English label instead of the slug. */
const LEGACY_CATEGORY: Record<string, string> = {
  "Owner Tips": "owner-tips",
  "Airbnb SEO": "airbnb-seo",
  "Revenue Management": "revenue-management",
  "Jabodetabek Guide": "jabodetabek-guide",
  "Guest Experience": "guest-experience",
}

const PHOTOS = [
  {
    url: "/properties/versatile-house/new/VersatileHouse_01_Pool_Hero.jpg",
    name: "Kolam dan taman Versatile House",
    alt: "Kolam renang dan taman luas villa di Jagakarsa, Jakarta Selatan",
  },
  {
    url: "/properties/versatile-house/events/evening-garden-party-banquet.jpg",
    name: "Acara malam di taman Versatile House",
    alt: "Meja makan panjang untuk acara keluarga di taman Versatile House",
  },
  {
    url: "/properties/versatile-house/new/VersatileHouse_03_Master_Bedroom.jpg",
    name: "Kamar utama Versatile House",
    alt: "Kamar tidur utama Versatile House di Jagakarsa",
  },
  {
    url: "/properties/versatile-house/new/VersatileHouse_02_Living_Hall.jpg",
    name: "Ruang keluarga Versatile House",
    alt: "Ruang keluarga lapang Versatile House",
  },
  {
    url: "/properties/sky-house/SkyHouse_IKEA_KamarUtama_Wide.jpeg",
    name: "Kamar Sky House",
    alt: "Kamar tidur bergaya hotel di Sky House Tangerang",
  },
  {
    url: "/properties/sky-house/SkyHouse_IKEA_Dapur.webp",
    name: "Dapur Sky House",
    alt: "Dapur modern apartemen Sky House Tangerang",
  },
  {
    url: "/properties/skyline-luxury/SkylineLuxury_OrangeCounty_KamarUtama.webp",
    name: "Kamar Skyline Luxury",
    alt: "Kamar utama Skyline Luxury di Orange County, Cikarang",
  },
  {
    url: "/properties/santorini-private-pool/santorini-01-pool-hero.webp",
    name: "Kolam Santorini",
    alt: "Kolam renang pribadi villa Santorini di Bandung",
  },
]

/** Publish-time choices (WIB), every 30 minutes. */
const PUBLISH_TIMES = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`)
const PAGE_SIZE = 10
const SITE_HOST = "kinghousemanagement.com"

const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)

const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length
const clip = (text: string, n: number) => (text.length > n ? `${text.slice(0, n - 1).trimEnd()}…` : text)
const fmtDay = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    year: "numeric",
  })

/** Six basic on-page checks; shared by the list column and the editor panel. */
function seoChecks(title: string, excerpt: string, content: string, keyword: string) {
  const kw = keyword.toLowerCase().trim()
  const hasKw = kw.length > 2
  const headings = content.split("\n").filter((l) => /^#{2,3} /.test(l)).length
  const photos = [...content.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)].filter((m) => m[1].trim()).length
  const villaSlug = content.match(/\]\(\/villas\/([a-z0-9-]+)/)?.[1]
  const villa = villaSlug ? CURATED_VILLAS.find((v) => v.slug === villaSlug) : undefined
  const words = wordCount(content)
  return [
    {
      ok: hasKw && title.toLowerCase().includes(kw),
      label: "Kata kunci ada di judul",
      note: hasKw ? keyword : "Isi kata kunci utama dulu",
    },
    {
      ok: hasKw && excerpt.toLowerCase().includes(kw),
      label: "Kata kunci ada di ringkasan",
      note: "",
    },
    { ok: headings > 0, label: "Ada subjudul", note: `${headings} subjudul` },
    {
      ok: photos > 0,
      label: "Ada foto dengan teks alternatif",
      note: `${photos} foto`,
    },
    {
      ok: Boolean(villaSlug),
      label: "Ada tautan ke villa",
      note: villa ? villa.area : villaSlug ? villaSlug : "Belum ada",
    },
    { ok: words >= 300, label: "Minimal 300 kata", note: `${words} kata` },
  ]
}
const passed = (a: Article) => seoChecks(a.title, a.excerpt, a.content, a.seoKeywords[0] ?? "").filter((c) => c.ok).length

function lengthHint(len: number, min: number, max: number) {
  if (len === 0) return { text: "Wajib diisi", ok: false }
  if (len < min) return { text: `${len} karakter · terlalu pendek`, ok: false }
  if (len > max) return { text: `${len} karakter · terlalu panjang`, ok: false }
  return { text: `${len} karakter · pas`, ok: true }
}

function toArticle(p: BlogPost): Article {
  return {
    ...p,
    category: LEGACY_CATEGORY[p.category] ?? p.category,
    status: p.status ?? "Published",
    tags: Array.isArray(p.tags) ? p.tags : [],
    seoKeywords: Array.isArray(p.seoKeywords) ? p.seoKeywords : [],
    excerpt: p.excerpt ?? "",
    content: p.content ?? "",
  }
}

const isLiveNow = (a: Article) => a.status === "Published" && !isScheduled(a)

interface Draft {
  id: string | null
  slug: string
  title: string
  keyword: string
  otherKeywords: string[]
  category: string
  excerpt: string
  content: string
  heroImage: string
  status: Exclude<Status, "Archived">
  date: string
  time: string
  author?: BlogPost["author"]
}

const emptyDraft = (): Draft => ({
  id: null,
  slug: "",
  title: "",
  keyword: "",
  otherKeywords: [],
  category: "owner-tips",
  excerpt: "",
  content: "",
  heroImage: PHOTOS[0].url,
  status: "Draft",
  date: todayIso(),
  time: DEFAULT_PUBLISH_TIME_WIB,
})

function Dialog({
  id,
  title,
  sub,
  onClose,
  children,
  footer,
}: {
  id: string
  title: string
  sub?: string
  onClose: () => void
  children: React.ReactNode
  footer: React.ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })
  useEffect(() => {
    ref.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
  return (
    <div className="kd-dlg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} tabIndex={-1} className="kd-dlg-c" role="dialog" aria-modal="true" aria-labelledby={id}>
        <header>
          <div>
            <h2 id={id}>{title}</h2>
            {sub && <p>{sub}</p>}
          </div>
          <button type="button" className="kd-ib" onClick={onClose} aria-label="Tutup">
            <X className="kd-i" aria-hidden="true" />
          </button>
        </header>
        <div className="kd-dlg-b">{children}</div>
        <div className="kd-dlg-f">{footer}</div>
      </div>
    </div>
  )
}

export default function DashboardBlogPage() {
  const { addAlert, showToast } = useNotifications()

  const [articles, setArticles] = useState<Article[]>([])
  const [loadState, setLoadState] = useState<"loading" | "ok" | "error">("loading")
  const [filter, setFilter] = useState<Filter>("all")
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("all")
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [confirm, setConfirm] = useState<{
    article: Article
    permanent: boolean
  } | null>(null)

  const [draft, setDraft] = useState<Draft | null>(null)
  const [saving, setSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<string | null>(null)
  const [photoOpen, setPhotoOpen] = useState(false)
  const [villaOpen, setVillaOpen] = useState(false)
  const [photo, setPhoto] = useState(PHOTOS[0].url)
  const [photoUrl, setPhotoUrl] = useState("")
  const [photoAlt, setPhotoAlt] = useState(PHOTOS[0].alt)
  const contentRef = useRef<HTMLTextAreaElement>(null)

  const load = useCallback(async () => {
    setLoadState("loading")
    try {
      const res = await fetch("/api/blog?status=all")
      const data = await res.json()
      if (!res.ok || !data.success || !Array.isArray(data.posts)) throw new Error(data.error)
      setArticles(data.posts.map(toArticle))
      setLoadState("ok")
    } catch {
      setLoadState("error")
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  const counts = useMemo(() => {
    const active = articles.filter((a) => a.status !== "Archived")
    return {
      active: active.length,
      live: active.filter(isLiveNow).length,
      scheduled: active.filter((a) => isScheduled(a)).length,
      draft: active.filter((a) => a.status === "Draft").length,
      trash: articles.length - active.length,
    }
  }, [articles])

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return articles.filter((a) => {
      const inStatus =
        filter === "all"
          ? a.status !== "Archived"
          : filter === "live"
            ? isLiveNow(a)
            : filter === "scheduled"
              ? isScheduled(a)
              : filter === "draft"
                ? a.status === "Draft"
                : a.status === "Archived"
      const inCategory = category === "all" || a.category === category
      const inSearch = !q || a.title.toLowerCase().includes(q) || a.seoKeywords.some((k) => k.toLowerCase().includes(q))
      return inStatus && inCategory && inSearch
    })
  }, [articles, filter, category, search])

  // ---------- list actions ----------

  async function send(url: string, init: RequestInit, failTitle: string) {
    try {
      const res = await fetch(url, init)
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.success !== false) return data
      showToast(failTitle, data.error || "Coba lagi sebentar lagi.", "error")
    } catch {
      showToast(failTitle, "Koneksi terputus. Coba lagi.", "error")
    }
    return null
  }

  async function moveToTrash(a: Article) {
    setConfirm(null)
    if (!(await send(`/api/blog?id=${encodeURIComponent(a.id)}`, { method: "DELETE" }, "Gagal memindahkan ke sampah"))) return
    setArticles((list) => list.map((x) => (x.id === a.id ? { ...x, status: "Archived" } : x)))
    showToast("Artikel dipindahkan ke sampah", "Halaman artikel tidak tampil lagi. Anda bisa memulihkannya dari Sampah.", "info")
  }

  async function deleteForever(a: Article) {
    setConfirm(null)
    if (!(await send(`/api/blog?id=${encodeURIComponent(a.id)}&permanent=true`, { method: "DELETE" }, "Gagal menghapus artikel"))) return
    setArticles((list) => list.filter((x) => x.id !== a.id))
    showToast("Artikel dihapus permanen", clip(a.title, 60), "info")
  }

  async function restore(a: Article) {
    const ok = await send(
      "/api/blog",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restore", id: a.id, slug: a.slug }),
      },
      "Gagal memulihkan artikel",
    )
    if (!ok) return
    setArticles((list) => list.map((x) => (x.id === a.id ? { ...x, status: "Draft" } : x)))
    showToast("Artikel dipulihkan", "Statusnya sekarang draf.", "success")
  }

  // ---------- editor ----------

  function openEditor(a?: Article) {
    setLastSaved(null)
    if (!a) return setDraft(emptyDraft())
    const publish = isoToWib(a.publishedAt)
    setDraft({
      id: a.id,
      slug: a.slug,
      title: a.title,
      keyword: a.seoKeywords[0] ?? "",
      otherKeywords: a.seoKeywords.slice(1),
      category: a.category,
      excerpt: a.excerpt,
      content: a.content,
      heroImage: a.heroImage || PHOTOS[0].url,
      status: a.status === "Draft" ? "Draft" : "Published",
      date: publish.date,
      time: publish.time,
      author: a.author,
    })
  }

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => (d ? { ...d, [key]: value } : d))

  function insertAtCursor(text: string) {
    const ta = contentRef.current
    setDraft((d) => {
      if (!d) return d
      const start = ta?.selectionStart ?? d.content.length
      const end = ta?.selectionEnd ?? d.content.length
      return {
        ...d,
        content: d.content.slice(0, start) + text + d.content.slice(end),
      }
    })
  }

  function wrap(prefix: string, suffix = "") {
    const ta = contentRef.current
    if (!ta || !draft) return
    const { selectionStart: s, selectionEnd: e } = ta
    const picked = draft.content.slice(s, e) || "teks"
    set("content", draft.content.slice(0, s) + prefix + picked + suffix + draft.content.slice(e))
    requestAnimationFrame(() => {
      ta.focus()
      ta.setSelectionRange(s + prefix.length, s + prefix.length + picked.length)
    })
  }

  function insertPhoto() {
    const url = photoUrl.trim() || photo
    const okUrl = (url.startsWith("/") && !url.startsWith("//")) || url.startsWith("https://images.unsplash.com/")
    if (!okUrl) return showToast("Alamat foto tidak bisa dipakai", "Pakai foto dari situs ini (/...) atau images.unsplash.com.", "error")
    insertAtCursor(`\n\n![${photoAlt.trim() || draft?.title || "Foto Kinghouse"}](${url})\n\n`)
    setPhotoOpen(false)
    setPhotoUrl("")
  }

  function insertVilla(slug: string, name: string) {
    insertAtCursor(`\n\n> **Rekomendasi Kinghouse**: [Lihat detail ${name}](/villas/${slug})\n\n`)
    setVillaOpen(false)
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (!draft || saving) return
    if (!draft.title.trim() || !draft.content.trim()) {
      showToast("Belum bisa disimpan", "Judul dan isi artikel wajib diisi.", "error")
      return
    }
    const isNew = !draft.id
    const id = draft.id ?? `blog-${Date.now()}`
    const slug = draft.slug || slugify(draft.title) || `artikel-${Date.now()}`
    const keyword = draft.keyword.trim()
    const checks = seoChecks(draft.title, draft.excerpt, draft.content, keyword)
    const payload = {
      id,
      slug,
      title: draft.title.trim(),
      category: draft.category,
      excerpt: draft.excerpt,
      content: draft.content,
      heroImage: draft.heroImage,
      authorName: draft.author?.name || "Kinghouse Editorial",
      authorRole: draft.author?.role || "Hospitality Asset Manager",
      tags: [draft.category],
      seoKeywords: [keyword, ...draft.otherKeywords.filter((k) => k !== keyword)].filter(Boolean).slice(0, 20),
      seoScore: Math.round((checks.filter((c) => c.ok).length / 6) * 100),
      readTime: Math.min(120, Math.max(1, Math.ceil(wordCount(draft.content) / 200))),
      status: draft.status,
      publishedAt: wibToIso(draft.date, draft.time),
    }

    setSaving(true)
    const data = await send(
      "/api/blog",
      {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
      "Artikel gagal disimpan",
    )
    setSaving(false)
    if (!data) return

    const saved = toArticle(
      data.post ?? {
        ...payload,
        author: {
          name: payload.authorName,
          role: payload.authorRole,
          avatar: draft.author?.avatar ?? "",
        },
        featured: false,
      },
    )
    setArticles((list) => (isNew ? [saved, ...list] : list.map((a) => (a.id === saved.id ? saved : a))))
    setDraft((d) => (d ? { ...d, id: saved.id, slug: saved.slug } : d))
    setLastSaved(
      new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Jakarta",
      }),
    )

    const scheduled = isScheduled(saved)
    const title = scheduled ? "Artikel dijadwalkan" : saved.status === "Draft" ? "Draf disimpan" : "Artikel disimpan"
    const message = scheduled
      ? `Tayang otomatis ${formatPublishWib(saved.publishedAt)}.`
      : saved.status === "Draft"
        ? "Belum tampil di blog."
        : "Sudah tampil di blog."
    showToast(title, message, "success")
    if (isNew)
      addAlert({
        title: `${title}: ${clip(saved.title, 40)}`,
        message,
        category: "blog",
        actionUrl: "/dashboard/blog",
      })
  }

  // ---------- render: editor ----------

  if (draft) {
    const checks = seoChecks(draft.title, draft.excerpt, draft.content, draft.keyword)
    const ok = checks.filter((c) => c.ok).length
    const titleHint = lengthHint(draft.title.trim().length, 40, 65)
    const excerptHint = lengthHint(draft.excerpt.trim().length, 120, 165)
    const slug = draft.slug || slugify(draft.title)
    const publishIso = wibToIso(draft.date, draft.time)
    const scheduled = draft.status === "Published" && isScheduled({ status: "Published", publishedAt: publishIso })
    const savedArticle = draft.id ? articles.find((a) => a.id === draft.id) : undefined
    const covers = PHOTOS.some((p) => p.url === draft.heroImage)
      ? PHOTOS
      : [{ url: draft.heroImage, name: "Sampul sekarang", alt: "" }, ...PHOTOS.slice(0, 7)]
    const statusTag = scheduled ? (
      <span className="kd-tag warn">Terjadwal</span>
    ) : draft.status === "Published" ? (
      <span className="kd-tag ok">Terbit</span>
    ) : (
      <span className="kd-tag">Draf</span>
    )

    return (
      <form className="kd-page" onSubmit={save}>
        <button type="button" className="kd-back" onClick={() => setDraft(null)}>
          <ArrowLeft className="kd-i" aria-hidden="true" />
          Artikel blog
        </button>
        <div className="kd-ph">
          <div>
            <h1>{draft.id ? "Ubah artikel" : "Tulis artikel"}</h1>
            <p>
              {lastSaved
                ? `Terakhir disimpan hari ini, ${lastSaved.replace(":", ".")}`
                : !draft.id
                  ? "Belum disimpan"
                  : draft.status === "Draft"
                    ? "Draf, belum tampil di blog"
                    : `Tayang ${formatPublishWib(publishIso)}`}
            </p>
          </div>
          <div className="kd-ph-a">
            {savedArticle && isLiveNow(savedArticle) && (
              <a className="kd-btn kd-btn-line" href={`/blog/${savedArticle.slug}`} target="_blank" rel="noopener noreferrer">
                Pratinjau
                <ArrowUpRight className="kd-i" aria-hidden="true" />
                <span className="sr-only">(tab baru)</span>
              </a>
            )}
            <button type="submit" className="kd-btn kd-btn-dark" disabled={saving}>
              {saving ? "Menyimpan…" : "Simpan"}
            </button>
          </div>
        </div>

        <div className="kd-ed">
          <div className="kd-panel kd-pb kd-stack">
            <div className="kd-fld">
              <div className="kd-fld-h">
                <label htmlFor="blog-title">Judul</label>
                <span id="blog-title-hint" className={`kd-hint ${titleHint.ok ? "ok" : "warn"}`}>
                  {titleHint.text}
                </span>
              </div>
              <input
                id="blog-title"
                className="kd-inp"
                value={draft.title}
                onChange={(e) => set("title", e.target.value)}
                aria-describedby="blog-title-hint"
                required
                maxLength={200}
              />
            </div>

            <div className="kd-grid2">
              <div className="kd-fld">
                <label htmlFor="blog-kw">Kata kunci utama</label>
                <input
                  id="blog-kw"
                  className="kd-inp"
                  value={draft.keyword}
                  onChange={(e) => set("keyword", e.target.value)}
                  placeholder="Misalnya: sewa villa jagakarsa"
                  maxLength={40}
                />
              </div>
              <div className="kd-fld">
                <label htmlFor="blog-cat">Kategori</label>
                <Select id="blog-cat" className="kd-inp" value={draft.category} onValueChange={(v) => set("category", v)}>
                  {Object.entries(CATEGORIES).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="kd-fld">
              <label htmlFor="blog-slug">Alamat artikel</label>
              <input id="blog-slug" className="kd-inp ro" readOnly value={`${SITE_HOST}/blog/${slug}`} />
            </div>

            <div className="kd-fld">
              <div className="kd-fld-h">
                <label htmlFor="blog-excerpt">Ringkasan</label>
                <span id="blog-excerpt-hint" className={`kd-hint ${excerptHint.ok ? "ok" : "warn"}`}>
                  {excerptHint.text}
                </span>
              </div>
              <textarea
                id="blog-excerpt"
                className="kd-inp"
                value={draft.excerpt}
                onChange={(e) => set("excerpt", e.target.value)}
                aria-describedby="blog-excerpt-hint"
                maxLength={500}
              />
            </div>

            <div className="kd-fld">
              <label htmlFor="blog-body">Isi artikel</label>
              <div className="kd-mdt" role="toolbar" aria-label="Format teks">
                <button type="button" onClick={() => wrap("## ")}>
                  Subjudul
                </button>
                <button type="button" onClick={() => wrap("### ")}>
                  Sub-subjudul
                </button>
                <button type="button" onClick={() => wrap("**", "**")}>
                  <b>Tebal</b>
                </button>
                <button type="button" onClick={() => wrap("*", "*")}>
                  <i>Miring</i>
                </button>
                <button type="button" onClick={() => wrap("- ")}>
                  Daftar
                </button>
                <button type="button" onClick={() => wrap("> ")}>
                  Kutipan
                </button>
                <button type="button" onClick={() => setPhotoOpen(true)}>
                  Sisipkan foto
                </button>
                <button type="button" onClick={() => setVillaOpen(true)}>
                  Tautkan villa
                </button>
              </div>
              <textarea
                id="blog-body"
                ref={contentRef}
                className="kd-inp"
                value={draft.content}
                onChange={(e) => set("content", e.target.value)}
                placeholder="Tulis dengan format Markdown. ## untuk subjudul, - untuk daftar."
                required
              />
            </div>

            <div className="kd-fld">
              <span className="lb" id="blog-cover">
                Foto sampul
              </span>
              <div className="kd-covers" role="group" aria-labelledby="blog-cover">
                {covers.map((p) => (
                  <button
                    key={p.url}
                    type="button"
                    aria-pressed={draft.heroImage === p.url}
                    aria-label={`Sampul: ${p.name}`}
                    onClick={() => set("heroImage", p.url)}
                  >
                    <Image src={p.url} alt="" fill sizes="160px" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <aside className="kd-ed-side">
            <section className="kd-panel" aria-labelledby="h-pub">
              <header>
                <h2 id="h-pub">Terbitkan</h2>
                {statusTag}
              </header>
              <div className="kd-pb kd-stack">
                <div className="kd-fld">
                  <label htmlFor="blog-status">Status</label>
                  <Select
                    id="blog-status"
                    className="kd-inp"
                    value={draft.status}
                    onValueChange={(v) => set("status", v as Draft["status"])}
                  >
                    <option value="Published">Terbit</option>
                    <option value="Draft">Draf</option>
                  </Select>
                </div>
                <div className="kd-grid2">
                  <div className="kd-fld">
                    <label htmlFor="blog-date">Tanggal tayang</label>
                    <DatePicker id="blog-date" className="kd-inp" value={draft.date} onValueChange={(v) => set("date", v)} />
                  </div>
                  <div className="kd-fld">
                    <label htmlFor="blog-time">Jam (WIB)</label>
                    <Select id="blog-time" className="kd-inp" value={draft.time} onValueChange={(v) => set("time", v)}>
                      {PUBLISH_TIMES.map((t) => (
                        <option key={t} value={t}>
                          {t.replace(":", ".")}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>
                <p className="kd-sub">
                  {scheduled
                    ? `Akan tayang otomatis ${formatPublishWib(publishIso)}.`
                    : "Pilih tanggal yang akan datang untuk menjadwalkan."}
                </p>
              </div>
            </section>

            <section className="kd-panel" aria-labelledby="h-seo">
              <header>
                <h2 id="h-seo">Pemeriksaan SEO</h2>
              </header>
              <div className="kd-pb kd-stack">
                <div className="kd-ring">
                  <b>
                    {ok} <small>dari 6</small>
                  </b>
                  <span className="kd-sub">
                    {ok === 6 ? "Semua cek lolos." : `${6 - ok} cek belum lolos.`} Ini cek dasar di halaman, bukan jaminan peringkat Google.
                  </span>
                </div>
                <ul className="kd-ck">
                  {checks.map((c) => (
                    <li key={c.label} className={c.ok ? "y" : "n"}>
                      {c.ok ? <CheckCircle2 aria-hidden="true" /> : <AlertCircle aria-hidden="true" />}
                      <span>
                        <span className="sr-only">{c.ok ? "Lolos: " : "Belum lolos: "}</span>
                        {c.label}
                        {c.note && <em>{c.note}</em>}
                      </span>
                    </li>
                  ))}
                </ul>
                <div>
                  <p className="kd-sub" style={{ marginBottom: 8 }}>
                    Tampilan di Google
                  </p>
                  <div className="kd-serp">
                    <p className="u">{SITE_HOST} › blog</p>
                    <p className="h">{clip(draft.title || "Judul artikel", 62)}</p>
                    <p className="d">{clip(draft.excerpt || "Ringkasan artikel muncul di sini.", 160)}</p>
                  </div>
                </div>
              </div>
            </section>
          </aside>
        </div>

        {photoOpen && (
          <Dialog
            id="dlg-photo"
            title="Sisipkan foto"
            sub="Teks alternatif membantu Google dan pembaca layar memahami foto."
            onClose={() => setPhotoOpen(false)}
            footer={
              <>
                <button type="button" className="kd-btn kd-btn-line" onClick={() => setPhotoOpen(false)}>
                  Batal
                </button>
                <button type="button" className="kd-btn kd-btn-dark" onClick={insertPhoto}>
                  Sisipkan
                </button>
              </>
            }
          >
            <div className="kd-covers" role="group" aria-label="Pilih foto">
              {PHOTOS.map((p) => (
                <button
                  key={p.url}
                  type="button"
                  aria-pressed={!photoUrl && photo === p.url}
                  aria-label={p.name}
                  onClick={() => {
                    setPhoto(p.url)
                    setPhotoUrl("")
                    setPhotoAlt(p.alt)
                  }}
                >
                  <Image src={p.url} alt="" fill sizes="140px" />
                </button>
              ))}
            </div>
            <div className="kd-fld">
              <label htmlFor="photo-url">
                Atau alamat foto lain <small>(boleh kosong)</small>
              </label>
              <input
                id="photo-url"
                className="kd-inp"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="/properties/... atau https://images.unsplash.com/..."
              />
            </div>
            <div className="kd-fld">
              <label htmlFor="photo-alt">Teks alternatif</label>
              <input id="photo-alt" className="kd-inp" value={photoAlt} onChange={(e) => setPhotoAlt(e.target.value)} />
            </div>
          </Dialog>
        )}

        {villaOpen && (
          <Dialog
            id="dlg-villa"
            title="Tautkan villa"
            sub="Tautan ke halaman villa membantu pembaca memesan dan menguatkan SEO."
            onClose={() => setVillaOpen(false)}
            footer={
              <button type="button" className="kd-btn kd-btn-line" onClick={() => setVillaOpen(false)}>
                Batal
              </button>
            }
          >
            <div className="kd-vl" style={{ border: "1px solid var(--line)", borderRadius: 16 }}>
              {CURATED_VILLAS.map((v) => (
                <button key={v.slug} type="button" onClick={() => insertVilla(v.slug, v.name)}>
                  <Image src={v.heroImage} alt="" width={44} height={44} />
                  <span style={{ minWidth: 0 }}>
                    <b>{v.name}</b>
                    <em>{v.location}</em>
                  </span>
                </button>
              ))}
            </div>
          </Dialog>
        )}
      </form>
    )
  }

  // ---------- render: list ----------

  const shown = filtered.slice(0, visible)
  const subtitle = [
    `${counts.active} artikel`,
    `${counts.live} terbit`,
    counts.scheduled ? `${counts.scheduled} terjadwal` : "",
    counts.draft ? `${counts.draft} draf` : "",
  ]
    .filter(Boolean)
    .join(" · ")
  const FILTERS: [Filter, string][] = [
    ["all", "Semua"],
    ["live", "Terbit"],
    ["scheduled", "Terjadwal"],
    ["draft", "Draf"],
    ["trash", `Sampah${counts.trash ? ` (${counts.trash})` : ""}`],
  ]

  return (
    <div className="kd-page">
      <div className="kd-ph">
        <div>
          <h1>Artikel blog</h1>
          <p>{loadState === "ok" ? subtitle : "Tulis dan jadwalkan artikel untuk calon tamu dan pemilik."}</p>
        </div>
        <div className="kd-ph-a">
          <Link className="kd-btn kd-btn-line kd-hide-m" href="/blog" target="_blank" rel="noopener noreferrer">
            Lihat blog
            <ArrowUpRight className="kd-i" aria-hidden="true" />
            <span className="sr-only">(tab baru)</span>
          </Link>
          <button type="button" className="kd-btn kd-btn-dark" onClick={() => openEditor()}>
            <Plus className="kd-i" aria-hidden="true" />
            Tulis artikel
          </button>
        </div>
      </div>

      <div className="kd-tool">
        <div className="kd-tool-l">
          <div className="kd-seg" role="group" aria-label="Status">
            {FILTERS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => {
                  setFilter(key)
                  setVisible(PAGE_SIZE)
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="kd-tool-r" style={{ flex: 1, justifyContent: "flex-end" }}>
          <label className="kd-search">
            <Search className="kd-i" aria-hidden="true" />
            <span className="sr-only">Cari artikel</span>
            <input
              type="search"
              placeholder="Cari judul atau kata kunci"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setVisible(PAGE_SIZE)
              }}
            />
          </label>
          <div style={{ minWidth: 210 }}>
            <Select
              aria-label="Filter kategori"
              className="kd-inp"
              value={category}
              onValueChange={(v) => {
                setCategory(v)
                setVisible(PAGE_SIZE)
              }}
            >
              <option value="all">Semua kategori</option>
              {Object.entries(CATEGORIES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      <section className="kd-panel" aria-label="Daftar artikel">
        {loadState === "loading" ? (
          <p className="kd-empty" role="status">
            Memuat artikel…
          </p>
        ) : loadState === "error" ? (
          <p className="kd-empty" role="alert">
            Artikel gagal dimuat.{" "}
            <button type="button" className="kd-lnk" onClick={load}>
              Coba lagi
            </button>
          </p>
        ) : shown.length === 0 ? (
          <p className="kd-empty" role="status">
            {filter === "trash"
              ? "Sampah kosong."
              : search || category !== "all"
                ? "Tidak ada artikel yang cocok."
                : "Belum ada artikel di sini."}
          </p>
        ) : (
          <table className="kd-tbl">
            <thead>
              <tr>
                <th scope="col">Artikel</th>
                <th scope="col">Status</th>
                <th scope="col">Cek SEO</th>
                <th scope="col">Tayang</th>
                <th scope="col" className="r">
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((a) => {
                const score = passed(a)
                const scheduled = isScheduled(a)
                return (
                  <tr key={a.id}>
                    <td>
                      <div className="kd-pn">
                        {a.heroImage && <Image src={a.heroImage} alt="" width={56} height={42} />}
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ maxWidth: 440 }} title={a.title}>
                            {a.title}
                          </strong>
                          <em>
                            {CATEGORIES[a.category] ?? a.category} · {clip(`/blog/${a.slug}`, 40)}
                          </em>
                        </div>
                      </div>
                    </td>
                    <td data-l="Status">
                      {a.status === "Archived" ? (
                        <span className="kd-tag">Sampah</span>
                      ) : a.status === "Draft" ? (
                        <span className="kd-tag">Draf</span>
                      ) : scheduled ? (
                        <span className="kd-tag warn">Terjadwal</span>
                      ) : (
                        <span className="kd-tag ok">Terbit</span>
                      )}
                    </td>
                    <td data-l="Cek SEO">
                      <span className={`kd-score${score < 6 ? " mid" : ""}`}>
                        <i aria-hidden="true">
                          <b
                            style={{
                              width: `${Math.round((score / 6) * 100)}%`,
                            }}
                          />
                        </i>
                        {score} dari 6
                      </span>
                    </td>
                    <td data-l="Tayang" className="kd-num" style={{ whiteSpace: "nowrap" }}>
                      {scheduled ? formatPublishWib(a.publishedAt) : fmtDay(a.publishedAt)}
                    </td>
                    <td className="r">
                      <span className="kd-rowact">
                        {a.status === "Archived" ? (
                          <>
                            <button type="button" className="kd-ib" onClick={() => restore(a)} aria-label={`Pulihkan ${a.title}`}>
                              <RotateCcw className="kd-i" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="kd-ib"
                              onClick={() => setConfirm({ article: a, permanent: true })}
                              aria-label={`Hapus permanen ${a.title}`}
                            >
                              <Trash2 className="kd-i" aria-hidden="true" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button type="button" className="kd-ib" onClick={() => openEditor(a)} aria-label={`Ubah ${a.title}`}>
                              <Pencil className="kd-i" aria-hidden="true" />
                            </button>
                            {isLiveNow(a) && (
                              <a
                                className="kd-ib"
                                href={`/blog/${a.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Lihat ${a.title} di blog (tab baru)`}
                              >
                                <Eye className="kd-i" aria-hidden="true" />
                              </a>
                            )}
                            <button
                              type="button"
                              className="kd-ib"
                              onClick={() => setConfirm({ article: a, permanent: false })}
                              aria-label={`Pindahkan ${a.title} ke sampah`}
                            >
                              <Trash2 className="kd-i" aria-hidden="true" />
                            </button>
                          </>
                        )}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
        {filtered.length > visible && (
          <div className="kd-ch-f">
            <button type="button" className="kd-lnk" onClick={() => setVisible((n) => n + PAGE_SIZE)}>
              Tampilkan {Math.min(PAGE_SIZE, filtered.length - visible)} artikel lagi
            </button>
          </div>
        )}
      </section>

      {confirm && (
        <Dialog
          id="dlg-del"
          title={confirm.permanent ? "Hapus artikel permanen?" : "Pindahkan ke sampah?"}
          sub={clip(confirm.article.title, 80)}
          onClose={() => setConfirm(null)}
          footer={
            <>
              <button type="button" className="kd-btn kd-btn-line" onClick={() => setConfirm(null)}>
                Batal
              </button>
              <button
                type="button"
                className="kd-btn kd-btn-dark"
                onClick={() => (confirm.permanent ? deleteForever(confirm.article) : moveToTrash(confirm.article))}
              >
                {confirm.permanent ? "Hapus permanen" : "Pindahkan"}
              </button>
            </>
          }
        >
          <p className="kd-sub">
            {confirm.permanent
              ? "Artikel dihapus dari database dan tidak bisa dipulihkan. Tautan ke artikel ini akan menampilkan halaman tidak ditemukan."
              : "Artikel tidak tampil lagi di blog. Anda bisa memulihkannya kapan saja dari Sampah."}
          </p>
        </Dialog>
      )}
    </div>
  )
}
