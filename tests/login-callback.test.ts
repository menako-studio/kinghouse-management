import { describe, expect, it } from "vitest"
import { safeCallbackPath } from "@/lib/security/safe-callback"

describe("where login sends the admin afterwards", () => {
  it("keeps a path on this site, with its query", () => {
    expect(safeCallbackPath("/dashboard/bookings?month=2027-01")).toBe("/dashboard/bookings?month=2027-01")
  })

  it.each([
    null,
    "",
    "dashboard",
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/\t/evil.example", // browsers drop tabs and newlines, which leaves //evil.example
    "/\n/evil.example",
    "/.//evil.example",
    "javascript:alert(1)",
  ])("falls back to the dashboard for %j", (raw) => {
    expect(safeCallbackPath(raw)).toBe("/dashboard")
  })
})
