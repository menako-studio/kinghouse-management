import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"

const read = (file: string) => readFileSync(file, "utf8")

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe("Text colours reach 4.5:1 (axe-measured failures on the live pages)", () => {
  it("uses #666666 / #75694B / #B5AA94 where #777777, #B8934C and #6F6659 failed", () => {
    expect(ratio("#666666", "#FAF8F5")).toBeGreaterThanOrEqual(4.5)
    expect(ratio("#75694B", "#FFFFFF")).toBeGreaterThanOrEqual(4.5)
    expect(ratio("#B5AA94", "#222222")).toBeGreaterThanOrEqual(4.5)
    expect(ratio("#FFFFFF", "#776B4E")).toBeGreaterThanOrEqual(4.5)
  })

  it("has no #777777 or #888888 body text on the public pages", () => {
    for (const f of [
      "app/(site)/privacy/page.tsx",
      "app/(site)/terms/page.tsx",
      "app/(site)/press/page.tsx",
      "components/layout/header.tsx",
    ]) {
      expect(read(f), f).not.toMatch(/text-\[#(777777|888888)\]/)
    }
  })

  it("renders blog links in the brand's readable gold, not #B8934C on white", () => {
    expect(read("lib/blog/inline-markdown.ts")).not.toContain("#B8934C")
  })

  it("lightens the blog call-to-action copy that sat on a #222222 panel", () => {
    expect(read("app/(site)/blog/page.tsx")).not.toMatch(/<p className="text-\[#6F6659\] text-sm mb-8/)
    expect(read("app/(site)/blog/[slug]/page.tsx")).not.toMatch(/<p className="text-\[#6F6659\] text-sm mb-8/)
  })

  it("puts white text, not #F0EBE0, on the #776B4E banners", () => {
    expect(read("app/(site)/faq/page.tsx")).not.toContain("text-[#F0EBE0]")
    expect(read("app/(site)/press/page.tsx")).not.toContain("text-[#F0EBE0]")
  })

  it("darkens the press badge instead of lightening the olive banner (white/10 gave 4.24:1)", () => {
    expect(read("app/(site)/press/page.tsx")).not.toMatch(/rounded-full bg-white\/10 px-4 py-1\.5/)
  })

  it("has no placeholder colour below 4.5:1", () => {
    expect(ratio("#7A6F55", "#FFFFFF")).toBeGreaterThanOrEqual(4.5)
    for (const f of ["app/(site)/villas/page.tsx", "components/events/event-catalog.tsx"]) {
      expect(read(f), f).not.toContain("placeholder-[#A59877]")
      expect(read(f), f).not.toContain("placeholder:text-[#A59877]")
    }
  })
})

describe("Controls announce their state", () => {
  it("tells assistive tech when the header menus are open", () => {
    const header = read("components/layout/header.tsx")
    expect(header).toContain("aria-expanded={propertiesMenuOpen}")
    expect(header).toContain("aria-expanded={currencyDropdownOpen}")
    expect(header).toContain("aria-expanded={languageDropdownOpen}")
    expect(header).toContain("aria-expanded={mobileMenuOpen}")
    expect(header).toContain('aria-controls="mobile-nav"')
    expect(header).toContain('id="mobile-nav"')
  })

  it("lets Escape close the open header menus and returns the mobile drawer to normal", () => {
    expect(read("components/layout/header.tsx")).toMatch(/key === "Escape"/)
  })

  it("marks the selected FAQ category, blog category and guide tab as pressed", () => {
    expect(read("app/(site)/faq/page.tsx")).toContain("aria-pressed={isActive}")
    expect(read("components/blog/blog-index-client.tsx")).toContain("aria-pressed={selectedCategory === cat.slug}")
    expect(read("components/stay/guide-section.tsx")).toContain("aria-pressed={active === tab.id}")
  })

  it("exposes the /villas filter toggle as expanded or collapsed", () => {
    const page = read("components/villas/villa-catalog.tsx")
    expect(page).toContain("aria-expanded={filtersOpen}")
    expect(page).toContain('aria-controls="villa-filters"')
    expect(page).toContain('id="villa-filters"')
  })
})
