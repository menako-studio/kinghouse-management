import { describe, it, expect } from "vitest"
import { readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"

const read = (file: string) => readFileSync(file, "utf8")

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sources(path)
    return /\.(tsx|ts)$/.test(name) ? [path] : []
  })
}
const ALL = ["app", "components", "lib"].flatMap(sources)

describe("Mobile drawer focus management", () => {
  const header = read("components/layout/header.tsx")
  it("moves focus into the drawer, keeps Tab inside it, and gives focus back to the toggle", () => {
    expect(header).toContain("hamburgerRef")
    expect(header).toMatch(/key [!=]== "Tab"/)
    expect(header).toContain("toggle?.focus()")
  })
  it("stops the page behind the open drawer from scrolling", () => {
    expect(header).toMatch(/document\.body\.style\.overflow\s*=\s*"hidden"/)
  })
})

describe("Dynamic messages are announced", () => {
  it("announces the dashboard toasts through an always-mounted live region", () => {
    const src = read("components/dashboard/notification-context.tsx")
    expect(src).toContain('aria-live="polite"')
    expect(src).not.toContain("if (toasts.length === 0) return null")
    expect(src).toContain('role={toast.type === "error" ? "alert" : "status"}')
  })
  it("announces the blog result count and the empty state", () => {
    const src = read("components/blog/blog-index-client.tsx")
    expect(src).toMatch(/role="status"[^>]*>\{filteredPosts\.length\} posts/)
  })
})

describe("Design tokens", () => {
  const css = read("app/globals.css")
  const tokens: Record<string, string> = {
    "--color-ink": "#222222",
    "--color-canvas": "#FAF8F5",
    "--color-mute": "#6B6B6B",
    "--color-bronze": "#75694B",
    "--color-hairline": "#EBEBEB",
    "--color-brand-gold-light": "#DFC58E",
    "--color-nakula-khaki-dark": "#776B4E",
  }
  it("defines the recurring colours once, in @theme", () => {
    for (const [name, hex] of Object.entries(tokens)) {
      expect(css, name).toMatch(new RegExp(`${name}:\\s*${hex}`, "i"))
    }
  })

  const retired = ["222225", "222222", "E8E4DC", "FAF8F5", "717171", "6B6862", "B8934C", "75694B", "231F1A", "EBEBEB", "DFC58E", "776B4E", "5C5347", "CBBEA0"]
  const utility = "(?:text|bg|border(?:-[trblxy])?|ring|fill|stroke|from|via|to|placeholder|decoration|outline|divide|caret|accent)"
  it("leaves no arbitrary-hex utility for those colours in the code", () => {
    const re = new RegExp(`${utility}-\\[#(?:${retired.join("|")})\\]`, "i")
    const offenders = ALL.filter((f) => re.test(read(f)))
    expect(offenders).toEqual([])
  })
  it("never puts the #B8934C gold on body text (2.87:1 on white)", () => {
    const re = /(?<!icon-)\btext-\[#B8934C\]/i
    expect(ALL.filter((f) => re.test(read(f)))).toEqual([])
  })
})

describe("Dashboard accessibility", () => {
  const D = "app/(site)/dashboard"
  it("lightens the sidebar section labels (#757576 on #19191b was 3.8:1)", () => {
    expect(read("components/dashboard/sidebar.tsx")).not.toContain("text-white/40")
  })
  it("uses -700 shades for coloured text and badges (emerald/amber -600 failed 3.2-3.7:1)", () => {
    for (const f of [`${D}/seo/page.tsx`, `${D}/blog/page.tsx`, `${D}/pricing/page.tsx`, "components/dashboard/seo-editor.tsx"]) {
      const src = read(f)
      expect(src, f).not.toMatch(/text-(emerald|amber)-600/)
      expect(src, f).not.toMatch(/bg-(emerald|amber)-600 text-white/)
    }
  })
  it("names every settings and SEO field", () => {
    const settings = read(`${D}/settings/page.tsx`)
    expect(settings.match(/htmlFor=/g)?.length).toBeGreaterThanOrEqual(3)
    const seo = read("components/dashboard/seo-editor.tsx")
    expect(seo.match(/htmlFor=/g)?.length).toBeGreaterThanOrEqual(4)
  })
  it("names the read-only iCal fields and the blog category filter", () => {
    expect(read(`${D}/properties/page.tsx`)).toContain("aria-label={`Tautan iCal ${villa.name}`}")
    expect(read(`${D}/blog/page.tsx`)).toContain('aria-label="Filter kategori"')
  })
})
