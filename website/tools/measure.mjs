import lighthouse from "../lab/node_modules/lighthouse/core/index.js";
import desktop from "../lab/node_modules/lighthouse/core/config/desktop-config.js";
import { launch } from "../lab/node_modules/chrome-launcher/dist/index.js";
import { writeFileSync } from "node:fs";
import { serve } from "./server.mjs";
const count = process.argv.includes("--pilot") ? 1 : 5;
const server = await serve();
const chrome = await launch({
  chromeFlags: [
    "--headless",
    "--disable-extensions",
    "--no-first-run",
    "--disable-background-networking",
  ],
});
const runs = [];
try {
  for (let i = 1; i <= count; i++)
    for (const route of ["", "demo/"])
      for (const device of ["desktop", "mobile"]) {
        const { lhr } = await lighthouse(
          server.url + "/clinical/" + route,
          {
            port: chrome.port,
            logLevel: "error",
            onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
          },
          device === "desktop" ? desktop : undefined,
        );
        if (lhr.runtimeError) throw Error(lhr.runtimeError.message);
        const scores = Object.fromEntries(
          Object.entries(lhr.categories).map(([k, v]) => [k, Math.round(v.score * 100)]),
        );
        const metric = (id) => lhr.audits[id].numericValue;
        const row = {
          page: route ? "Demo" : "Home",
          device,
          run: i,
          ...scores,
          LCP: Math.round(metric("largest-contentful-paint")),
          CLS: +metric("cumulative-layout-shift").toFixed(4),
          TBT: Math.round(metric("total-blocking-time")),
          bytes: metric("total-byte-weight"),
          version: lhr.lighthouseVersion,
          chrome: lhr.environment.hostUserAgent.match(/Chrome\/[\d.]+/)?.[0],
          throttling: lhr.configSettings.throttling,
        };
        console.log(row.page, device, i, JSON.stringify(scores), row.LCP, row.CLS);
        if (i === 1)
          console.log(lhr.audits["robots-txt"].explanation, lhr.audits["robots-txt"].displayValue);
        if (i === 1)
          console.log(
            Object.values(lhr.audits)
              .filter((a) => a.score !== null && a.score < 0.9)
              .map((a) => a.id)
              .join(" "),
          );
        runs.push(row);
        writeFileSync(
          "review-output/" + (count === 1 ? "pilot" : "lab") + ".json",
          JSON.stringify(runs, null, 2),
        );
      }
} finally {
  await chrome.kill();
  server.close();
}
