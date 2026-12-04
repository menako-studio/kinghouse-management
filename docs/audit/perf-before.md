# Performance: before

Median of 3 warm runs (one cold run discarded) per row. Lighthouse 13.7.0, local `next start`, Chrome headless.

| Profile | Page | Score | FCP | LCP | TBT | CLS | Transfer |
|---|---|---|---|---|---|---|---|
| mobile-4x | `/` | 0.99 | 1.20 s | 1.80 s | 55 ms | 0.000 | 1.07 MB |
| mobile-4x | `/villas` | 0.99 | 1.20 s | 1.95 s | 63 ms | 0.000 | 0.98 MB |
| mobile-4x | `/locations/jagakarsa/villas/versatile-house-jagakarsa` | 0.99 | 1.20 s | 1.95 s | 76 ms | 0.000 | 0.95 MB |
| mobile-6x | `/` | 0.97 | 1.20 s | 1.80 s | 168 ms | 0.000 | 1.07 MB |
| mobile-6x | `/villas` | 0.97 | 1.20 s | 1.95 s | 163 ms | 0.000 | 0.79 MB |
| mobile-6x | `/locations/jagakarsa/villas/versatile-house-jagakarsa` | 0.99 | 1.20 s | 1.95 s | 25 ms | 0.000 | 0.45 MB |
| laptop-6x | `/` | 1.00 | 0.32 s | 0.66 s | 43 ms | 0.000 | 4.12 MB |
| laptop-6x | `/villas` | 1.00 | 0.32 s | 0.68 s | 41 ms | 0.000 | 0.70 MB |
| laptop-6x | `/locations/jagakarsa/villas/versatile-house-jagakarsa` | 1.00 | 0.32 s | 0.42 s | 55 ms | 0.000 | 0.55 MB |
| laptop-6x-real | `/` | 0.96 | 0.38 s | 0.38 s | 62 ms | 0.006 | 5.68 MB |
| laptop-6x-real | `/locations/jagakarsa/villas/versatile-house-jagakarsa` | 1.00 | 0.33 s | 0.33 s | 61 ms | 0.006 | 0.55 MB |
| mobile-6x-real | `/` | 0.97 | 1.97 s | 2.05 s | 76 ms | 0.000 | 0.55 MB |
| mobile-6x-real | `/locations/jagakarsa/villas/versatile-house-jagakarsa` | 0.97 | 1.91 s | 2.08 s | 76 ms | 0.000 | 0.45 MB |


## Notes

- Built from `main` (commit `9793248`) with `npm run build`; Google Fonts were reachable, so **no font stubbing** was used. Machine: Apple-silicon Mac, Chrome (stable) driven through the Lighthouse Node API (`docs/audit/tools/lh.mjs` equivalent: mobile = default profile, 4x and 6x CPU; laptop = desktop preset, 6x CPU). Lighthouse's default throttling is *simulated*; `-real` rows apply the CPU slowdown for real through DevTools (`throttlingMethod: devtools`) as a stress check.
- **The audit's laptop number (TBT 1,510 ms, score 0.65) did not reproduce here.** The same command on this machine gives TBT 25–60 ms and score 0.96–1.00 for the home page at the desktop preset with 6x CPU, both simulated and real. The audit machine was slower or busier; absolute TBT is therefore not comparable across machines, only the before/after on the same machine is.
- Home on the laptop profiles transfers 4–5.7 MB because the 14.4 MB hero video starts after `load` on desktop (LCP is unaffected: the poster image is the LCP element). Mobile never starts it in these runs because there is no interaction.
- JS shipped to `/` (gzip, sum of `<script src>` chunks in the HTML): **239.5 KB, 14 chunks**; `/villas` 242.5 KB; villa detail 235.2 KB.
- The home HTML references two source files for the hero photo (`VersatileHouse_01_Pool_Hero.webp` and `.jpg`, the latter for the first villa card).
