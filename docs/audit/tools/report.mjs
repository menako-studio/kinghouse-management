import fs from "node:fs"
const [,, title, ...files] = process.argv
const rows = []
for (const f of files) { const j = JSON.parse(fs.readFileSync(f, "utf8")); for (const [k, v] of Object.entries(j)) rows.push([k, v]) }
const mb = (b) => (b / 1048576).toFixed(2) + " MB"
let out = `# ${title}\n\nMedian of 3 warm runs (one cold run discarded) per row. Lighthouse ${process.env.LHV || ""}, local \`next start\`, Chrome headless.\n\n| Profile | Page | Score | FCP | LCP | TBT | CLS | Transfer |\n|---|---|---|---|---|---|---|---|\n`
for (const [k, v] of rows) { const [prof, page] = k.split(" "); out += `| ${prof} | \`${page}\` | ${v.score.toFixed(2)} | ${(v.fcp / 1000).toFixed(2)} s | ${(v.lcp / 1000).toFixed(2)} s | ${Math.round(v.tbt)} ms | ${v.cls.toFixed(3)} | ${mb(v.bytes)} |\n` }
console.log(out)
