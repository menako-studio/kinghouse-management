# SOW 16 Des 2026 – 16 Jan 2027 Implementation Plan

> **For agentic workers:** use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** deliver this period's content and maintenance work plus the event-page push.

**Architecture:** content lives in code. Articles are appended to `SCHEDULED_POSTS` (published by timestamp, no cron). Event pages get a related-reading block built from those same post arrays.

**Tech Stack:** Next.js App Router (read `node_modules/next/dist/docs/` first), Vitest.

## Scope (approved)

- 4 SEO articles: 28 Des, 4, 8, 13 Jan
- Technical and Google fixes, dependency updates
- Strengthen garden wedding and retreat pages, interlink with articles and villa

Out of scope: FAQ or other business copy, new pages, redesigns.

## Global Constraints

- Every claim must be provable from `lib/data.ts`, `lib/marketing-data.ts` or `lib/constants.ts`.
- Event capacity in new copy: "up to 50 guests" (`VILLA_EVENTS.maxCapacity`). The FAQ still says 150; owner to decide.
- `seoTitle` ≤ 60 chars, `metaDescription` ≤ 160, at least 2 internal links per article.
- Public pages stay static (ISR allowed).

## Review Focus

- A related-reading link to an article that is not live yet must not be rendered (it would 404).
- An article that goes live must appear on the event page without a redeploy (within the revalidate window).
- Prices in the Ciwidey article must match `CURATED_VILLAS`.
- A Supabase row with the same slug overrides a code post; new slugs must be unique.
- Articles publish only if this branch is merged and deployed before their date.

### Task 1: Four articles

**Files:** Modify `lib/blog/scheduled.ts`; Test `tests/blog-schedule.test.ts`.

- [ ] Add dates `2026-12-28`, `2027-01-04`, `2027-01-08`, `2027-01-13` to the calendar test; run `npx vitest run tests/blog-schedule.test.ts`, expect FAIL.
- [ ] Append the posts (07:00 WIB):
  - 28 Des `akad-nikah-di-rumah-taman-jakarta-selatan`
  - 4 Jan `villa-ciwidey-rombongan-keluarga-nature-atau-putih`
  - 8 Jan `co-hosting-atau-full-management`
  - 13 Jan `sewa-tempat-shooting-prewedding-jakarta-selatan`
- [ ] Test passes; commit.

### Task 2: Related reading on event pages

**Files:** Modify `components/pages/event-detail-view.tsx`, both `events/[slug]/page.tsx`, `components/events/events.css`; Test `tests/blog-schedule.test.ts`.

**Produces:** `eventReading(slug: string, now?: Date): { slug: string; title: string }[]` (live posts only) in `lib/blog/event-reading.ts`.

- [ ] Failing test: every mapped slug exists in `BLOG_POSTS` or `SCHEDULED_POSTS`; a future post is excluded before its `publishedAt` and included after.
- [ ] Implement, render block under "venue", `export const revalidate = 3600` on both routes.
- [ ] Test passes; commit.

### Task 3: Technical and Google check

- [ ] Home and private pool page title/description after the redesign; sitemap contains event pages.
- [ ] Apply the updates from PR 85 and PR 86; `npm test`, `npm run lint`.

### Task 4: Verify

- [ ] `npm test && npm run lint && npm run build`
- [ ] Browser: event page EN and ID, 1440 and 390 wide; no console errors.

## Addition (24 Dec): four owner articles, eight in total

Aim: villa owners looking for a co-host or full manager. Each targets a search the existing owner articles do not.

- 30 Dec `jasa-kelola-villa-jakarta-selatan`
- 6 Jan `villa-sepi-tamu-cara-meningkatkan-okupansi`
- 11 Jan `kerja-sama-bagi-hasil-pengelolaan-villa`
- 15 Jan `jasa-kelola-villa-bandung`

Also: all eight link to `/owner-services`; the owner page lists owner articles once live; no article links to one published later (test).
