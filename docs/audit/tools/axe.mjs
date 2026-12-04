import { chromium } from "playwright-core"
import fs from "node:fs"
const axeSrc = fs.readFileSync(new URL("./node_modules/axe-core/axe.min.js", import.meta.url), "utf8")
const BASE = process.env.BASE || "http://localhost:3100"
const out = process.argv[2]
const pages = ["/", "/villas", "/locations/jagakarsa/villas/versatile-house-jagakarsa", "/owner-services", "/contact", "/events", "/management-inquiry"]
const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true })
const res = {}
for (const p of pages) {
  const page = await ctx.newPage()
  await page.goto(BASE + p, { waitUntil: "networkidle" })
  await page.waitForTimeout(1500)
  await page.evaluate(axeSrc)
  const r = await page.evaluate(() => axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "best-practice"] } }))
  res[p] = r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, sample: v.nodes.slice(0, 3).map((n) => n.target.join(" ") + " :: " + (n.any[0]?.message || n.failureSummary || "").slice(0, 110)) }))
  console.log(p, res[p].map((v) => `${v.id}(${v.impact},${v.nodes})`).join(" ") || "clean")
  await page.close()
}
fs.writeFileSync(out, JSON.stringify(res, null, 2))
await browser.close()
