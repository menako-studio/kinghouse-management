import lighthouse from "lighthouse"
import * as chromeLauncher from "chrome-launcher"
import fs from "node:fs"
const [,, label, outJson, ...pagesArg] = process.argv
const BASE = process.env.BASE || "http://localhost:3100"
const pages = pagesArg.length ? pagesArg : ["/", "/villas", "/locations/jagakarsa/villas/versatile-house-jagakarsa"]
const mobileT = (cpu) => ({ rttMs: 150, throughputKbps: 1638.4, requestLatencyMs: 562.5, downloadThroughputKbps: 1474.56, uploadThroughputKbps: 675, cpuSlowdownMultiplier: cpu })
const deskT = (cpu) => ({ rttMs: 40, throughputKbps: 10240, requestLatencyMs: 0, downloadThroughputKbps: 0, uploadThroughputKbps: 0, cpuSlowdownMultiplier: cpu })
const desktopScreen = { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }
const PROFILES = {
  "mobile-4x": { formFactor: "mobile", throttling: mobileT(4) },
  "mobile-6x": { formFactor: "mobile", throttling: mobileT(6) },
  "laptop-6x-real": { formFactor: "desktop", throttlingMethod: "devtools", throttling: deskT(6), screenEmulation: desktopScreen, emulatedUserAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36" },
  "mobile-6x-real": { formFactor: "mobile", throttlingMethod: "devtools", throttling: mobileT(6) },
  "laptop-6x": { formFactor: "desktop", throttling: deskT(6), screenEmulation: desktopScreen, emulatedUserAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36" },
}
const only = process.env.PROFILES ? process.env.PROFILES.split(",") : Object.keys(PROFILES)
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)]
async function run(url, p) {
  const chrome = await chromeLauncher.launch({ chromePath: process.env.CHROME_PATH, chromeFlags: ["--headless=new", "--no-sandbox"] })
  try {
    const r = await lighthouse(url, { port: chrome.port, output: "json", logLevel: "error" }, { extends: "lighthouse:default", settings: { onlyCategories: ["performance"], ...p } })
    const a = r.lhr.audits
    return { score: r.lhr.categories.performance.score, fcp: a["first-contentful-paint"].numericValue, lcp: a["largest-contentful-paint"].numericValue, tbt: a["total-blocking-time"].numericValue, cls: a["cumulative-layout-shift"].numericValue, bytes: a["total-byte-weight"].numericValue, lcpEl: a["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.node?.snippet?.slice(0, 80) }
  } finally { await chrome.kill() }
}
const out = {}
for (const prof of only) for (const pg of pages) {
  await run(BASE + pg, PROFILES[prof]) // cold, discarded
  const runs = []
  for (let i = 0; i < 3; i++) runs.push(await run(BASE + pg, PROFILES[prof]))
  const m = (k) => med(runs.map((r) => r[k]))
  out[`${prof} ${pg}`] = { score: m("score"), fcp: m("fcp"), lcp: m("lcp"), tbt: m("tbt"), cls: m("cls"), bytes: m("bytes"), lcpEl: runs[0].lcpEl, runs }
  console.log(prof, pg, JSON.stringify({ score: m("score"), lcp: Math.round(m("lcp")), tbt: Math.round(m("tbt")), fcp: Math.round(m("fcp")) }))
  fs.writeFileSync(outJson, JSON.stringify(out, null, 2))
}
