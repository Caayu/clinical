import { chromium } from "playwright";
export const launch = () =>
  chromium.launch({ channel: process.platform === "win32" ? "chrome" : undefined });
export const sizes = [
  [320, 568],
  [360, 800],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
  [3440, 1440],
];
export async function ready(page, url) {
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
}
