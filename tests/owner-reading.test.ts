import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { OWNER_READING, ownerReading } from "@/lib/blog/event-reading"
import { BLOG_POSTS } from "@/lib/blog/posts"
import { SCHEDULED_POSTS } from "@/lib/blog/scheduled"

describe("related reading on the owner page", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it("lists existing owner articles that link back to the owner page", () => {
    for (const slug of OWNER_READING) {
      const post = [...BLOG_POSTS, ...SCHEDULED_POSTS].find((p) => p.slug === slug)
      expect(post?.content, slug).toContain("](/owner-services")
    }
  })

  it("shows an article only once it is published", async () => {
    vi.setSystemTime(new Date("2026-12-29T00:00:00Z"))
    expect((await ownerReading()).map((p) => p.slug)).not.toContain("jasa-kelola-villa-jakarta-selatan")

    vi.setSystemTime(new Date("2027-01-15T00:00:01Z"))
    expect((await ownerReading()).map((p) => p.slug)).toEqual([...OWNER_READING])
  })
})
