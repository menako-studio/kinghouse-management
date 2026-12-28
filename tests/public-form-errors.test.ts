import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { blocksFloatingButton } from "@/components/ui/floating-whatsapp"

// The browser's own validation bubbles use the browser's language, not the page's.
it("every public form shows its own error messages", () => {
  const files = execFileSync("git", ["ls-files", "app/(site)/contact", "components"], { encoding: "utf8" })
    .split("\n")
    .filter((f) => f.endsWith(".tsx") && !f.includes("dashboard"))
  const native = files.filter((f) => {
    const src = readFileSync(f, "utf8")
    return /<form\b/.test(src) && /^\s*required$|\srequired\s/m.test(src) && !/<form\b[^>]*noValidate/.test(src.replace(/=>/g, ""))
  })
  expect(native).toEqual([])
})

describe("floating WhatsApp button", () => {
  const el = (tag: string, height: number, inForm = false) =>
    ({
      closest: (sel: string) => (sel.split(",").some((s) => s.trim() === (inForm ? "form" : tag)) ? { getBoundingClientRect: () => ({ height }) } : null),
    }) as unknown as Element

  it("steps aside for forms and button-sized controls", () => {
    expect(blocksFloatingButton(el("input", 48, true))).toBe(true)
    expect(blocksFloatingButton(el("a", 56))).toBe(true)
    expect(blocksFloatingButton(el("button", 44))).toBe(true)
  })

  it("stays put over text links, photo cards and plain content", () => {
    expect(blocksFloatingButton(el("a", 22))).toBe(false)
    expect(blocksFloatingButton(el("a", 320))).toBe(false)
    expect(blocksFloatingButton(el("p", 60))).toBe(false)
  })
})
