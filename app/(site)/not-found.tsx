"use client"

import Link from "@/components/ui/localized-link"
import { 
  Compass, 
  ArrowRight, 
  Home, 
  MapPin, 
  Sparkles, 
  MessageCircle, 
  ArrowUpRight
} from "lucide-react"
import { useLocalization } from "@/lib/context/localization-context"
import { WA_GUEST_NUMBER } from "@/lib/funnel/config"
import { MANAGED_AREAS } from "@/lib/constants"

export default function NotFound() {
  const { language } = useLocalization()
  const isId = language === "ID"

  return (
    <main className="relative min-h-[calc(100vh-5rem)] flex flex-col justify-center items-center overflow-hidden supergraphic-blueprint-bone py-16 sm:py-24 px-6 lg:px-12">
      {/* Decorative architectural ambient glow */}
      <div 
        aria-hidden="true" 
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-radial from-brand-sandstone/20 via-[#8C7F5F]/5 to-transparent blur-3xl" 
      />
      
      <div className="relative z-10 w-full max-w-4xl mx-auto text-center animate-sana-fade-in">
        
        {/* Floating Architectural Badge */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full sana-glass border border-border-subtle text-bronze mb-8 shadow-xs">
          <Compass className="w-3.5 h-3.5 text-bronze animate-sana-float" />
          <span className="text-xs font-semibold uppercase tracking-[0.25em]">
            {isId ? "404 • LOKASI BELUM TERPETAKAN" : "404 • SANCTUARY UNCHARTED"}
          </span>
        </div>

        {/* Large Editorial 404 Display */}
        <div className="relative mb-6 select-none">
          <div className="font-serif text-8xl sm:text-9xl lg:text-[11rem] font-light text-brand-charcoal leading-none tracking-tight">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center opacity-10 blur-sm pointer-events-none">
            <span className="font-serif text-8xl sm:text-9xl lg:text-[11rem] font-light text-bronze">
              404
            </span>
          </div>
        </div>

        {/* Supergraphic Architectural Divider */}
        <div className="supergraphic-divider max-w-xs mx-auto mb-8" />

        {/* Editorial Heading */}
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-brand-charcoal font-normal tracking-tight mb-4 max-w-2xl mx-auto leading-snug">
          {isId 
            ? "Halaman yang Anda cari sedang privat atau telah berpindah." 
            : "The sanctuary you are seeking is private or does not exist."}
        </h1>

        {/* Narrative Description */}
        <p className="text-sm sm:text-base text-brand-warm-stone font-light max-w-xl mx-auto leading-relaxed mb-10">
          {isId
            ? "Layaknya pintu gerbang villa tersembunyi di Jabodetabek, tautan ini belum terdaftar dalam direktori kami. Mari kami antarkan kembali ke koleksi properti dan layanan resmi Kinghouse Management."
            : "Like a secluded villa entrance in Greater Jakarta, this path is currently unmapped. Allow our digital concierge to guide you back to our curated residences and services."}
        </p>

        {/* Primary Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-brand-charcoal text-white text-xs font-semibold uppercase tracking-[0.18em] shadow-[0_4px_20px_rgba(35,31,26,0.12)] hover:bg-black hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
          >
            <Home className="w-4 h-4 text-brand-sandstone" />
            <span>{isId ? "Kembali ke Beranda" : "Return to Home"}</span>
          </Link>

          <Link
            href="/villas"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-white text-brand-charcoal border border-[#D5CFC3] text-xs font-semibold uppercase tracking-[0.18em] shadow-xs hover:border-[#8C7F5F] hover:bg-[#FAF7F1] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
          >
            <Sparkles className="w-4 h-4 text-bronze" />
            <span>{isId ? "Jelajahi Villa" : "Explore All Villas"}</span>
            <ArrowRight className="w-3.5 h-3.5 text-brand-warm-stone" />
          </Link>

          <a
            href={`https://wa.me/${WA_GUEST_NUMBER}?text=${encodeURIComponent(
              isId 
                ? "Halo Kinghouse Concierge, saya mengalami kendala tautan halaman pada website dan butuh bantuan." 
                : "Hello Kinghouse Concierge, I encountered an unmapped page on your website and require assistance."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#FAF7F1] text-brand-warm-stone border border-border-subtle text-xs font-semibold uppercase tracking-[0.15em] hover:text-brand-charcoal hover:border-[#8C7F5F] transition-all duration-200"
          >
            <MessageCircle className="w-4 h-4 text-[#25D366]" />
            <span>{isId ? "Bantuan Concierge" : "Concierge Help"}</span>
          </a>
        </div>

        {/* Quick Location Shortcuts (Nakula/Sana Labs Inspired Bento Cards) */}
        <div className="max-w-3xl mx-auto pt-8 border-t border-border-subtle/80">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-bronze mb-6">
            {isId ? "DESTINASI UNGGULAN JABODETABEK" : "CURATED JABODETABEK ENCLAVES"}
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-left">
            {MANAGED_AREAS.map((area) => (
              <Link
                key={area.slug}
                href={`/locations/${area.slug}`}
                className="group p-4 rounded-xl sana-glass sana-card-hover border border-border-subtle block"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-brand-charcoal group-hover:text-nakula-khaki-dark transition-colors">
                    {area.name}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-brand-sandstone group-hover:text-nakula-khaki-dark group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
                <div className="flex items-center gap-1 text-xs text-brand-warm-stone">
                  <MapPin className="w-3 h-3 text-bronze" />
                  <span>{area.region}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Bottom Auxiliary Navigation */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-brand-warm-stone">
          <Link href="/owner-services" className="hover:text-brand-charcoal hover:underline underline-offset-4 transition-colors">
            {isId ? "Layanan Pemilik Properti" : "Owner Services"}
          </Link>
          <span className="text-brand-sandstone">•</span>
          <Link href="/faq" className="hover:text-brand-charcoal hover:underline underline-offset-4 transition-colors">
            {isId ? "Tanya Jawab (FAQ)" : "FAQ & Assistance"}
          </Link>
          <span className="text-brand-sandstone">•</span>
          <Link href="/blog" className="hover:text-brand-charcoal hover:underline underline-offset-4 transition-colors">
            {isId ? "Artikel & Editorial" : "Journal & Guides"}
          </Link>
          <span className="text-brand-sandstone">•</span>
          <Link href="/contact" className="hover:text-brand-charcoal hover:underline underline-offset-4 transition-colors">
            {isId ? "Kontak Resmi" : "Contact Desk"}
          </Link>
        </div>

      </div>
    </main>
  )
}
