import * as React from "react"
import { cn } from "@/lib/utils"

export const selectClassName =
  "flex h-12 w-full rounded-lg border border-[#D9D3C7] bg-white px-3.5 py-2 text-base text-[#222222] focus:border-[#222222] focus:outline-none cursor-pointer"

export const textareaClassName =
  "flex min-h-[96px] w-full rounded-lg border border-[#D9D3C7] bg-white px-3.5 py-2.5 text-base text-[#222222] placeholder:text-[#999999] focus-visible:border-[#222222] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#222222]"

interface FieldProps {
  label: string
  /** id of the input this label belongs to; omit for a group of chips (renders a fieldset) */
  htmlFor?: string
  required?: boolean
  hint?: string
  /** Field-level message; shown under the input and tied to it through `${htmlFor}-error` (set aria-describedby there). */
  error?: string
  className?: string
  children: React.ReactNode
}

export function Field({ label, htmlFor, required, hint, error, className, children }: FieldProps) {
  const text = (
    <>
      {label}
      {required && <span className="text-[#75694B]"> *</span>}
    </>
  )
  const labelClass = "block text-sm font-semibold text-[#222222]"
  const hintEl = (
    <>
      {error && (
        <p id={htmlFor ? `${htmlFor}-error` : undefined} className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      {hint && <p className="text-sm text-[#5C5347]">{hint}</p>}
    </>
  )
  if (!htmlFor) {
    return (
      <fieldset className={cn("space-y-1.5", className)}>
        <legend className={cn(labelClass, "mb-1.5")}>{text}</legend>
        {children}
        {hintEl}
      </fieldset>
    )
  }

  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className={labelClass}>
        {text}
      </label>
      {children}
      {hintEl}
    </div>
  )
}

interface ChoiceChipProps {
  checked: boolean
  onChange: () => void
  label: string
  type?: "checkbox" | "radio"
  name?: string
}

/** Pill-style checkbox / radio used for yes-no and multi-select questions. */
export function ChoiceChip({ checked, onChange, label, type = "checkbox", name }: ChoiceChipProps) {
  return (
    <label
      className={cn(
        "inline-flex cursor-pointer select-none items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors",
        "focus-within:ring-2 focus-within:ring-[#8C7F5F]/40",
        checked
          ? "border-[#776B4E] bg-[#776B4E] text-white"
          : "border-[#E8E4DC] bg-white text-[#222222] hover:border-[#8C7F5F]"
      )}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} className="sr-only" />
      {label}
    </label>
  )
}

/** Hidden honeypot input — bots fill it, people never see it. */
export function HoneypotField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Website
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  )
}

export function FormError({
  message,
  whatsapp,
}: {
  message: string | null
  /** Fallback channel shown with the message, so a failed send is never a dead end. */
  whatsapp?: { href: string; label: string; onClick?: () => void }
}) {
  if (!message) return null
  return (
    <div role="alert" className="space-y-1 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
      <p>{message}</p>
      {whatsapp && (
        <a
          href={whatsapp.href}
          data-wa-direct
          target="_blank"
          rel="noopener noreferrer"
          onClick={whatsapp.onClick}
          className="inline-flex min-h-11 items-center font-semibold text-red-900 underline underline-offset-2 hover:text-red-950"
        >
          {whatsapp.label}
        </a>
      )}
    </div>
  )
}
