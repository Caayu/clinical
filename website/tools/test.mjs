import assert from "node:assert/strict";
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { launch, sizes, ready } from "./browser.mjs";
import { serve } from "./server.mjs";
const read = (path) => readFileSync(path, "utf8");
const expected = [
  "404.html",
  "index.html",
  "docs/index.html",
  "install/index.html",
  "demo/index.html",
  "demo/demo.css",
  "demo/demo.js",
  "site.css",
  "site.js",
  "theme.js",
  "sitemap.xml",
  "social.png",
  "mark.svg",
  "render-a.svg",
  "render-b.svg",
  "inter-license.txt",
  "openmono-license.txt",
  "mono.woff2",
  "semibold.woff2",
  "condensed.woff2",
  "inter.woff2",
  "mobile-day.png",
  "mobile-night.png",
  "vitals-day.png",
  "vitals-night.png",
];
const actual = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((f) => !f.isDirectory())
  .map(
    (f) =>
      f.parentPath.replaceAll("\\", "/").slice(4).replace(/^\//, "") +
      (f.parentPath === "dist" ? "" : "/") +
      f.name,
  );
assert.deepEqual(actual.sort(), expected.sort(), "Unexpected public artifact");
for (const f of actual.filter((f) => !/\.(woff2|png)$/.test(f))) {
  const body = read("dist/" + f);
  assert.doesNotMatch(
    body,
    /localhost|127\.0\.0\.1|[A-Z]:[\\/]+Users[\\/]|authorization:\s*bearer|ghp_[\w]{20}|github_pat_|PRIVATE KEY|\.sqlite\b|\.env\b|CLINICAL_HOME|\/review-output\//i,
    f,
  );
}
const gzip = (...paths) => paths.reduce((n, f) => n + gzipSync(readFileSync("dist/" + f)).length, 0);
const bytes = {
  homeJS: gzip("theme.js", "site.js"),
  homeCSS: gzip("site.css"),
  demoJS: gzip("demo/demo.js", "theme.js"),
  demoCSS: gzip("demo/demo.css"),
};
assert(bytes.homeJS <= 102400 && bytes.homeCSS <= 51200);
const server = await serve(),
  browser = await launch();
const root = server.url + "/clinical/";
const problems = [],
  seen = new Set(),
  audits = [];
const assertLinks = async (p) => {
  const targets = await p
    .locator("a[href],link[href],img[src],script[src]")
    .evaluateAll((nodes) => nodes.map((e) => e.href || e.src));
  for (const target of targets) {
    if (seen.has(target) || target.startsWith("data:")) continue;
    seen.add(target);
    const url = new URL(target);
    if (url.origin === server.url) {
      assert(url.pathname.startsWith("/clinical/"), target);
      const response = await fetch(url);
      assert.equal(response.status, 200, target);
      if (url.hash) assert((await response.text()).includes('id="' + url.hash.slice(1) + '"'), target);
    } else {
      assert(
        ["https://github.com", "https://blood-lang.org", "https://caayu.github.io"].includes(url.origin),
        target,
      );
      const file = url.pathname.match(/^\/Caayu\/clinical\/blob\/(?:main|6309ef7)\/(.+)/)?.[1];
      if (file) assert(existsSync("../" + file), file);
    }
  }
};
async function audit(p, label) {
  await p.evaluate(read("node_modules/axe-core/axe.min.js") + "\n;void 0");
  const invalid = await p.evaluate(async () =>
    (await window.axe.run()).violations.map((v) => ({
      id: v.id,
      count: v.nodes.length,
      node: v.nodes[0].target,
      reason: v.nodes[0].failureSummary,
    })),
  );
  console.log(label, invalid.length, "axe violations");
  if (invalid.length) problems.push({ label, invalid });
  audits.push(label);
}
function monitor(p) {
  p.on("request", (req) => {
    if (!req.url().startsWith(root) || req.url().includes("/api/") || req.method() !== "GET")
      problems.push(req.url());
  });
  p.on("response", (r) => {
    if (r.status() >= 400 && !r.url().includes("/missing/")) problems.push(r.url());
  });
  p.on("pageerror", (e) => problems.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("404")) problems.push(m.text().slice(0, 180));
  });
  p.setDefaultTimeout(5500);
}
try {
  const p = await browser.newPage({ reducedMotion: "reduce", locale: "en-US" });
  monitor(p);
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height });
    for (const route of ["", "install/", "docs/", "demo/"]) {
      await ready(p, root + route);
      if (route === "demo/") await p.locator(".meters strong").first().waitFor();
      assert.equal(
        await p.locator("link[rel=canonical]").getAttribute("href"),
        "https://caayu.github.io/clinical/" + route,
      );
      assert.equal(await p.locator("h1").count(), 1);
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width, route + width);
      if (width === 320) await assertLinks(p);
      if ([390, 1440].includes(width)) {
        for (const shift of ["Day Shift", "Night Shift"]) {
          await p.getByRole("button", { name: shift, exact: true }).click();
          await audit(p, (route || "home") + " " + width + " " + shift);
        }
        await p.getByRole("button", { name: "Day Shift", exact: true }).click();
      }
    }
  }
  // A theme round trip must reproduce the same first fold without progressive layout drift.
  for (const width of [390, 1440]) {
    await p.setViewportSize({ width, height: 900 });
    await ready(p, root);
    await p.mouse.move(0, 0);
    await p.locator(".day img").evaluate((img) => img.decode());
    const screen = () => p.screenshot({ animations: "disabled" });
    const original = await screen();
    await p.locator("[data-mode=night]").click();
    await p.mouse.move(0, 0);
    await p.locator(".night img").evaluate((img) => img.decode());
    assert(!original.equals(await screen()), "Missing Night Shift");
    await p.locator("[data-mode=day]").click();
    await p.mouse.move(0, 0);
    assert(original.equals(await screen()), "Day Shift did not recover its original layout");
  }
  await ready(p, root);
  await p.keyboard.press("Tab");
  assert(await p.locator(".skip").evaluate((e) => e === document.activeElement));
  await p.keyboard.press("Enter");
  assert.equal(new URL(p.url()).hash, "#main");
  await p.getByRole("button", { name: "System preference" }).click();
  await p.emulateMedia({ colorScheme: "dark" });
  await p.waitForSelector("html[data-shift=night]");
  await p.reload();
  assert.equal(await p.locator("html").getAttribute("data-shift"), "night");
  await p.emulateMedia({ colorScheme: "light" });
  await p.waitForSelector("html[data-shift=day]");
  await p.locator("#inspect").press("Home");
  assert.match(await p.locator("#reading").textContent(), /300s ago/);
  await p.locator("#compare").press("ArrowRight");
  assert.equal(await p.locator("#compare").inputValue(), "50");
  const advance = p.locator("#advance");
  for (const state of ["Queued", "Queued", "Running", "Finished"]) {
    await advance.click();
    assert.equal(await p.locator(".condition").last().textContent(), state);
  }
  await p.locator("#reset").click();
  await p.locator("[data-coord=no]").click();
  await advance.click();
  assert.match(await p.locator("#outcome").textContent(), /overlap/);
  await p.locator(".architecture summary").nth(2).click();
  assert(await p.locator(".architecture details").nth(2).locator("p").isVisible());
  await ready(p, root + "install/");
  assert.equal(await p.locator('a[href="https://github.com/Caayu/clinical/releases/download/v0.4.0-alpha.1/Clinical-0.4.0-alpha.1-win-x64.zip"]').count(), 1);
  assert.equal(await p.locator('a[href="https://github.com/Caayu/clinical/releases/download/v0.4.0-alpha.1/Clinical-0.4.0-alpha.1-win-x64.zip.sha256"]').count(), 1);
  assert.match(await p.locator("main").innerText(), /Get-FileHash/);
  await p.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (text) => (window.copied = text) },
    });
  });
  await p.locator("details").evaluateAll((nodes) => nodes.forEach((n) => (n.open = true)));
  for (const button of await p.locator(".copy").all()) {
    await button.click();
    assert.equal(
      await p.evaluate(() => window.copied),
      await button.evaluate((e) => e.previousElementSibling.textContent),
    );
  }
  await ready(p, root + "demo/");
  await p.locator(".search").click();
  await p.locator("dialog input").waitFor();
  assert(await p.locator("dialog input").evaluate((el) => document.activeElement === el));
  await p.keyboard.press("Escape");
  await p.locator("dialog").waitFor({ state: "hidden" });
  assert(await p.locator(".search").evaluate((el) => document.activeElement === el));
  await p.keyboard.press("Control+k");
  await p.locator(".palette").waitFor();
  await p.keyboard.press("Escape");
  await p.getByRole("button", { name: "Reserve", exact: true }).click();
  await p.getByText("Confirm", { exact: true }).click();
  for (let i = 1; i <= 10; i++) {
    await p.locator("aside button").nth(i).click();
    if (i === 9) {
      await p.locator(".usage .u-hit").first().waitFor();
      const views = p.getByRole("navigation", { name: "Usage views" });
      await views.getByRole("button", { name: "Calendar", exact: true }).click();
      await views.getByRole("button", { name: "Overview", exact: true }).click();
    }
    if (i === 3) {
      await p.locator(".timeline button").first().click();
      await p.locator("dialog").waitFor();
      await p.keyboard.press("Escape");
    }
    if (i === 6) await p.getByText("panel", { exact: true }).first().waitFor();
    if (i === 7) {
      await p.locator(".pick").first().click();
      await p.locator(".pick").nth(1).click();
      await p.getByLabel("Slider A/B").press("ArrowRight");
    }
  }
  await p.reload();
  await p.locator(".meters strong").first().waitFor();
  const response = await p.goto(root + "missing/path");
  assert.equal(response.status(), 404);
  await p.getByText("Return to Clinical").click();
  await p.setViewportSize({ width: 320, height: 568 });
  await p.locator(".menu summary").click();
  await p.locator(".menu a").nth(1).click();
  await p.locator(".mobile").click();
  await p.locator("aside button").nth(2).click();
  await p.locator("h1").filter({ hasText: "Projects" }).waitFor();
  const staticPage = await browser.newPage({
    javaScriptEnabled: false,
    forcedColors: "active",
    viewport: { width: 640, height: 480 },
  });
  monitor(staticPage);
  await staticPage.goto(root);
  assert(await staticPage.getByText("Written in Blood.", { exact: true }).last().isVisible());
  await staticPage.locator(".architecture summary").nth(1).click();
  assert(await staticPage.getByText(/The Win service/).isVisible());
  assert.equal(await staticPage.evaluate(() => document.documentElement.scrollWidth), 640);
  assert.deepEqual(problems, []);
  const results = {
    browser: browser.version(),
    bytes,
    files: actual.length,
    links: seen.size,
    audits,
    sizes,
    violations: 0,
  };
  writeFileSync("review-output/checks.json", JSON.stringify(results, null, 2));
  console.log(
    "Static artifact, privacy, keyboard, copy, responsive, queue, demo, routes and no-script checks passed",
    bytes,
  );
} finally {
  await browser.close();
  server.close();
}
