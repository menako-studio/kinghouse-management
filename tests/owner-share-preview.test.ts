import { describe, expect, it } from "vitest"
import { metadata } from "@/app/(site)/owner-services/page"

// This link is sent to villa owners on WhatsApp; without its own Open Graph data the preview shows the homepage.
describe("/owner-services link preview", () => {
  it("shows the owner page's own title, description and address", () => {
    const og = metadata.openGraph!
    expect(og.title).toBe("Airbnb Property Management Jakarta | Kinghouse")
    expect(og.description).toBe(metadata.description)
    expect(og.url).toBe("https://www.kinghousemanagement.com/owner-services")
    expect(og.images).toBeTruthy()
    expect(metadata.twitter?.title).toBe(og.title)
  })
})
