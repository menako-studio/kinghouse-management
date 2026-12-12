import { FAQ_CATEGORIES } from "@/lib/faq"
import { contentTranslator } from "@/lib/i18n/content"
import { type SiteLocale } from "@/lib/i18n/site"
import { serializeJsonLd } from "@/lib/security/json-ld"

/** FAQPage JSON-LD built from the same questions and answers the page shows. */
export function FaqSchema({ locale }: { locale: SiteLocale }) {
  const tx = contentTranslator(locale)
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_CATEGORIES.flatMap((cat) =>
      cat.items.map((item) => ({
        "@type": "Question",
        name: tx(item.question),
        acceptedAnswer: { "@type": "Answer", text: tx(item.answer) },
      }))
    ),
  }
  return <script id="faq-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
}
