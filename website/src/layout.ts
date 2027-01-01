import { readFileSync } from "node:fs";
export const base = "/clinical/",
  origin = "https://caayu.github.io",
  repo = "https://github.com/Caayu/clinical";
export const file = (path: string) => readFileSync(path, "utf8").trim();
export const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
export const mark = file("../docs/brand/a.svg").replace(
  'color="#d71935"',
  'class="mark" aria-hidden="true"',
);
export const brand = `<a class="brand" href="${base}">${mark}CLINICAL</a>`;
const symbols = {
  arrow: "M4 12H20M13 5l7 7-7 7",
  out: "M5 19 19 5M6 5h13v13",
  down: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  sun: "M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0",
  moon: "M21 14a9.5 9.5 0 0 1-11-11 9.5 9.5 0 1 0 11 11Z",
  system: "M2 4h20v13H2zM12 18v3m-5 0h10",
  menu: "M3 7H21M3 17H21",
  copy: "M9 9h12v12H9zM5 15H3V3h12v2",
  pulse: "M1 12h6l3-8 4 16 3-8h6",
  branch: "M6 2v12m0 0a4 4 0 1 0 0 8 4 4 0 1 0 0-8M18 2a4 4 0 1 0 0 8 4 4 0 1 0 0-8M18 10c0 6-8 3-9 5",
  play: "M6 3v18l14-9z",
  reset: "M3 11a9 9 0 1 1 2 7M3 4v7h7",
  drop: "M12 2C10 6 5 11 5 15a7 7 0 1 0 14 0C19 11 14 6 12 2Z",
};
export const icon = (name: keyof typeof symbols) =>
  `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="${["play", "drop"].includes(name) ? "currentColor" : "none"}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"><path d="${symbols[name]}"/></svg>`;
export const gitLink = `<a href="${repo}" class="git">GitHub ${icon("out")}</a>`;
export const ctas = `<div class="actions"><a class="btn primary" href="${base}demo/">Explore the demo ${icon("arrow")}</a><a class="btn" href="${base}install/">Get Clinical ${icon("down")}</a></div>`;
export const signature = `<a class="signature" href="${base}#blood">${icon("drop")}Written in Blood.</a>`;
const nav = `<a href="${base}#overview">Overview</a><a href="${base}demo/">Demo</a><a href="${base}#performance">Performance</a><a href="${base}docs/">Docs</a>`;
export const header = `<header><div class="wrap bar">${brand}<nav>${nav}</nav><div class="switch" role="group" aria-label="Appearance">${(
  ["sun", "moon", "system"] as const
)
  .map((shape, i) => {
    const name = ["Day Shift", "Night Shift", "System preference"][i];
    return `<button aria-label="${name}" title="${name}" data-mode="${["day", "night", "system"][i]}">${icon(shape)}</button>`;
  })
  .join(
    "",
  )}</div>${gitLink}<details class="menu"><summary aria-label="Navigation">${icon("menu")}</summary><nav>${nav}${gitLink}</nav></details></div></header>`;
export const footer = `<footer><div class="wrap bar">${brand}<a href="${base}docs/">Documentation</a><a href="${repo}/blob/main/docs/SECURITY.md">Privacy</a><a href="${repo}/blob/main/LICENSE">MIT license</a>${gitLink}</div></footer>`;
export const description =
  "Local-first orchestration and monitoring for AI coding agents, development workflows, and system resources on Windows.";
export function metadata(route: string, title: string, summary = description) {
  const canonical = origin + base + route;
  return `<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><meta name="description" content="${summary}">
<link rel="icon" type="image/svg+xml" href="${base}mark.svg">
<meta name="theme-color" content="#ffffff">
${route === "404.html" ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
<meta property="og:site_name" content="Clinical"><meta property="og:type" content="website"><meta property="og:url" content="${canonical}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${summary}">
<meta property="og:image" content="${origin + base}social.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Clinical. Monitor the pulse of your development.">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${summary}"><meta name="twitter:image" content="${origin + base}social.png">`;
}
export function layout(route: string, title: string, body: string, variant = "", summary = description) {
  return `<!doctype html><html lang="en-US"><head>${metadata(route, title, summary)}
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'">
<link rel="preload" href="${base}inter.woff2" as="font" type="font/woff2" crossorigin>
<script src="${base}theme.js"></script><link rel="stylesheet" href="${base}site.css"><script defer src="${base}site.js"></script>
<noscript><style>.switch,.requires-js{display:none!important}</style></noscript>
${route === "" ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Clinical", url: origin + base, operatingSystem: "Windows 11 x64", applicationCategory: "DeveloperApplication", description, license: repo + "/blob/main/LICENSE", codeRepository: repo })}</script>` : ""}</head>
<body class="${variant}"><a class="skip" href="#main">Skip to content</a>${header}<main id="main">${body}</main>${footer}</body></html>`;
}
