"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { FormError, HoneypotField } from "@/components/funnel/form-fields"
import { OWNER_PROPERTY_TYPES } from "@/lib/funnel/config"
import { buildWhatsAppUrl, ownerWhatsAppMessage } from "@/lib/funnel/whatsapp"
import { submitLead, type LeadErrorKey } from "@/lib/funnel/client"
import { isValidWhatsAppNumber } from "@/lib/validations/phone"
import { trackWhatsAppClick } from "@/lib/analytics"
import { useLocalization } from "@/lib/context/localization-context"
import type { OwnerLeadInput } from "@/lib/validations"

type PropertyType = OwnerLeadInput["propertyType"]

const INPUT =
  "h-14 w-full rounded-xl border border-white/25 bg-white/[0.07] px-4 text-base text-white placeholder:text-white/60 focus-visible:border-brand-gold-light focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-gold-light"

/** Closing owner lead form of the homepage. Same pipeline as the owner page form (submitLead, then /thanks). */
export function OwnerLead() {
  const router = useRouter()
  const { t, tc, language, localizeHref } = useLocalization()
  const [form, setForm] = useState({ name: "", whatsapp: "", location: "", propertyType: "villa" as PropertyType, website: "" })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorKey, setErrorKey] = useState<LeadErrorKey | null>(null)
  const [phoneTouched, setPhoneTouched] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const errors = {
    name: submitted && form.name.trim().length < 2 ? tc("Enter your name.") : null,
    wa: phoneTouched && !isValidWhatsAppNumber(form.whatsapp) ? t("whatsappInvalid") : null,
    location: submitted && form.location.trim().length < 2 ? tc("Enter the property's location.") : null,
  }
  const bad = (field: keyof typeof errors) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `home-owner-${field}-error` : undefined,
  })

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorKey(null)
    setPhoneTouched(true)
    setSubmitted(true)
    // Field ids in page order, so focus lands on the first problem.
    const firstInvalid = [
      form.name.trim().length < 2 && "home-owner-name",
      !isValidWhatsAppNumber(form.whatsapp) && "home-owner-wa",
      form.location.trim().length < 2 && "home-owner-location",
    ].find(Boolean)
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus()
      return
    }
    setIsSubmitting(true)
    const result = await submitLead(
      {
        target: "OWNER",
        name: form.name,
        whatsapp: form.whatsapp,
        service: "undecided",
        propertyType: form.propertyType,
        location: form.location,
        units: 1,
        propertyStatus: "not-listed" as const,
        website: form.website,
      },
      { language }
    )
    if (!result.ok) {
      setErrorKey(result.errorKey ?? "f.errorGeneric")
      setIsSubmitting(false)
      return
    }
    router.push(localizeHref("/thanks"))
  }

  const whatsappUrl = buildWhatsAppUrl("OWNER", ownerWhatsAppMessage({ service: "undecided" }, { t, language }))

  return (
    <section id="contact" className="scroll-mt-20 bg-brand-charcoal py-24 text-white lg:py-[7.5rem]">
      <div className="mx-auto grid max-w-[1240px] items-end gap-12 px-5 sm:px-12 lg:grid-cols-2 lg:gap-24">
        <div>
          <h2 className="mb-6 font-serif text-[2.75rem] font-medium leading-none tracking-tight text-balance sm:text-6xl lg:text-[clamp(3rem,5vw,4.5rem)]">
            {tc("Tell us about")} <em className="font-normal text-brand-gold-light">{tc("your property.")}</em>
          </h2>
          <p className="max-w-[46ch] text-white/80">
            {tc("A few details are enough to start. We reply on WhatsApp within one business hour and tell you honestly whether management fits.")}
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="relative grid gap-3.5 sm:grid-cols-2">
          <HoneypotField value={form.website} onChange={(v) => update("website", v)} />
          <label className="sr-only" htmlFor="home-owner-name">{t("f.field.name")}</label>
          <Input id="home-owner-name" {...bad("name")} required minLength={2} autoComplete="name" placeholder={t("f.field.name")} className={INPUT} value={form.name} onChange={(e) => update("name", e.target.value)} />
          <label className="sr-only" htmlFor="home-owner-wa">{t("f.field.whatsapp")}</label>
          <Input
            id="home-owner-wa"
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel"
            placeholder={t("f.field.whatsappPlaceholder")}
            {...bad("wa")}
            onBlur={() => form.whatsapp && setPhoneTouched(true)}
            className={INPUT}
            value={form.whatsapp}
            onChange={(e) => update("whatsapp", e.target.value)}
          />
          <label className="sr-only" htmlFor="home-owner-location">{t("f.owner.location")}</label>
          <Input id="home-owner-location" {...bad("location")} required minLength={2} autoComplete="address-level2" placeholder={t("f.owner.locationPlaceholder")} className={INPUT} value={form.location} onChange={(e) => update("location", e.target.value)} />
          <Select
            id="home-owner-type"
            aria-label={t("f.owner.propertyType")}
            value={form.propertyType}
            onChange={(e) => update("propertyType", e.target.value as PropertyType)}
            className={`${INPUT} cursor-pointer`}
          >
            {OWNER_PROPERTY_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`f.owner.type.${type}`)}
              </option>
            ))}
          </Select>

          {(["name", "wa", "location"] as const).map(
            (field) =>
              errors[field] && (
                <p key={field} id={`home-owner-${field}-error`} className="text-sm font-medium text-red-300 sm:col-span-2">
                  {errors[field]}
                </p>
              )
          )}

          <div className="sm:col-span-2">
            <FormError
              message={errorKey ? t(errorKey) : null}
              whatsapp={{ href: whatsappUrl, label: t("errorWhatsApp"), onClick: () => trackWhatsAppClick({ source: "owner_page", funnel: "owner", context: "form_error" }) }}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full bg-brand-gold-light px-7 text-[0.9375rem] font-semibold text-brand-charcoal transition-[background-color,transform] duration-300 hover:bg-[#E9D3A2] active:scale-[0.98] disabled:opacity-70 sm:col-span-2"
          >
            {isSubmitting ? t("f.sending") : tc("Send my details")}
            {!isSubmitting && <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />}
          </button>

          <p className="text-sm text-white/70 sm:col-span-2">
            {tc("Prefer to chat?")}{" "}
            <a
              href={whatsappUrl}
              data-wa-direct
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick({ source: "owner_page", funnel: "owner", context: "home_closing" })}
              className="inline-flex min-h-11 items-center font-semibold text-brand-gold-light underline underline-offset-4"
            >
              {tc("Open WhatsApp")}
            </a>
          </p>
        </form>
      </div>
    </section>
  )
}
