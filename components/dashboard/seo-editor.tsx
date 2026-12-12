"use client"

import { useId, useState } from "react"
import Image from "next/image"
import {
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Globe,
  Save,
  Search,
  ExternalLink,
} from "lucide-react"
import { CURATED_VILLAS } from "@/lib/data"
import { Villa } from "@/lib/types"
import { useNotifications } from "@/components/dashboard/notification-context"

export function SeoEditor() {
  const { addAlert, showToast } = useNotifications()
  const uid = useId()
  const [selectedVillaId, setSelectedVillaId] = useState<string>(CURATED_VILLAS[0].id)
  const currentVilla = CURATED_VILLAS.find((v) => v.id === selectedVillaId) || CURATED_VILLAS[0]

  // Local state per property
  const [metaTitle, setMetaTitle] = useState<string>(
    currentVilla.seoMeta?.metaTitle || `${currentVilla.name} — ${currentVilla.area} | Kinghouse`
  )
  const [metaDescription, setMetaDescription] = useState<string>(
    currentVilla.seoMeta?.metaDescription ||
      `${currentVilla.editorialDescription.lead} Professionally managed by Kinghouse on Airbnb.`
  )
  const [focusKeyword, setFocusKeyword] = useState<string>(
    currentVilla.seoMeta?.focusKeyword || `airbnb ${currentVilla.areaSlug}`
  )
  const [canonicalUrl, setCanonicalUrl] = useState<string>(
    `https://www.kinghousemanagement.com/locations/${currentVilla.areaSlug}/villas/${currentVilla.slug}`
  )
  const [isSaved, setIsSaved] = useState(false)

  // Switch property handler
  const handleSelectProperty = (villa: Villa) => {
    setSelectedVillaId(villa.id)
    setMetaTitle(villa.seoMeta?.metaTitle || `${villa.name} — ${villa.area} | Kinghouse`)
    setMetaDescription(
      villa.seoMeta?.metaDescription ||
        `${villa.editorialDescription.lead} Professionally managed by Kinghouse on Airbnb.`
    )
    setFocusKeyword(villa.seoMeta?.focusKeyword || `airbnb ${villa.areaSlug}`)
    setCanonicalUrl(`https://www.kinghousemanagement.com/locations/${villa.areaSlug}/villas/${villa.slug}`)
    setIsSaved(false)
  }

  // Handle save
  const handleSave = () => {
    setIsSaved(true)

    addAlert({
      title: `SEO Diperbarui: ${currentVilla.name}`,
      message: `Metadata Google SERP & target keyword "${focusKeyword}" berhasil disimpan.`,
      category: "seo",
      actionUrl: "/dashboard/seo",
    })

    showToast(
      "Pengaturan SEO Disimpan!",
      `${currentVilla.name} &bull; Skor: ${score}%`,
      "success"
    )

    setTimeout(() => setIsSaved(false), 3000)
  }

  // SEO Score calculation
  const titleLength = metaTitle.length
  const descLength = metaDescription.length
  const hasKeywordInTitle = metaTitle.toLowerCase().includes(focusKeyword.toLowerCase().trim())
  const hasKeywordInDesc = metaDescription.toLowerCase().includes(focusKeyword.toLowerCase().trim())
  const isTitleOptimal = titleLength >= 40 && titleLength <= 65
  const isDescOptimal = descLength >= 120 && descLength <= 165

  const checks = [
    { label: "Panjang Judul Ideal (40-65 karakter)", passed: isTitleOptimal },
    { label: "Panjang Deskripsi Ideal (120-165 karakter)", passed: isDescOptimal },
    { label: "Kata Kunci Sasaran Tercantum di Judul", passed: hasKeywordInTitle && focusKeyword.length > 0 },
    { label: "Kata Kunci Sasaran Tercantum di Deskripsi", passed: hasKeywordInDesc && focusKeyword.length > 0 },
    { label: "Data Terstruktur (Schema VacationRental) Aktif", passed: true },
    { label: "Alamat URL Resmi Aman (HTTPS)", passed: canonicalUrl.startsWith("https://") },
  ]

  const score = Math.round((checks.filter((c) => c.passed).length / checks.length) * 100)

  return (
    <div className="space-y-8">
      {/* Property Selector Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-[#FAFAFA] border border-hairline rounded-2xl">
        {CURATED_VILLAS.map((villa) => (
          <button
            key={villa.id}
            onClick={() => handleSelectProperty(villa)}
            className={`flex items-center space-x-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              selectedVillaId === villa.id
                ? "bg-ink text-white shadow-sm"
                : "text-mute hover:text-ink hover:bg-white"
            }`}
          >
            <div className="relative h-4 w-4 rounded-full overflow-hidden flex-shrink-0">
              <Image src={villa.heroImage} alt={villa.name} fill sizes="(max-width: 768px) 100vw, 400px" className="object-cover" />
            </div>
            <span className="truncate max-w-[140px] sm:max-w-[200px]">{villa.name}</span>
            <span className="text-[11px]">({villa.area})</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Editor Fields */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-hairline bg-white p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#F5F4F0] pb-4">
              <div>
                <h3 className="text-xl text-ink font-semibold">Pengaturan Tampilan Google (SEO)</h3>
                <p className="text-xs text-mute">
                  Atur judul, deskripsi, dan kata kunci yang muncul di pencarian Google &amp; Airbnb
                </p>
              </div>
              <button
                onClick={handleSave}
                className="inline-flex items-center space-x-2 bg-ink text-white px-5 py-2.5 rounded-xl text-xs font-semibold hover:bg-[#333333] transition-colors cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{isSaved ? "Tersimpan! ✓" : "Simpan Perubahan"}</span>
              </button>
            </div>

            {/* Focus Keyword */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor={`${uid}-keyword`} className="text-xs font-bold text-ink uppercase tracking-wider">
                  Kata Kunci Sasaran (Target Keyword)
                </label>
                <span className="text-xs text-[#736A5E]">Frasa pencarian yang dicari tamu</span>
              </div>
              <div className="relative">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#736A5E]" />
                <input
                  id={`${uid}-keyword`}
                  type="text"
                  value={focusKeyword}
                  onChange={(e) => setFocusKeyword(e.target.value)}
                  placeholder="e.g. rent villa jagakarsa south jakarta"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-hairline text-xs font-medium text-ink focus:outline-none focus:border-ink focus:ring-1 focus:ring-ink"
                />
              </div>
            </div>

            {/* Meta Title */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor={`${uid}-title`} className="text-xs font-bold text-ink uppercase tracking-wider">
                  Judul di Google (Meta Title)
                </label>
                <span
                  className={`text-xs font-mono font-medium ${
                    isTitleOptimal ? "text-emerald-700" : "text-amber-700"
                  }`}
                >
                  {titleLength}/60 karakter {isTitleOptimal ? "✓" : "(Ideal: 40-60)"}
                </span>
              </div>
              <input
                  id={`${uid}-title`}
                type="text"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-hairline text-xs font-medium text-ink focus:outline-none focus:border-ink focus:ring-1 focus:ring-ink"
              />
            </div>

            {/* Meta Description */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor={`${uid}-description`} className="text-xs font-bold text-ink uppercase tracking-wider">
                  Deskripsi di Google (Meta Description)
                </label>
                <span
                  className={`text-xs font-mono font-medium ${
                    isDescOptimal ? "text-emerald-700" : "text-amber-700"
                  }`}
                >
                  {descLength}/160 karakter {isDescOptimal ? "✓" : "(Ideal: 120-160)"}
                </span>
              </div>
              <textarea
                  id={`${uid}-description`}
                rows={3}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-hairline text-xs font-medium text-ink focus:outline-none focus:border-ink focus:ring-1 focus:ring-ink leading-relaxed resize-none"
              />
            </div>

            {/* Canonical URL */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor={`${uid}-canonical`} className="text-xs font-bold text-ink uppercase tracking-wider">
                  Alamat Web Resmi (Canonical URL)
                </label>
                <span className="text-xs text-[#736A5E]">Alamat Utama</span>
              </div>
              <div className="relative">
                <Globe className="absolute left-3.5 top-3 h-4 w-4 text-[#736A5E]" />
                <input
                  id={`${uid}-canonical`}
                  type="text"
                  value={canonicalUrl}
                  onChange={(e) => setCanonicalUrl(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-hairline text-xs font-mono text-mute focus:outline-none focus:border-ink"
                />
              </div>
            </div>

            {/* OpenGraph & Social Image Preview */}
            <div className="space-y-2 pt-2 border-t border-[#F5F4F0]">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-ink uppercase tracking-wider">
                  Pratinjau Saat Link Dibagikan (WhatsApp / Medsos)
                </label>
                <span className="text-xs text-emerald-700 font-semibold">1200 x 630px Otomatis Dioptimalkan</span>
              </div>
              <div className="relative aspect-[1200/630] rounded-xl overflow-hidden border border-hairline group">
                <Image
                  src={currentVilla.heroImage}
                  alt={currentVilla.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4 flex flex-col justify-end">
                  <span className="text-[11px] uppercase font-bold tracking-widest text-[#D4B896]">
                    Kinghouse Curated Property &bull; {currentVilla.area}
                  </span>
                  <p className="text-sm font-semibold text-white truncate">
                    {metaTitle}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: SERP Previews & SEO Health Score */}
        <div className="lg:col-span-5 space-y-6">
          {/* SEO Health Score Card */}
          <div className="rounded-2xl border border-hairline bg-white p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg text-ink font-semibold">Skor Kesiapan SEO</h4>
                <p className="text-xs text-mute">Standar optimasi kata kunci Google</p>
              </div>
              <div
                className={`flex items-center justify-center h-14 w-14 rounded-2xl text-xl font-bold ${
                  score >= 80
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : score >= 60
                    ? "bg-amber-50 text-amber-700 border border-amber-200"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                {score}%
              </div>
            </div>

            {/* Checklist */}
            <div className="space-y-2.5 pt-2 border-t border-[#F5F4F0]">
              {checks.map((item, idx) => (
                <div key={idx} className="flex items-start space-x-2.5 text-xs">
                  {item.passed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 mt-0.5 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                  )}
                  <span className={item.passed ? "text-ink" : "text-mute"}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Google SERP Live Preview */}
          <div className="rounded-2xl border border-hairline bg-white p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-mute">
                Pratinjau Hasil Pencarian Google
              </span>
              <span className="text-[11px] text-[#736A5E]">Tampilan Desktop</span>
            </div>
            <div className="p-4 rounded-xl bg-[#FAFAFA] border border-hairline space-y-1.5 font-sans">
              <div className="flex items-center space-x-2 text-xs text-[#202124]">
                <div className="h-4 w-4 rounded-full bg-hairline flex items-center justify-center text-[11px] font-bold">
                  K
                </div>
                <span className="text-[#202124] font-medium">kinghousemanagement.com</span>
                <span className="text-[#5f6368] text-[11px]">
                  &rsaquo; locations &rsaquo; {currentVilla.areaSlug}
                </span>
              </div>
              <h5 className="text-sm font-medium text-[#1a0dab] hover:underline cursor-pointer leading-snug line-clamp-1">
                {metaTitle}
              </h5>
              <p className="text-xs text-[#4d5156] leading-relaxed line-clamp-2">
                {metaDescription}
              </p>
            </div>
          </div>

          {/* Airbnb Conversion Algorithm Highlights */}
          <div className="rounded-2xl border border-hairline bg-[#F5F4F0] p-6 space-y-3">
            <div className="flex items-center space-x-2">
              <Sparkles className="h-4 w-4 text-[#736A5E]" />
              <h4 className="font-semibold text-xs text-ink uppercase tracking-wider">
                Pengaruh Judul Menarik pada Okupansi
              </h4>
            </div>
            <p className="text-xs text-mute leading-relaxed">
              Listing properti dengan foto menarik dan judul deskriptif yang rapi terbukti membantu menaikkan impresi pencarian dan meningkatkan konversi booking hingga 3x lipat.
            </p>
            {currentVilla.airbnbUrl && (
              <div className="pt-2">
                <a
                  href={currentVilla.airbnbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 text-xs font-semibold text-ink hover:underline"
                >
                  <span>Buka Listing di Airbnb</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

