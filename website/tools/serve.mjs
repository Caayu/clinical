import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { serve } from "./server.mjs";
import { report } from "./report.mjs";
const review = process.argv.includes("--open");
if (!existsSync("dist/index.html")) throw Error("Run npm run build first.");
if (review) report();
const server = await serve(review, review ? 47891 : 0);
for (const route of review ? ["/clinical/", "/review/", "/review/report.html"] : ["/clinical/"]) {
  const url = server.url + route;
  console.log(url);
  if (review && process.platform === "win32")
    spawn("rundll32.exe", ["url.dll,FileProtocolHandler", url], {
      windowsHide: true,
      stdio: "ignore",
    }).unref();
}
console.log("Press Ctrl+C to stop this preview.");
