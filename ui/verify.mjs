import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("../.local", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage();
  const issues = [];
  page.on("pageerror", (e) => issues.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) issues.push(r.url() + " " + r.status());
  });
  for (const [width, height] of [
    [1366, 768],
    [1920, 1080],
    [2560, 1440],
  ]) {
    await page.setViewportSize({ width, height });
    const start = Date.now();
    await page.goto(
      "http://127.0.0.1:" + (process.env.CLINICAL_PORT || 47631),
    );
    await page
      .locator(".meters strong,tbody tr")
      .first()
      .waitFor({ timeout: 5000 })
      .catch(() => {});
    console.log(
      width,
      Date.now() - start,
      await page.locator("h1").textContent(),
      await page.locator(".status").textContent(),
      issues,
    );
    await page.screenshot({ path: "../.local/" + width + ".png" });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
  }
  for (let i = 1; i <= 10; i++) {
    await page.locator("aside button").nth(i).click();
    if (i === 9) await page.locator(".usage").waitFor();
    await page.waitForTimeout(300);
    console.log(
      await page.locator("h1").textContent(),
      await page.locator(".meters strong,tbody tr").count(),
    );
  }
  await page.keyboard.press("Control+k");
  await page.locator(".palette").waitFor();
  await page.keyboard.press("Escape");
  assert.deepEqual(issues, []);
} finally {
  await browser.close();
}
