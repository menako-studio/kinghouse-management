import { describe, it, expect } from "vitest"
import { readFileSync } from "fs"
import { isValidWhatsAppNumber as fromPhone, WHATSAPP_NUMBER_PATTERN } from "@/lib/validations/phone"
import { isValidWhatsAppNumber as fromIndex, OwnerLeadSchema } from "@/lib/validations"

const src = (file: string) => readFileSync(file, "utf8")
/** Value (non-type) imports of the zod-backed validations index. */
const valueImportsOfIndex = (code: string) =>
  [...code.matchAll(/^import\s+(?!type\b)\{[^}]*\}\s*from\s+"@\/lib\/validations"/gm)].map((m) => m[0])

describe("phone validation stays out of the zod bundle", () => {
  it("lib/validations/phone.ts does not import zod", () => {
    expect(src("lib/validations/phone.ts")).not.toMatch(/from\s+"zod"/)
  })

  it("the public lead forms import the phone helper, not the zod index", () => {
    for (const file of ["components/events/event-lead-form.tsx", "components/owner/owner-lead-form.tsx"]) {
      const code = src(file)
      expect(valueImportsOfIndex(code), file).toEqual([])
      expect(code, file).toMatch(/from "@\/lib\/validations\/phone"/)
    }
  })

  it("index re-exports the same helper and the schema still uses the pattern", () => {
    expect(fromIndex).toBe(fromPhone)
    for (const value of ["0812 3456 7890", "+62 812-3456-7890", " 081234567890 "]) {
      expect(fromPhone(value), value).toBe(true)
    }
    for (const value of ["", "0812", "abc12345678", "+62 812 3456 7890 1234 5678"]) {
      expect(fromPhone(value), value).toBe(false)
    }
    expect(WHATSAPP_NUMBER_PATTERN.test("08123456789")).toBe(true)
    const base = { target: "OWNER", name: "Budi", service: "undecided", propertyType: "villa", location: "Jakarta", units: 1, propertyStatus: "ota-live" }
    expect(OwnerLeadSchema.safeParse({ ...base, whatsapp: "0812 3456 7890" }).success).toBe(true)
    expect(OwnerLeadSchema.safeParse({ ...base, whatsapp: "0812" }).success).toBe(false)
  })
})

describe("booking channel modal", () => {
  const code = src("components/villas/booking-channel-modal.tsx")

  it("shows no fabricated urgency", () => {
    expect(code).not.toMatch(/High demand in this season|guests viewing right now/)
  })

  it("passes the chosen dates and guests to the WhatsApp message", () => {
    expect(code).toMatch(/stayWhatsAppMessage\(\s*\{[^}]*checkIn[^}]*checkOut[^}]*guests/)
  })
})

describe("overlays are native modal dialogs", () => {
  it("uses ModalDialog for every audited overlay", () => {
    for (const file of [
      "components/villas/booking-channel-modal.tsx",
      "components/bento/photo-lightbox-modal.tsx",
      "components/stay/qr-modal.tsx",
      "components/funnel/whatsapp-chooser.tsx",
      "components/events/event-lightbox.tsx",
    ]) {
      expect(src(file), file).toMatch(/<ModalDialog\s[\s\S]{0,200}?aria-labelledby=/)
    }
    expect(src("components/ui/modal-dialog.tsx")).toMatch(/showModal\(\)/)
  })
})

describe("focus indicators", () => {
  it("no translucent ring is the only focus indicator of a form control", () => {
    for (const file of ["components/ui/select.tsx", "components/ui/date-picker.tsx", "components/funnel/form-fields.tsx"]) {
      expect(src(file), file).not.toMatch(/ring-\[#8C7F5F\]\/40/)
    }
  })
})
