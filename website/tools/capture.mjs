import { launch, ready, sizes } from "./browser.mjs";
import { serve } from "./server.mjs";
import { mkdirSync, writeFileSync, existsSync, copyFileSync, readFileSync } from "node:fs";
import { report } from "./report.mjs";
const server = await serve(true);
const browser = await launch();
const folder = "review-output/",
  final = folder + "final/";
mkdirSync(final, { recursive: true });
const items = [];
const add = (title, image, link = "/clinical/", note = "", before = "") =>
  items.push({ title, image, link, note, before });
const proposals = [
  [
    "a",
    "Clinical Precision",
    "Recommended direction. A red signal illustration pairs a bold name with a two-line promise. The revised opening leaves more space between letters and brings Vitals higher.",
  ],
  [
    "b",
    "Blood Lineage",
    "A condensed name and a command prompt give the language priority. The product appears later, especially on large screens.",
  ],
  [
    "c",
    "The Living Dashboard",
    "The large workspace is immediate. Open the prototype to inspect the sample chart below it. The identity is less distinctive at first glance.",
  ],
];
for (const [key, title, note] of proposals) {
  for (const width of [1440, 390])
    add(
      key.toUpperCase() + " · " + title + " / " + width,
      key + width + ".png",
      "/review/" + key + "/",
      note,
    );
}
try {
  const page = await browser.newPage({ reducedMotion: "reduce", locale: "en-US", timezoneId: "UTC" });
  const root = server.url + "/clinical/";
  const home = (url) => ready(page, root + url);
  const shoot = async (name, fullPage = false) => {
    await page.evaluate(async () => {
      await Promise.all(
        [...document.images].map((img) => {
          img.loading = "eager";
          return img.decode();
        }),
      );
      await document.fonts.ready;
    });
    await page.screenshot({ path: final + name + ".png", fullPage });
    return "final/" + name + ".png";
  };
  const size = (width, height) => page.setViewportSize({ width, height });
  for (const [width, height] of sizes) {
    await size(width, height);
    await home("");
    const initial = "first/" + width + ".png";
    const previous = existsSync(folder + initial)
      ? initial
      : [390, 1440].includes(width)
        ? "a" + width + ".png"
        : "";
    const image = await shoot(width);
    add(
      "Day Shift · " + width + " × " + height,
      image,
      "/clinical/",
      "Recommended opening. Select the operation marker to visit its checkpoint.",
      previous,
    );
    if ([390, 768, 1440, 2560].includes(width)) {
      add("Full page · Day / " + width, await shoot("home" + width, true));
      await page.getByRole("button", { name: "Night Shift" }).click();
      add("Night Shift · " + width, await shoot("night" + width));
      add("Full page · Night / " + width, await shoot("night-full" + width, true));
      await page.getByRole("button", { name: "Day Shift" }).click();
    }
    if ([390, 1440].includes(width)) {
      for (const route of ["docs", "install", "demo"]) {
        await home(route + "/");
        if (route === "demo") await page.locator(".meters strong").first().waitFor();
        for (const shift of ["Day", "Night"]) {
          await page.getByRole("button", { name: shift + " Shift", exact: true }).click();
          const name = route + (shift === "Day" ? "" : "-night-") + width;
          add(
            { docs: "Documentation", install: "Installation", demo: "Interactive demo" }[route] +
              " · " +
              shift +
              " / " +
              width,
            await shoot(name, true),
            "/clinical/" + route + "/",
          );
        }
        await page.getByRole("button", { name: "Day Shift", exact: true }).click();
      }
    }
  }
  await size(1440, 900);
  await home("");
  for (const [id, title] of [
    [".hero", "Typography and identity"],
    ["#telemetry", "Sample inspection"],
    ["#scheduler", "Cooperative queue"],
    ["#artifacts", "Artifact comparison"],
    ["#blood", "Blood and architecture"],
    ["#performance", "Measured latency"],
  ]) {
    if (id === "#scheduler") {
      await page.locator("#advance").click();
      await page.locator(".tracks summary").first().click();
    }
    if (id === "#telemetry") await page.locator("#inspect").press("Home");
    if (id === "#artifacts") await page.locator("#compare").press("ArrowRight");
    await page.locator(id).scrollIntoViewIfNeeded();
    const name = id.slice(1) + ".png";
    await page.locator(id).screenshot({ path: final + name });
    add(title, "final/" + name, "/clinical/" + (id[0] === "#" ? id : ""));
  }
  add("Social preview · 1200 × 630", "/clinical/social.png", "/clinical/social.png");
  const viewport = { width: 1366, height: 768 };
  const film = await browser.newContext({
    viewport,
    locale: "en-US",
    timezoneId: "UTC",
    recordVideo: { dir: "../.local/web-film", size: viewport },
  });
  const tab = await film.newPage();
  const pause = (ms = 1000) => tab.waitForTimeout(ms);
  const focus = async (s) => {
    await tab.locator(s).evaluate((el) => el.scrollIntoView({ block: "center" }));
    await pause(700);
  };
  await ready(tab, root);
  await pause(1250);
  await tab.getByRole("button", { name: "Night Shift" }).click();
  await pause();
  await focus("#telemetry");
  const chart = await tab.locator(".chart").boundingBox();
  for (let i = 0; i < 45; i++) {
    await tab.mouse.move(chart.x + (chart.width * i) / 45, chart.y + 50);
    await pause(32);
  }
  await focus("#scheduler");
  for (let i = 0; i < 3; i++) {
    await tab.locator("#advance").click();
    await pause(1200);
  }
  await focus("#artifacts");
  const div = await tab.locator("#compare").boundingBox();
  await tab.mouse.move(div.x + div.width * 0.49, div.y + div.height / 2);
  await tab.mouse.down();
  for (let i = 0; i <= 60; i++) {
    await tab.mouse.move(
      div.x + div.width * (0.49 + 0.37 * Math.sin(i * 0.105)),
      div.y + div.height / 2,
    );
    await pause(25);
  }
  await tab.mouse.up();
  await focus("#blood");
  await tab.locator(".architecture summary").nth(2).click();
  await pause();
  await ready(tab, root + "demo/");
  await tab.locator(".meters strong").first().waitFor();
  await pause(1200);
  await tab.keyboard.press("Control+k");
  await pause(1000);
  await tab.keyboard.press("Escape");
  await tab.locator(".timeline button").first().click();
  await pause(1500);
  const video = tab.video();
  await film.close();
  await video.saveAs(folder + "tour.webm");
  await video.delete();
  add("Motion and interaction tour", "tour.webm");
  copyFileSync("review/index.html", folder + "index.html");
  writeFileSync(folder + "items.js", "const items = " + JSON.stringify(items, null, 2));
  report();
  await ready(page, server.url + "/review/");
  if ((await page.locator("option").count()) !== items.length) throw Error("Review items missing");
  await page.getByText("Next", { exact: true }).click();
  const pending = await page.locator("#progress").innerText();
  if (!pending.includes(items.length + " pending")) throw Error("Initial decision state");
  await page.locator("#picker").selectOption({ index: items.length - 1 });
  await page.locator("video").evaluate(async (v) => {
    v.muted = true;
    await v.play();
  });
  await page.waitForFunction(() => document.querySelector("video").currentTime > 0);
  const downloads = page.waitForEvent("download");
  await page.getByText("Export JSON").click();
  const download = await downloads;
  const decisions = JSON.parse(readFileSync(await download.path(), "utf8"));
  if (!decisions.every((item) => item.decision === "Pending" && !item.feedback))
    throw Error("Unexpected review data");
  console.log("Captured " + items.length + " review items. Pending export verified.");
} finally {
  await browser.close();
  server.close();
}
