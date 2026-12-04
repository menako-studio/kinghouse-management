#!/usr/bin/env node
// Performance budget check: Lighthouse, mobile profile (default 4x CPU, slow 4G), 1 discarded cold run + 3 warm runs,
// median per metric. Fails (exit 1) if LCP > 2.5 s or TBT > 300 ms on the home page or the villa detail page.
//
// Usage (needs a production server):  npm run build && npm start   (in another terminal)
//                                     npm run perf:check
// Env: PERF_BASE_URL (default http://localhost:3000), PERF_RUNS (default 3), CHROME_PATH (optional).

import { execFileSync } from "node:child_process"

const BASE = (process.env.PERF_BASE_URL || "http://localhost:3000").replace(/\/$/, "")
const RUNS = Number(process.env.PERF_RUNS || 3)
const PAGES = ["/", "/locations/jagakarsa/villas/versatile-house-jagakarsa"]
const BUDGET = { lcpMs: 2500, tbtMs: 300 }

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]

function lighthouse(url) {
  const out = execFileSync(
    "npx",
    ["--yes", "lighthouse", url, "--only-categories=performance", "--output=json", "--output-path=stdout", "--quiet", "--chrome-flags=--headless=new --no-sandbox"],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "inherit"] }
  )
  const { audits } = JSON.parse(out)
  return { lcp: audits["largest-contentful-paint"].numericValue, tbt: audits["total-blocking-time"].numericValue }
}

let failed = false
console.log(`Performance budget: LCP <= ${BUDGET.lcpMs} ms, TBT <= ${BUDGET.tbtMs} ms (median of ${RUNS} warm runs, mobile profile)\n`)
for (const path of PAGES) {
  const url = BASE + path
  lighthouse(url) // cold run (image optimizer cache), discarded
  const runs = Array.from({ length: RUNS }, () => lighthouse(url))
  const lcp = median(runs.map((r) => r.lcp))
  const tbt = median(runs.map((r) => r.tbt))
  const ok = lcp <= BUDGET.lcpMs && tbt <= BUDGET.tbtMs
  failed ||= !ok
  console.log(`${ok ? "PASS" : "FAIL"}  ${path}  LCP ${Math.round(lcp)} ms  TBT ${Math.round(tbt)} ms`)
}
process.exit(failed ? 1 : 0)
