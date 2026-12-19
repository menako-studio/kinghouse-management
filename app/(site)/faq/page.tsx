"use client"

import { useState } from "react"
import Image from "next/image"
import { ArrowRight, MessageCircle } from "lucide-react"
import Link from "@/components/ui/localized-link"
import { Accordion } from "@/components/ui/accordion"
import { SlideRow } from "@/components/content/slide-row"
import { FAQ_CATEGORIES } from "@/lib/faq"
import { useWhatsAppChooser } from "@/components/funnel/whatsapp-chooser"
import { useLocalization } from "@/lib/context/localization-context"
import "@/components/villas/villa-catalog.css"
import "@/components/content/content.css"

const TOTAL = FAQ_CATEGORIES.reduce((n, c) => n + c.items.length, 0)

export default function FaqPage() {
  const { tc } = useLocalization()
  const { open: openChooser } = useWhatsAppChooser()
  const [activeCategory, setActiveCategory] = useState("all")

  const chips = [{ id: "all", title: "All questions", count: TOTAL }, ...FAQ_CATEGORIES.map((c) => ({ id: c.id, title: c.title, count: c.items.length }))]

  return (
    <main className="vl ct">
      <section className="vl-hero">
        <Image src="/properties/versatile-house/new/VersatileHouse_08_Media_Lounge.jpg" alt="" fill sizes="100vw" className="vl-hero-img" loading="eager" fetchPriority="high" />
        <div className="vl-wrap">
          <h1>{tc("Frequently asked questions.")}</h1>
        </div>
      </section>

      <div className="vl-wrap">
        <p className="vl-crumb" style={{ paddingTop: 34, marginBottom: 0 }}>
          <Link href="/">{tc("Home")}</Link> / {tc("FAQ")}
        </p>

        <div className="ct-faq">
          <nav className="ct-faq-side" aria-label={tc("Question categories")}>
            <SlideRow as="ul" className="ct-cats">
              {chips.map((cat) => {
                const isActive = activeCategory === cat.id
                return (
                  <li key={cat.id}>
                    <button type="button" className="ct-cat" aria-pressed={isActive} onClick={() => setActiveCategory(cat.id)}>
                      {tc(cat.title)}
                      <em>{cat.count}</em>
                    </button>
                  </li>
                )
              })}
            </SlideRow>
          </nav>

          {/* Every category and answer is in the page HTML (FAQ markup must match visible content); only the chosen category is shown. */}
          <div className="ct-faq-main">
            {FAQ_CATEGORIES.map((category) => (
              <section key={category.id} className="ct-grp" hidden={activeCategory !== "all" && activeCategory !== category.id}>
                <h2>{tc(category.title)}</h2>
                <Accordion defaultOpen={null} items={category.items.map((item) => ({ question: tc(item.question), answer: tc(item.answer) }))} />
              </section>
            ))}
          </div>
        </div>

        <aside className="ct-help">
          <div>
            <h3>{tc("Still have a question?")}</h3>
            <p>{tc("Message us and a person will answer, usually the same day.")}</p>
          </div>
          <div className="ct-help-b">
            <button type="button" className="vl-btn vl-btn-dark" onClick={() => openChooser({ source: "contact_page", context: "faq" })}>
              <MessageCircle aria-hidden="true" className="h-4 w-4" />
              {tc("Chat on WhatsApp")}
            </button>
            <Link href="/contact" className="vl-btn vl-btn-line">
              {tc("Use the contact form")}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </div>
    </main>
  )
}
