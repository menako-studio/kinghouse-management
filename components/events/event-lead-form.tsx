"use client"

import { useId, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, Clock, MessageCircle, Plus } from "lucide-react"
import { Reveal } from "@/components/home/reveal"
import { Select } from "@/components/ui/select"
import { DatePicker, todayIso } from "@/components/ui/date-picker"
import { FormError, HoneypotField } from "@/components/funnel/form-fields"
import {
  EVENT_SPECIAL_NEEDS,
  EVENT_TYPES,
  EVENT_VENUES,
  EVENT_VENUE_RULES,
  type EventTypeId,
} from "@/lib/funnel/config"
import { buildWhatsAppUrl, eventWhatsAppMessage } from "@/lib/funnel/whatsapp"
import { submitLead, type LeadErrorKey } from "@/lib/funnel/client"
import { trackWhatsAppClick } from "@/lib/analytics"
import { isValidWhatsAppNumber } from "@/lib/validations/phone"
import { useLocalization } from "@/lib/context/localization-context"
import type { EventLeadInput } from "@/lib/validations"
import "@/components/villas/villa-catalog.css"
import "@/components/ui/accordion.css"
import "./events.css"

type SpecialNeed = EventLeadInput["specialNeeds"][number]

/** Upper bound of each group-size band; that number is what the lead stores. */
const GUEST_BANDS: [number, string][] = [
  [10, "Up to 10"],
  [20, "11 to 20"],
  [30, "21 to 30"],
  [40, "31 to 40"],
  [50, "41 to 50"],
]

