"use client"

import { useState } from "react"
import Image from "next/image"
import { ArrowRight, MessageCircle, Star } from "lucide-react"
import Link from "@/components/ui/localized-link"
import { Reveal } from "@/components/home/reveal"
import { Select } from "@/components/ui/select"
import { trackEvent, trackWhatsAppClick, trackEmailClick } from "@/lib/analytics"
import { WA_OWNER_NUMBER } from "@/lib/funnel/config"
import { useWhatsAppChooser } from "@/components/funnel/whatsapp-chooser"
import { contactWhatsAppUrl } from "@/lib/funnel/whatsapp"
import { useLocalization } from "@/lib/context/localization-context"
import { SITE_RATING } from "@/lib/constants"
import "@/components/villas/villa-catalog.css"
import "@/components/content/content.css"

const AIRBNB_PROFILE = "https://www.airbnb.com/users/profile/1470743715397835749?previous_page_name=PdpHomeMarketplace"
const MAPS_URL = "https://maps.google.com/?q=18+Office+Park+Building+Jl.+TB+Simatupang+Kav.+18+Jakarta+Selatan+12520"
const EMAIL = "info@kinghousemanagement.com"
const OWNER_TEXT = "Hello Kinghouse, I own a property and would like to discuss housekeeping, co-hosting or full management."

type Field = "name" | "email" | "message"

