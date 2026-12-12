// Zod-free so client forms can validate a phone number without bundling zod.

/** WhatsApp number as accepted by the lead forms: optional +, digits, spaces and dashes (8–20 characters). */
export const WHATSAPP_NUMBER_PATTERN = /^\+?[0-9][0-9\s-]{7,19}$/

export function isValidWhatsAppNumber(value: string): boolean {
  return WHATSAPP_NUMBER_PATTERN.test(value.trim())
}