/** 06:00 to 23:30 in half hours, for the start and end selects. */
const TIMES = Array.from({ length: 36 }, (_, i) => {
  const m = 360 + i * 30
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`
})

/** A radio or checkbox drawn as a pill; the input stays in the DOM for keyboard and screen-reader use. */
function Chip({ type = "checkbox", name, checked, onChange, children }: { type?: "radio" | "checkbox"; name?: string; checked: boolean; onChange: () => void; children: React.ReactNode }) {
  return (
    <label className="ev-chip">
      <input type={type} name={name} checked={checked} onChange={onChange} />
      {children}
    </label>
  )
}

/**
 * Funnel B2: one event form that asks what the quote depends on (type, date, headcount, contact) and keeps the rest
 * (backup date, hours, type-specific questions, notes) behind "More details", so the first reply can still be a price.
 */
export function EventLeadForm({ eventDate, onEventDateChange, defaultType = "wedding" }: { eventDate: string; onEventDateChange: (iso: string) => void; defaultType?: EventTypeId }) {
  const router = useRouter()
  const { t, tc, language, localizeHref } = useLocalization()
  const uid = useId()
  const [eventType, setEventType] = useState<EventTypeId>(defaultType)
  const [form, setForm] = useState({
    name: "",
    whatsapp: "",
    backupDate: "",
    startTime: "10:00",
    endTime: "16:00",
    guests: "30",
    specialNeeds: [] as SpecialNeed[],
    weddingSession: undefined as EventLeadInput["weddingSession"],
    ownVendor: undefined as boolean | undefined,
    earlyDecoration: undefined as boolean | undefined,
    shootPurpose: undefined as EventLeadInput["shootPurpose"],
    heavyEquipment: undefined as boolean | undefined,
    notes: "",
    website: "",
  })
  const [moreOpen, setMoreOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorKey, setErrorKey] = useState<LeadErrorKey | null>(null)
  const [phoneTouched, setPhoneTouched] = useState(false)
  // Checks the browser's own `required` cannot do (custom date picker, end after start); shown after a submit attempt.
  const [submitted, setSubmitted] = useState(false)
  const phoneError = phoneTouched && !isValidWhatsAppNumber(form.whatsapp) ? t("whatsappInvalid") : undefined
  const nameError = submitted && form.name.trim().length < 2 ? tc("Enter your name.") : undefined
  const dateError = submitted && !eventDate ? tc("Choose the event date.") : undefined
  const endError = submitted && form.endTime <= form.startTime ? t("f.ef.endBeforeStart") : undefined

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((prev) => ({ ...prev, [key]: value }))
  const toggleNeed = (need: SpecialNeed) =>
    update("specialNeeds", form.specialNeeds.includes(need) ? form.specialNeeds.filter((n) => n !== need) : [...form.specialNeeds, need])

  const yesNo = (name: string, value: boolean | undefined, onChange: (v: boolean) => void) => (
    <div className="ev-chips">
      <Chip type="radio" name={name} checked={value === true} onChange={() => onChange(true)}>{t("f.yes")}</Chip>
      <Chip type="radio" name={name} checked={value === false} onChange={() => onChange(false)}>{t("f.no")}</Chip>
    </div>
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setPhoneTouched(true)
    setSubmitted(true)
    // Field ids in page order, so focus lands on the first problem.
    const firstInvalid = [
      form.name.trim().length < 2 && "event-name",
      !isValidWhatsAppNumber(form.whatsapp) && "event-wa",
      !eventDate && "event-date",
      form.endTime <= form.startTime && "event-end",
    ].find(Boolean)
    if (firstInvalid) {
      if (firstInvalid === "event-end") setMoreOpen(true)
      // The panel is hidden until it opens, so wait a frame before focusing inside it.
      requestAnimationFrame(() => document.getElementById(firstInvalid)?.focus())
      return
    }
    setErrorKey(null)
    setIsSubmitting(true)

    const result = await submitLead(
      {
        target: "EVENT",
        name: form.name,
        whatsapp: form.whatsapp,
        eventType,
        eventDate,
        backupDate: form.backupDate,
        startTime: form.startTime,
        endTime: form.endTime,
        guests: Number(form.guests) || 1,
        property: EVENT_VENUES[0],
        specialNeeds: form.specialNeeds,
        // Only send the questions that belong to the chosen event type.
        weddingSession: eventType === "wedding" ? form.weddingSession : undefined,
        ownVendor: eventType !== "shooting" ? form.ownVendor : undefined,
        earlyDecoration: eventType === "wedding" ? form.earlyDecoration : undefined,
        shootPurpose: eventType === "shooting" ? form.shootPurpose : undefined,
        heavyEquipment: eventType === "shooting" ? form.heavyEquipment : undefined,
        notes: form.notes,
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

  const whatsappUrl = buildWhatsAppUrl(
    "EVENT",
    eventWhatsAppMessage(
      { eventType, propertyName: EVENT_VENUES[0], date: eventDate || undefined, guests: Number(form.guests) || undefined },
      { t, language }
    )
  )

  const moreId = `${uid}-more`

  return (
    <section id="event-form" className="ev-fm scroll-mt-20">
      <div className="vl-wrap ev-fm-g">
        <Reveal>
          <h2>{tc("Tell us about your event.")}</h2>
          <p className="ev-sub">{t("f.ef.subtitle")}</p>
          <dl className="ev-rules">
            {EVENT_VENUE_RULES.map((rule) => (
              <div key={rule.labelKey}>
                <dt>{t(rule.labelKey)}</dt>
                <dd>{t(rule.valueKey)}</dd>
              </div>
            ))}
          </dl>
          <p className="ev-hrs">
            <Clock aria-hidden="true" />
            {t("f.officeHours")}
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <form onSubmit={handleSubmit} noValidate className="ev-form" aria-label={tc("Event enquiry")}>
            <HoneypotField value={form.website} onChange={(v) => update("website", v)} />

            <fieldset>
              <legend>{t("f.ef.type")}</legend>
              <div className="ev-chips" role="radiogroup" aria-label={t("f.ef.type")}>
                {EVENT_TYPES.map((type) => (
                  <Chip key={type.id} type="radio" name="eventType" checked={eventType === type.id} onChange={() => setEventType(type.id)}>
                    {t(`f.evt.${type.id}.name`)}
                  </Chip>
                ))}
              </div>
            </fieldset>

            <div className="ev-row">
              <label className="ev-f">
                <span>{t("f.field.name")}</span>
                <input type="text" id="event-name" required minLength={2} aria-invalid={nameError ? true : undefined} aria-describedby={nameError ? "event-name-error" : undefined} autoComplete="name" placeholder={tc("Full name")} value={form.name} onChange={(e) => update("name", e.target.value)} />
                {nameError && <p id="event-name-error" className="ev-err">{nameError}</p>}
              </label>
              <label className="ev-f">
                <span>{t("f.field.whatsapp")}</span>
                <input
                  id="event-wa"
                  type="tel"
                  inputMode="tel"
                  required
                  aria-invalid={phoneError ? true : undefined}
                  aria-describedby={phoneError ? "event-wa-error" : undefined}
                  autoComplete="tel"
                  placeholder={t("f.field.whatsappPlaceholder")}
                  value={form.whatsapp}
                  onBlur={() => form.whatsapp && setPhoneTouched(true)}
                  onChange={(e) => update("whatsapp", e.target.value)}
                />
                {phoneError && <p id="event-wa-error" className="ev-err">{phoneError}</p>}
              </label>
            </div>

            <div className="ev-row">
              <div className="ev-f">
                <span id={`${uid}-d`}>{t("f.ef.date")}</span>
                <DatePicker
                  id="event-date"
                  required
                  min={todayIso()}
                  aria-labelledby={`${uid}-d`}
                  aria-describedby={dateError ? "event-date-error" : undefined}
                  className="vl-line"
                  value={eventDate}
                  placeholder={tc("Select a date")}
                  onChange={(e) => onEventDateChange(e.target.value)}
                />
                {dateError && <p id="event-date-error" className="ev-err">{dateError}</p>}
              </div>
              <div className="ev-f">
                <span id={`${uid}-g`}>{t(eventType === "shooting" ? "f.ef.crew" : "f.ef.guests")}</span>
                <Select aria-labelledby={`${uid}-g`} value={form.guests} onChange={(e) => update("guests", e.target.value)} className="vl-line">
                  {GUEST_BANDS.map(([n, label]) => (
                    <option key={n} value={n}>
                      {tc(label)}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="acc ev-more">
              <div className="acc-i" data-open={moreOpen}>
                <h3 className="acc-t">
                  <button type="button" className="acc-h" aria-expanded={moreOpen} aria-controls={moreId} onClick={() => setMoreOpen((o) => !o)}>
                    <span>
                      {tc("More details")} <i>{t("f.optional").toLowerCase()}</i>
                    </span>
                    <Plus aria-hidden="true" />
                  </button>
                </h3>
                <div id={moreId} role="region" className="acc-p" aria-label={tc("More details")}>
                  <div>
                    <div className="ev-more-b">
                      <div className="ev-f">
                        <span id={`${uid}-b`}>{t("f.ef.backupDate")}</span>
                        <DatePicker id="event-backup" min={eventDate || todayIso()} aria-labelledby={`${uid}-b`} className="vl-line" value={form.backupDate} placeholder={tc("Another date that could work")} onChange={(e) => update("backupDate", e.target.value)} />
                      </div>
                      <div className="ev-row">
                        <div className="ev-f">
                          <span id={`${uid}-s`}>{t("f.ef.start")}</span>
                          <Select id="event-start" aria-labelledby={`${uid}-s`} value={form.startTime} onChange={(e) => update("startTime", e.target.value)} className="vl-line">
                            {TIMES.map((x) => (
                              <option key={x} value={x}>{x}</option>
                            ))}
                          </Select>
                        </div>
                        <div className="ev-f">
                          <span id={`${uid}-e`}>{t("f.ef.end")}</span>
                          <Select id="event-end" aria-labelledby={`${uid}-e`} aria-describedby={endError ? "event-end-error" : undefined} value={form.endTime} onChange={(e) => update("endTime", e.target.value)} className="vl-line">
                            {TIMES.map((x) => (
                              <option key={x} value={x}>{x}</option>
                            ))}
                          </Select>
                        </div>
                      </div>
                      {endError && <p id="event-end-error" className="ev-err">{endError}</p>}

                      {/* Type-specific questions */}
                      {eventType === "wedding" && (
                        <>
                          <div>
                            <p className="ev-q">{t("f.ef.session")}</p>
                            <div className="ev-chips" role="radiogroup" aria-label={t("f.ef.session")}>
                              {(["akad", "resepsi", "keduanya"] as const).map((session) => (
                                <Chip key={session} type="radio" name="weddingSession" checked={form.weddingSession === session} onChange={() => update("weddingSession", session)}>
                                  {t(`f.ef.session.${session}`)}
                                </Chip>
                              ))}
                            </div>
                          </div>
                          <div>
                            <p className="ev-q">{t("f.ef.earlyDecoration")}</p>
                            {yesNo("earlyDecoration", form.earlyDecoration, (v) => update("earlyDecoration", v))}
                          </div>
                          <div>
                            <p className="ev-q">{t("f.ef.ownVendor")}</p>
                            {yesNo("ownVendor", form.ownVendor, (v) => update("ownVendor", v))}
                          </div>
                        </>
                      )}
                      {eventType === "gathering" && (
                        <div>
                          <p className="ev-q">{t("f.ef.ownCatering")}</p>
                          {yesNo("ownVendor", form.ownVendor, (v) => update("ownVendor", v))}
                        </div>
                      )}
                      {eventType === "shooting" && (
                        <>
                          <div>
                            <p className="ev-q">{t("f.ef.purpose")}</p>
                            <div className="ev-chips" role="radiogroup" aria-label={t("f.ef.purpose")}>
                              {(["komersial", "pribadi"] as const).map((purpose) => (
                                <Chip key={purpose} type="radio" name="shootPurpose" checked={form.shootPurpose === purpose} onChange={() => update("shootPurpose", purpose)}>
                                  {t(`f.ef.purpose.${purpose}`)}
                                </Chip>
                              ))}
                            </div>
                          </div>
                          <div>
                            <p className="ev-q">{t("f.ef.equipment")}</p>
                            {yesNo("heavyEquipment", form.heavyEquipment, (v) => update("heavyEquipment", v))}
                          </div>
                        </>
                      )}

                      <div>
                        <p className="ev-q">{t("f.ef.needs")}</p>
                        <div className="ev-chips" role="group" aria-label={t("f.ef.needs")}>
                          {EVENT_SPECIAL_NEEDS.map((need) => (
                            <Chip key={need} checked={form.specialNeeds.includes(need)} onChange={() => toggleNeed(need)}>
                              {t(`f.ef.need.${need}`)}
                            </Chip>
                          ))}
                        </div>
                      </div>

                      <label className="ev-f">
                        <span>{t("f.ef.notes")}</span>
                        <textarea rows={3} maxLength={500} placeholder={tc("Anything we should know")} value={form.notes} onChange={(e) => update("notes", e.target.value)} />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <FormError
              message={errorKey ? t(errorKey) : null}
              whatsapp={{ href: whatsappUrl, label: t("errorWhatsApp"), onClick: () => trackWhatsAppClick({ source: "event_page", funnel: "event", context: "form_error" }) }}
            />

            <button type="submit" disabled={isSubmitting} className="vl-btn vl-btn-dark ev-submit">
              {isSubmitting ? (
                t("f.sending")
              ) : (
                <>
                  {t("f.ef.submit")} <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </>
              )}
            </button>
            <a
              href={whatsappUrl}
              data-wa-direct
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick({ source: "event_page", funnel: "event", context: eventType })}
              className="ev-wa"
            >
              <MessageCircle aria-hidden="true" />
              {tc("Prefer to chat? Ask on WhatsApp")}
            </a>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
