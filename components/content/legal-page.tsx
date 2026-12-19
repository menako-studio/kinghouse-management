import type { ReactNode } from "react"
import { ArrowRight } from "lucide-react"
import Link from "@/components/ui/localized-link"
import "@/components/villas/villa-catalog.css"
import "./content.css"
import "./support.css"

export interface LegalSection {
  title: string
  body: ReactNode
}

/** Privacy and Terms share this layout: title, a sections list that jumps to each part, and the numbered text. */
export function LegalPage({
  title,
  updated,
  sections,
  otherHref,
  otherLabel,
}: {
  title: string
  updated: string
  sections: LegalSection[]
  otherHref: string
  otherLabel: string
}) {
  return (
    <main className="vl ct">
      <div className="vl-wrap">
        <p className="vl-crumb cs-crumb">
          <Link href="/">Home</Link> / {title}
        </p>
        <header className="cs-lh">
          <h1>{title}.</h1>
          <p className="ct-lead">
            Last updated {updated}, and in effect from that date. PT Kreasi Usman Gosse, doing business as Kinghouse Management.
          </p>
        </header>
        <div className="cs-legal">
          <nav className="cs-toc" aria-label="Sections">
            <h2>Sections</h2>
            <ol>
              {sections.map((s, i) => (
                <li key={s.title}>
                  <a href={`#section-${i + 1}`}>{s.title}</a>
                </li>
              ))}
            </ol>
            <Link href={otherHref} className="vl-link">
              {otherLabel}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </nav>
          <article className="cs-prose cs-doc">
            {sections.map((s, i) => (
              <section key={s.title} id={`section-${i + 1}`}>
                <h2>
                  <span>{i + 1}</span>
                  {s.title}
                </h2>
                {s.body}
              </section>
            ))}
          </article>
        </div>
      </div>
    </main>
  )
}
