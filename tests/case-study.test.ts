import { describe, expect, it } from "vitest"
import { summarizePayouts } from "@/lib/earnings/case-study"
import { CASE_STUDIES } from "@/lib/marketing-data"
import { readFileSync } from "node:fs"

describe("data-backed case studies", () => {
  it("averages only months Airbnb has fully paid, so the running month never drags or lifts it", () => {
    const s = summarizePayouts("versatile-house-jagakarsa")!
    expect(s.months).toEqual(["2026-08", "2026-09", "2026-10", "2026-11"])
    expect(s.averageIdr).toBe(Math.round((56158426 + 30074031 + 27914475 + 14795981) / 4))
    expect(s.best).toEqual({ month: "2026-08", idr: 56158426 })
  })

  it("converts JPY payouts to rupiah", () => {
    const s = summarizePayouts("sky-house-tangerang")!
    expect(s.best.idr).toBe(48864 * 105)
  })

  it("every case study has earnings data", () => {
    for (const cs of CASE_STUDIES) expect(summarizePayouts(cs.propertySlug)).not.toBeNull()
  })

  it("keeps the monthly payout table out of the browser: the build fails if client code imports it", () => {
    expect(readFileSync("lib/earnings/airbnb-monthly.ts", "utf8")).toMatch(/^import "server-only"$/m)
  })
})