export default function ContactPage() {
  const { tc } = useLocalization()
  const { open: openChooser } = useWhatsAppChooser()
  // The chat link the form opened; set means the form was submitted.
  const [waUrl, setWaUrl] = useState<string | null>(null)
  const [formData, setFormData] = useState({ name: "", email: "", subject: "Owner Asset Management", message: "" })
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})

  const update = (key: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
    if (key in errors) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  // There is no contact inbox: the message goes to the topic's WhatsApp line, where the visitor presses Send.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Our own messages instead of the browser's bubbles; focus lands on the first problem.
    const next: Partial<Record<Field, string>> = {}
    if (!formData.name.trim()) next.name = tc("Enter your name.")
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) next.email = tc("Enter a valid email address.")
    if (!formData.message.trim()) next.message = tc("Write a short message.")
    setErrors(next)
    const first = (["name", "email", "message"] as const).find((k) => next[k])
    if (first) {
      document.getElementById(`contact-${first}`)?.focus()
      return
    }
    // No name or email in analytics (Google forbids PII); the topic is enough for the funnel.
    trackEvent("contact_form_submit", {
      event_category: "Lead Generation",
      event_label: formData.subject,
      inquiry_subject: formData.subject,
    })
    const url = contactWhatsAppUrl(formData, tc)
    window.open(url, "_blank", "noopener,noreferrer")
    setWaUrl(url)
  }

  const err = (k: Field) => errors[k]
  const bad = (k: Field) => ({
    id: `contact-${k}`,
    "aria-invalid": err(k) ? true : undefined,
    "aria-describedby": err(k) ? `contact-${k}-error` : undefined,
  })
  const fieldError = (k: Field) =>
    err(k) ? (
      <p id={`contact-${k}-error`} className="ct-err">
        {err(k)}
      </p>
    ) : null

  return (
    <main className="vl ct">
      <div className="vl-wrap">
        <p className="vl-crumb" style={{ paddingTop: 34, marginBottom: 0 }}>
          <Link href="/">{tc("Home")}</Link> / {tc("Contact")}
        </p>

        <section className="ct-ct">
          <figure className="ct-ct-img">
            <span>
              <Image
                src="/properties/versatile-house/new/gate.jpg"
                alt={tc("The front gate at Versatile House, Jagakarsa")}
                fill
                priority
                sizes="(max-width: 1000px) 100vw, 480px"
              />
            </span>
            <a href={AIRBNB_PROFILE} target="_blank" rel="noopener noreferrer">
              <Star aria-hidden="true" />
              {tc("Airbnb Superhost profile")}
              <span>{tc("{value} rating", { value: SITE_RATING.value.toFixed(1) })}</span>
            </a>
          </figure>

          <div className="ct-form">
            <h1>{tc("Get in touch with Kinghouse.")}</h1>
            <p className="ct-lead">{tc("Tell us who you are and what you need. We answer every request within 24 hours.")}</p>

            {waUrl ? (
              <div className="ct-ok" role="status">
                <h2>{tc("Your message is ready in WhatsApp.")}</h2>
                <p>{tc("If WhatsApp did not open, use the button below. We reply within 24 hours, Monday to Friday 08:00 to 18:00 WIB.")}</p>
                <div className="ct-actions">
                  <a href={waUrl} target="_blank" rel="noopener noreferrer" className="vl-btn vl-btn-dark">
                    {tc("Open WhatsApp again")}
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </a>
                  <button type="button" className="vl-link" onClick={() => setWaUrl(null)}>
                    {tc("Write another message")}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="ct-f">
                <div className="ct-two">
                  <div className="ct-fld">
                    <label htmlFor="contact-name">
                      <span>{tc("Full name")}</span>
                    </label>
                    <input {...bad("name")} autoComplete="name" required placeholder={tc("Your name")} value={formData.name} onChange={(e) => update("name", e.target.value)} />
                    {fieldError("name")}
                  </div>
                  <div className="ct-fld">
                    <label htmlFor="contact-email">
                      <span>{tc("Email")}</span>
                    </label>
                    <input {...bad("email")} type="email" autoComplete="email" required placeholder="you@example.com" value={formData.email} onChange={(e) => update("email", e.target.value)} />
                    {fieldError("email")}
                  </div>
                </div>

                <div className="ct-fld">
                  <span id="contact-topic-label">{tc("What is this about?")}</span>
                  <Select aria-labelledby="contact-topic-label" value={formData.subject} onChange={(e) => update("subject", e.target.value)} className="vl-line">
                    <option value="Owner Asset Management">{tc("Owner asset management")}</option>
                    <option value="Guest Reservation Inquiry">{tc("Guest reservation")}</option>
                    <option value="Architectural Partnership">{tc("Architectural partnership")}</option>
                    <option value="General Question">{tc("General question")}</option>
                  </Select>
                </div>

                <div className="ct-fld">
                  <label htmlFor="contact-message">
                    <span>{tc("Message")}</span>
                  </label>
                  <textarea {...bad("message")} rows={4} required placeholder={tc("A few lines about your property, dates or question")} value={formData.message} onChange={(e) => update("message", e.target.value)} />
                  {fieldError("message")}
                </div>

                <p className="ct-to">
                  <MessageCircle aria-hidden="true" />
                  <span>
                    <b>{tc("Your message continues in WhatsApp.")}</b> {tc("We open it ready to send, so you only tap send. We do not keep a separate inbox.")}
                  </span>
                </p>
                <button type="submit" className="vl-btn vl-btn-dark ct-send">
                  {tc("Continue in WhatsApp")}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </section>
      </div>

      <section className="ct-ch">
        <div className="vl-wrap">
          <Reveal>
            <h2>{tc("Or reach us directly.")}</h2>
          </Reveal>
          <div className="ct-rows">
            <Reveal className="ct-row">
              <div>
                <h3>{tc("Guests staying or booking")}</h3>
                <p>{tc("WhatsApp, answered around the clock while you are staying with us.")}</p>
              </div>
              <div>
                <p className="ct-big">+62 852-8867-9300</p>
                <button type="button" className="vl-link" onClick={() => openChooser({ source: "contact_page", context: "instant_concierge" })}>
                  {tc("Chat on WhatsApp")}
                </button>
              </div>
            </Reveal>
            <Reveal className="ct-row">
              <div>
                <h3>{tc("Property owners")}</h3>
                <p>{tc("The owner desk for proposals, fees and onboarding. Weekdays, 08:00 to 18:00 WIB.")}</p>
              </div>
              <div>
                <p className="ct-big">+62 821-2393-3218</p>
                <a
                  href={`https://wa.me/${WA_OWNER_NUMBER}?text=${encodeURIComponent(OWNER_TEXT)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick({ source: "contact_page", funnel: "owner", context: "owner_desk" })}
                  className="vl-link"
                >
                  {tc("Call or message the owner desk")}
                </a>
              </div>
            </Reveal>
            <Reveal className="ct-row">
              <div>
                <h3>{tc("Email")}</h3>
                <p>{tc("For documents, invoices and anything long.")}</p>
              </div>
              <div>
                <p className="ct-big">{EMAIL}</p>
                <a href={`mailto:${EMAIL}`} onClick={() => trackEmailClick({ source: "contact_page", email: EMAIL })} className="vl-link">
                  {tc("Write an email")}
                </a>
              </div>
            </Reveal>
            <Reveal className="ct-row">
              <div>
                <h3>{tc("Head office")}</h3>
                <p>{tc("PT Kreasi Usman Gosse. Open Monday to Friday, 08:00 to 18:00 WIB. Please message first.")}</p>
              </div>
              <div>
                <p className="ct-addr">
                  18 Office Park Building, 21st Floor, Unit C
                  <br />
                  Jl. TB Simatupang Kav. 18, Jakarta Selatan 12520
                </p>
                <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="vl-link">
                  {tc("Open in Google Maps")}
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  )
}
