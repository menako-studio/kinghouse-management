"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, MessageCircle } from "lucide-react"
import Link from "@/components/ui/localized-link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FormError, HoneypotField } from "@/components/funnel/form-fields"
import {
  OWNER_PROPERTY_TYPES,
  OWNER_SERVICE_CHOICES,
  type OwnerServiceChoice,
} from "@/lib/funnel/config"
import { buildWhatsAppUrl, ownerWhatsAppMessage } from "@/lib/funnel/whatsapp"
import { submitLead, type LeadErrorKey } from "@/lib/funnel/client"
import { isValidWhatsAppNumber } from "@/lib/validations/phone"
import { trackWhatsAppClick } from "@/lib/analytics"
import { useLocalization } from "@/lib/context/localization-context"
import type { OwnerLeadInput } from "@/lib/validations"
import { useOwnerService } from "./owner-service-context"
import { Select } from "@/components/ui/select"
import { Reveal } from "@/components/home/reveal"
import { cn } from "@/lib/utils"

type PropertyType = OwnerLeadInput["propertyType"]

/**
 * Funnel A step 3 — owner qualification form (5 fields, so it is not abandoned).
 * Sends the lead tagged OWNER + service, then continues on /thanks.
 */
export function OwnerLeadForm({ source = "owner_page" }: { source?: "owner_page" | "management_inquiry" }) {
  const router = useRouter()
  const { t, tc, language, localizeHref } = useLocalization()
  const { service, setService } = useOwnerService()
  const [form, setForm] = useState({
    name: "",
    whatsapp: "",
    propertyType: "villa" as PropertyType,
    location: "",
    units: "1",
    website: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorKey, setErrorKey] = useState<LeadErrorKey | null>(null)
  const [phoneTouched, setPhoneTouched] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const phoneError = phoneTouched && !isValidWhatsAppNumber(form.whatsapp) ? t("whatsappInvalid") : undefined
  const nameError = submitted && form.name.trim().length < 2 ? tc("Enter your name.") : undefined
  const locationError = submitted && form.location.trim().length < 2 ? tc("Enter the property's location.") : undefined

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorKey(null)
    setPhoneTouched(true)
    setSubmitted(true)
    // Field ids in page order, so focus lands on the first problem.
    const firstInvalid = [
      form.name.trim().length < 2 && "owner-name",
      !isValidWhatsAppNumber(form.whatsapp) && "owner-wa",
      form.location.trim().length < 2 && "owner-location",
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
        service,
        propertyType: form.propertyType,
        location: form.location,
        units: Number(form.units) || 1,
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

  const whatsappUrl = buildWhatsAppUrl("OWNER", ownerWhatsAppMessage({ service }, { t, language }))

  const stepUnits = (delta: number) => update("units", String(Math.min(500, Math.max(1, (Number(form.units) || 1) + delta))))

  const light =
    "min-h-[3.25rem] w-full rounded-xl border border-[#d9d2c3] bg-white px-4 text-[1.0625rem] font-medium text-brand-charcoal placeholder:text-[#8a8173] hover:border-bronze focus-visible:border-brand-brass focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-brass"

  return (
    <section id="owner-form" className="scroll-mt-24 bg-brand-charcoal py-24 text-white lg:py-[7.5rem]">
      <div className="mx-auto grid max-w-[1240px] items-start gap-12 px-5 grid-cols-[minmax(0,1fr)] sm:px-12 lg:grid-cols-[5fr_6fr] lg:gap-[5.5rem]">
        <Reveal>
          <h2 className="mb-[1.375rem] font-serif text-[2.75rem] font-medium leading-none tracking-tight text-balance sm:text-6xl lg:text-[clamp(2.875rem,5vw,4.75rem)]">
            {tc("Get a free")} <em className="font-normal text-brand-gold-light">{tc("proposal.")}</em>
          </h2>
          <p className="mb-11 max-w-[46ch] text-white/80">
            {tc("Tell us about the property. We reply on WhatsApp and say honestly whether management fits.")}
          </p>
          <ol className="grid border-t border-white/20">
            {[
              ["We reply within one business hour", "Mon–Fri, 08:00–18:00 WIB, on the WhatsApp number you give."],
              ["We review your property", "You get a projection based on your area, size and nightly rate."],
              ["You decide", "Your details stay confidential and nothing starts without your yes."],
            ].map(([title, text], i) => (
              <li key={title} className="flex gap-5 border-b border-white/20 py-6">
                <span
                  aria-hidden="true"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-brand-gold-light/55 text-[0.9375rem] font-semibold text-brand-gold-light"
                >
                  {i + 1}
                </span>
                <div>
                  <strong className="mb-1 block text-lg font-semibold">{tc(title)}</strong>
                  <span className="text-base text-white/75">{tc(text)}</span>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal delay={0.1}>
          <form
            onSubmit={handleSubmit}
            noValidate
            className="relative grid gap-[1.375rem] rounded-[26px] bg-brand-bone p-6 text-brand-charcoal shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)] sm:p-10"
          >
            <h3 className="font-serif text-[1.875rem] font-medium leading-none sm:text-4xl">{tc("Your property")}</h3>
            <HoneypotField value={form.website} onChange={(v) => update("website", v)} />

            <div className="grid gap-[1.125rem] sm:grid-cols-2">
              <Field label={t("f.field.name")} htmlFor="owner-name" required error={nameError}>
                <Input
                  id="owner-name"
                  required
                  minLength={2}
                  aria-invalid={nameError ? true : undefined}
                  aria-describedby={nameError ? "owner-name-error" : undefined}
                  autoComplete="name"
                  className={light}
                  placeholder={tc("Your name")}
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                />
              </Field>
              <Field label={t("f.field.whatsapp")} htmlFor="owner-wa" required error={phoneError}>
                <Input
                  id="owner-wa"
                  type="tel"
                  inputMode="tel"
                  required
                  aria-invalid={phoneError ? true : undefined}
                  aria-describedby={phoneError ? "owner-wa-error" : undefined}
                  onBlur={() => form.whatsapp && setPhoneTouched(true)}
                  autoComplete="tel"
                  className={light}
                  placeholder={t("f.field.whatsappPlaceholder")}
                  value={form.whatsapp}
                  onChange={(e) => update("whatsapp", e.target.value)}
                />
              </Field>
            </div>

            <div className="grid gap-[1.125rem] sm:grid-cols-2">
              <Field label={t("f.owner.propertyType")} htmlFor="owner-type">
                <Select
                  id="owner-type"
                  value={form.propertyType}
                  onChange={(e) => update("propertyType", e.target.value as PropertyType)}
                  className={light}
                >
                  {OWNER_PROPERTY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {t(`f.owner.type.${type}`)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={t("f.owner.location")} htmlFor="owner-location" required error={locationError}>
                <Input
                  id="owner-location"
                  required
                  minLength={2}
                  aria-invalid={locationError ? true : undefined}
                  aria-describedby={locationError ? "owner-location-error" : undefined}
                  autoComplete="address-level2"
                  className={light}
                  placeholder={t("f.owner.locationPlaceholder")}
                  value={form.location}
                  onChange={(e) => update("location", e.target.value)}
                />
              </Field>
            </div>

            <Field label={tc("How many units?")}>
              <div className="inline-flex items-center rounded-xl border border-[#d9d2c3] bg-white" role="group">
                <button
                  type="button"
                  aria-label={tc("Fewer units")}
                  disabled={Number(form.units) <= 1}
                  onClick={() => stepUnits(-1)}
                  className="h-[3.25rem] w-[3.25rem] cursor-pointer rounded-xl text-2xl hover:bg-brand-brass-tint disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>
                <output aria-live="polite" className="min-w-12 text-center text-lg font-semibold">
                  {form.units}
                </output>
                <button
                  type="button"
                  aria-label={tc("More units")}
                  onClick={() => stepUnits(1)}
                  className="h-[3.25rem] w-[3.25rem] cursor-pointer rounded-xl text-2xl hover:bg-brand-brass-tint"
                >
                  +
                </button>
              </div>
            </Field>

            {/* Pre-filled by the levels and the calculator above, but editable so the lead is tagged with what the owner wants. */}
            <Field label={t("f.owner.service")}>
              <div className="flex flex-wrap gap-2.5" role="radiogroup">
                {OWNER_SERVICE_CHOICES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={service === s.id}
                    onClick={() => setService(s.id as OwnerServiceChoice)}
                    className={cn(
                      "min-h-[2.875rem] flex-1 cursor-pointer rounded-full border px-[1.125rem] text-[0.9375rem] font-medium transition-colors sm:flex-none",
                      service === s.id
                        ? "border-brand-charcoal bg-brand-charcoal text-white"
                        : "border-[#d9d2c3] bg-white hover:border-bronze"
                    )}
                  >
                    {t(s.labelKey)}
                  </button>
                ))}
              </div>
            </Field>

            <FormError
              message={errorKey ? t(errorKey) : null}
              whatsapp={{ href: whatsappUrl, label: t("errorWhatsApp"), onClick: () => trackWhatsAppClick({ source, funnel: "owner", context: "form_error" }) }}
            />

            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="mt-1 h-auto min-h-14 w-full rounded-full bg-brand-charcoal py-[1.1875rem] text-[0.9375rem] font-semibold text-white hover:bg-brand-brass"
            >
              {isSubmitting ? (
                t("f.sending")
              ) : (
                <span className="flex items-center justify-center gap-2.5">
                  {tc("Send my details")} <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
              )}
            </Button>

            <div className="flex items-center gap-3.5 text-sm text-brand-warm-stone before:h-px before:flex-1 before:bg-[#d9d2c3] after:h-px after:flex-1 after:bg-[#d9d2c3]">
              <a
                href={whatsappUrl}
                data-wa-direct
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick({ source, funnel: "owner", context: service })}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#25D366]/45 bg-[#F0FDF4] px-5 text-[0.9375rem] font-semibold text-[#15803D] hover:bg-[#DCFCE7]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" /> {tc("Chat on WhatsApp")}
              </a>
            </div>
            <p className="text-center text-sm text-brand-warm-stone">
              {t("f.privacyNote")}{" "}
              <Link href="/privacy" className="font-semibold underline underline-offset-[3px]">
                {t("f.privacyLink")}
              </Link>
            </p>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
