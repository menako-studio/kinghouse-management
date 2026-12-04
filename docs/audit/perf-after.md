# Performance: after

Median of 3 warm runs (one cold run discarded) per row. Lighthouse 13.7.0, local `next start`, Chrome headless.

| Profile | Page | Score | FCP | LCP | TBT | CLS | Transfer |
|---|---|---|---|---|---|---|---|
| mobile-4x | `/` | 0.99 | 1.21 s | 1.81 s | 19 ms | 0.000 | 0.54 MB |
| mobile-4x | `/villas` | 0.99 | 1.20 s | 1.95 s | 10 ms | 0.000 | 0.52 MB |
| mobile-4x | `/locations/jagakarsa/villas/versatile-house-jagakarsa` | 0.99 | 1.20 s | 1.95 s | 8 ms | 0.000 | 0.45 MB |
| mobile-6x | `/` | 0.99 | 1.20 s | 1.80 s | 25 ms | 0.000 | 0.54 MB |
| mobile-6x | `/villas` | 0.99 | 1.20 s | 1.95 s | 35 ms | 0.000 | 0.52 MB |
| mobile-6x | `/locations/jagakarsa/villas/versatile-house-jagakarsa` | 0.99 | 1.20 s | 1.95 s | 32 ms | 0.000 | 0.45 MB |
| laptop-6x-real | `/` | 0.93 | 0.33 s | 0.33 s | 71 ms | 0.006 | 5.07 MB |
| laptop-6x-real | `/villas` | 1.00 | 0.35 s | 0.35 s | 70 ms | 0.006 | 0.73 MB |
| laptop-6x-real | `/locations/jagakarsa/villas/versatile-house-jagakarsa` | 0.99 | 0.40 s | 0.40 s | 85 ms | 0.006 | 0.58 MB |
| mobile-6x-real | `/` | 0.97 | 1.96 s | 2.03 s | 88 ms | 0.000 | 0.52 MB |
| mobile-6x-real | `/villas` | 0.97 | 1.94 s | 2.09 s | 100 ms | 0.000 | 0.52 MB |
| mobile-6x-real | `/locations/jagakarsa/villas/versatile-house-jagakarsa` | 0.97 | 1.95 s | 2.11 s | 93 ms | 0.000 | 0.45 MB |
| laptop-6x | `/` | 1.00 | 0.33 s | 0.69 s | 58 ms | 0.000 | 4.34 MB |
| laptop-6x | `/villas` | 1.00 | 0.33 s | 0.69 s | 56 ms | 0.000 | 0.77 MB |
| laptop-6x | `/locations/jagakarsa/villas/versatile-house-jagakarsa` | 1.00 | 0.32 s | 0.42 s | 58 ms | 0.000 | 0.58 MB |


## Notes

- Same machine, method and profiles as `perf-before.md`; the build is the tip of `fix/audit-ux-perf`.
- The first mobile-4x home run measured LCP 2.20 s (an outlier: the same page measured 1.80 s on the mobile-6x profile in the same session). It was re-measured alone and the re-run (1.81 s) is the value shown. Before: 1.80 s.
- TBT fell on the simulated mobile rows (home mobile-4x 55 -> 19 ms, mobile-6x 168 -> 25 ms). On the laptop rows and the real-throttling (`-real`) rows it is 10-25 ms *higher* than before (e.g. laptop-6x home 43 -> 58 ms, laptop-6x-real home 62 -> 71 ms, mobile-6x-real home 76 -> 88 ms). All stay far below the 300 ms budget and are close to run-to-run noise, but I did not achieve a TBT reduction there. The audit's laptop TBT of 1,510 ms did not reproduce on this machine (see before-file).
- Laptop home transfer is lower than before only if the video does not start in the run; the video still autostarts on a normal desktop by design.
- Home-page JS (gzip, `<script src>` chunks): 239.5 KB -> 238.8 KB. Most of it is framework code, so the hero split and lazy islands cut long tasks, not bytes.
