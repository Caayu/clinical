import { readFileSync, writeFileSync, existsSync } from "node:fs";
export function report() {
  const file = (path) => JSON.parse(readFileSync("review-output/" + path + ".json", "utf8"));
  const checks = file("checks");
  const samples = existsSync("review-output/lab.json") ? file("lab") : [];
  const rows = [];
  for (const page of ["Home", "Demo"])
    for (const device of ["desktop", "mobile"]) {
      const group = samples.filter((r) => r.page === page && r.device === device);
      if (!group.length) continue;
      const scores = ["performance", "accessibility", "best-practices", "seo", "LCP", "CLS", "TBT"]
        .map((key, index) => {
          const values = group.map((r) => r[key]).sort((a, b) => a - b);
          return `<td>${values[Math.floor(values.length / 2)]} / ${values.at(index < 4 ? 0 : -1)}</td>`;
        })
        .join("");
      rows.push(`<tr><th>${page} · ${device} (${group.length})</th>${scores}</tr>`);
    }
  writeFileSync(
    "review-output/report.html",
    `<!doctype html><html lang="en-US"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Website checks · Clinical</title><link rel="stylesheet" href="/clinical/site.css"><style>h2{font-size:2rem;margin:2rem 0 1rem}article{overflow:auto}li{margin-top:.6rem}table{white-space:nowrap}h1{letter-spacing:-.05em}code{color:var(--deep)}.wrap{padding-block:2.5rem}</style></head>
 <body><main class="wrap"><a href="/clinical/">Clinical</a> / <a href="/review/">Art direction review</a>
 <h1>Website validation</h1><h2>Browser and accessibility</h2>
 <p>Chrome or Chromium ${checks.browser}. ${checks.audits.length} axe-core scans with ${checks.violations} violations on the opening states across four routes, two sizes, and both shifts. Keyboard focus, dialogs, clipboard behavior, reduced motion, forced colors, and a no-script path were exercised. Screen reader and physical device review remain open.</p>
 <ul><li>${checks.sizes.map(([w, h]) => w + " × " + h).join(" · ")}</li>
 <li>${checks.files} allowlisted public files · ${checks.links} unique link and asset targets inspected</li>
 <li>Home JS / CSS, gzip — ${checks.bytes.homeJS} / ${checks.bytes.homeCSS} bytes</li>
 <li>Demo JS / CSS, gzip — ${checks.bytes.demoJS} / ${checks.bytes.demoCSS} bytes</li>
 <li>Synthetic workspace only. Browser tests reject API, cross-origin, and non-GET requests.</li></ul>
 <h2>Lab performance</h2>${
   rows.length
     ? `<p>Lighthouse ${samples[0].version}, ${samples[0].chrome}. Median / worst. Local gzip server, simulated desktop and mobile throttling, reset storage. Scores out of 100. No field data or INP measurement.</p>
 <article><table><thead><tr><th>Route · profile (runs)</th><th>Speed</th><th>Accessibility</th><th>Practices</th><th>SEO</th><th>LCP ms</th><th>CLS</th><th>TBT ms</th></tr></thead><tbody>${rows.join("")}</tbody></table></article>
 <p>Demo SEO includes a blocked Lighthouse probe for the host’s robots file. The demo disallows connections.</p><a href="lab.json">Sanitized measurements</a>`
     : "<p>Run <code>npm run measure</code> with the lab dependencies and regenerate this report to inspect local timings. See VALIDATION.md for the reference run.</p>"
 }
 <h2>Release status</h2><p>Owner review pending. Deployment requires approval and integration on main.</p></main></body></html>`,
  );
}
