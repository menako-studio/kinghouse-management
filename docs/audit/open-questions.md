# Open questions for the owner

Everything below needs a decision or a fact only the owner has. Nothing here has been applied unless stated.

## 1. Hero video loops (item 2.2, source material)

Current files in `public/properties/versatile-house/web/`: `lifestyle-desktop.mp4` 13.8 MB / 134 s,
`lifestyle-mobile.mp4` 5.1 MB, `architecture-desktop.mp4` 9.4 MB / 65 s, `architecture-mobile.mp4` 2.2 MB.
Target: 8–12 s seamless loop, H.264, no audio, `+faststart`, desktop ≤ 1.5 MB (540p–720p), mobile (portrait) ≤ 800 KB.

I did not re-encode because choosing the 10 seconds that loop well is an editorial decision. The originals are in the
repo under `assets-src/versatile-house/` (`talent-act-comp.mp4`, `talent-act-vertical.mp4`, `empty.mp4`, `empty-vertical.mp4`). Once you pick a start
time `S` (seconds) per scene, these commands produce the files (an 11 s cut whose last second cross-fades into the
first, so the loop has no jump):

```bash
S=12   # start time of the chosen segment, in seconds
# Desktop, 720p. Lower -crf (e.g. 28) if the file lands under 1.5 MB with room to spare.
ffmpeg -ss $S -t 11 -i talent-act-comp.mp4 -an -vf "scale=-2:720,fps=24,split[a][b];[a]trim=start=10,setpts=PTS-STARTPTS[tail];[b]trim=end=10,setpts=PTS-STARTPTS[main];[main][tail]xfade=transition=fade:duration=1:offset=9" \
  -c:v libx264 -profile:v main -pix_fmt yuv420p -crf 30 -preset slow -movflags +faststart lifestyle-desktop-loop.mp4
# Mobile, portrait 448x720 (same crop as today)
ffmpeg -ss $S -t 11 -i talent-act-vertical.mp4 -an -vf "scale=-2:720,crop=448:720,fps=24,split[a][b];[a]trim=start=10,setpts=PTS-STARTPTS[tail];[b]trim=end=10,setpts=PTS-STARTPTS[main];[main][tail]xfade=transition=fade:duration=1:offset=9" \
  -c:v libx264 -profile:v baseline -pix_fmt yuv420p -crf 32 -preset slow -movflags +faststart lifestyle-mobile-loop.mp4
```

Repeat with `empty.mp4` / `empty-vertical.mp4` for the architecture scene. Check `ls -l` against the size targets,
play each file twice in a row to confirm the seam, then either keep the new names and update
`SCENE_SOURCES` in `components/home/hero-media-store.ts`, or overwrite the four `web/*.mp4` files.
**Recommendation:** do it; the files are 6–10x smaller than today and the video is optional on weak devices anyway.

## 2. Unused source videos (item 2.5)

**Done (option B):** the four files were moved to `assets-src/versatile-house/`, so they are no longer served or uploaded by deploys (repo size unchanged). They were referenced nowhere in the code. Original situation:

Four files in `public/properties/versatile-house/` were referenced nowhere in the code and shipped with every deploy:
`empty.mp4` (40 MB), `talent-act-comp.mp4` (40 MB), `talent-act-vertical.mp4` (33 MB), `empty-vertical.mp4` (15 MB), 128 MB in total.

| Option | Effect | Cost |
|---|---|---|
| A. Move to external storage (Drive / R2 / Supabase bucket), delete from the repo | Smaller clone, faster deploys | Git history keeps the bytes (clone size does not shrink) unless history is rewritten |
| B. Move out of `public/` to e.g. `assets-src/` and keep them in git | Stops serving them from the CDN; deploys no longer upload them | Repo size unchanged |
| C. A, then rewrite history with `git filter-repo` | Repo shrinks | Every collaborator must re-clone; breaks open PRs |

**Recommendation:** A (after the loops in question 1 are cut from them), and skip C unless clone time becomes a problem.
Nothing was deleted or moved.

## 3. Response-time and availability promises (item 4.4)

The site makes five different claims:

| Where | Claim |
|---|---|
| `waReplies` (`lib/i18n/ui/en.ts`) | "Usually replies within 15 minutes" |
| `f.gate.ownerText`, `RESPONSE_TARGETS` | "we reply within 1 business hour" |
| `f.officeHours` | "Office hours: Mon–Fri, 08:00–18:00 WIB" |
| `ftConcierge` (footer) | "Guest concierge: 24/7 on WhatsApp" |
| `f.conciergeNote` | "24/7 concierge is for in-house guests." |

Options: (1) one promise per audience: guests who are *staying* get 24/7; everyone else gets "replies within 1 business
hour, Mon–Fri 08:00–18:00 WIB"; (2) keep 15 minutes only if you can prove it (the real median reply time from WhatsApp
Business statistics); (3) drop the numbers and say "We reply the same day".
**Recommendation:** option 1, and replace "15 minutes" with the measured median once you have it.
Applied so far: next to booking buttons (booking card line and the booking popup) the claim now reads "24/7 concierge
for in-house guests". Not changed: the footer line `ftConcierge` and the villa-page "Superhost Standard" block
("24/7 WhatsApp concierge backing"), which are not next to a booking button; say if you want them aligned too.

## 4. Trust signals (item 4.5)

| Item | Status |
|---|---|
| "Managed Host 2026" / "Verified Business" partner badges (`partnerBadgeManagedHost`, `partnerBadgeVerifiedBusiness`) | Not changed. Vague: no visitor can check them. Options: link each to something checkable (Airbnb host profile, Google Business profile, company registration number); or remove them. **Recommendation:** link the Airbnb one to the host profile (it already exists), show the Google rating only if you share the profile URL, and drop "Verified Business" unless you can say who verified it. |
| Visible "Airbnb Host ID: 1470743715397835749" | Removed (the profile link stays). |
| Hero "★ 4.5 · 10 Reviews" vs villa page "4.90 (68 reviews)" | Not changed. I believe the first is the host profile and the second one listing; please confirm. If so label them "Host rating" and "This stay" (or "Peringkat host" / "Penginapan ini"). Showing 4.5 beside 4.90 unlabelled looks like a contradiction. |
| Superhost claim vs listing data | Every villa in `lib/data.ts` has `superhost: false`, yet the hero badge, the footer, the booking card ("Airbnb Superhost") and the home trust block say Superhost. The villa-page rating row correctly hides it (item 1.2). Please confirm whether the host account is a Superhost; if only some listings are, set `superhost` per listing and have the booking card read the flag instead of printing the text. |

## 5. Items I did not do

- **4.7 template-tell cleanup (optional):** skipped. The all-caps tracked eyebrows I touched were removed only where
  they repeated the heading (home gate).
- **Real-device check of the hero video autostart rule.** It is tested by emulation only (see PR).
- **Translation of the new copy into the seven other languages.** They fall back to English or keep the previous
  wording; no machine translation was added.
