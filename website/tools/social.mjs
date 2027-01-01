import { launch, ready } from "./browser.mjs";
import { serve } from "./server.mjs";
const server = await serve(true);
const browser = await launch();
try {
  const page = await browser.newPage({ timezoneId: "UTC", locale: "en-US", reducedMotion: "reduce" });
  for (const mobile of [false, true]) {
    await page.setViewportSize(mobile ? { width: 430, height: 730 } : { width: 1520, height: 850 });
    await ready(page, server.url + "/clinical/demo/");
    await page.locator(".meters strong").first().waitFor();
    await page.addStyleTag({ content: ".web-banner{display:none}#root aside,#root header{top:0}" });
    for (const shift of ["day", "night"]) {
      await page.getByRole("button", { name: shift + " shift" }).click();
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: "dist/" + (mobile ? "mobile" : "vitals") + "-" + shift + ".png" });
    }
  }
  await page.getByRole("button", { name: "Day Shift" }).click();
  await page.setViewportSize({ width: 1200, height: 630 });
  await ready(page, server.url + "/clinical/");
  await page.addStyleTag({
    content: `header,footer,main>*:not(.hero),.actions,.lead{display:none}
 .hero{min-height:630px;width:1080px;margin:auto;display:grid;grid-template-columns:52% 48%}
 .hero h1{font-size:121px;letter-spacing:-.06em}
 .tagline{font-size:46px;max-width:12em}
 .signature{font-size:24px;margin-bottom:26px}
 .wave{margin-inline:-4% -11%}.field text{font-size:23px}
 `,
  });
  await page.screenshot({ path: "dist/social.png" });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
    for (const key of ["a", "b", "c"]) {
      await ready(page, server.url + "/review/" + key + "/");
      await page.screenshot({ path: "review-output/" + key + width + ".png" });
    }
  }
} finally {
  await browser.close();
  server.close();
}
