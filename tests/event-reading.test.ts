import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { eventReading, EVENT_READING } from "@/lib/blog/event-reading"
import { BLOG_POSTS } from "@/lib/blog/posts"
import { SCHEDULED_POSTS } from "@/lib/blog/scheduled"
import { VILLA_EVENTS } from "@/lib/data"

const AKAD = "akad-nikah-di-rumah-taman-jakarta-selatan"

describe("related reading on event pages", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it("covers every event, and every article exists and links back to it", () => {
    const posts = [...BLOG_POSTS, ...SCHEDULED_POSTS]
    expect(Object.keys(EVENT_READING).sort()).toEqual(VILLA_EVENTS.map((e) => e.slug).sort())
    for (const [event, slugs] of Object.entries(EVENT_READING)) {
      for (const slug of slugs) {
        expect(posts.find((p) => p.slug === slug)?.content, `${slug} → ${event}`).toContain(`/events/${event}`)
      }
    }
  })

  it("never links to an article before its publish time", async () => {
    vi.setSystemTime(new Date("2026-12-27T00:00:00Z"))
    expect((await eventReading("garden-wedding-jagakarsa")).map((p) => p.slug)).not.toContain(AKAD)

    vi.setSystemTime(new Date("2026-12-28T00:00:01Z")) // 07:00:01 WIB
    expect((await eventReading("garden-wedding-jagakarsa")).map((p) => p.slug)).toContain(AKAD)
  })
})
