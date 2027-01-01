import { existsSync } from "node:fs";
import { file, repo, icon, escape } from "./layout.ts";
const architecture = [
  [
    "Blood core",
    "Blood coordinates discovery, operation reports, and transactional scheduling. The CLI, HTTP handlers, and MCP tools call the same scheduling functions.",
    "src/scheduler.blood",
    "src/operations.blood",
  ],
  [
    "Native adapters",
    "The Win service exposes a small C interface to Win32, PDH counters, directory notifications, Winsock, and WinSQLite.",
    "native/platform.c",
    "native/metrics.h",
    "native/io.h",
  ],
  [
    "SQLite",
    "Blood sends SQL and parameters through the native adapter. SQLite stores checkpoints, samples, and leases locally in WAL mode.",
    "src/storage.blood",
    "src/maintenance.blood",
  ],
  [
    "CLI",
    "The executable dispatches commands. Its run wrapper waits for admission, launches the child, renews the lease, and records the result.",
    "src/main.blood",
    "src/scheduler.blood",
  ],
  [
    "MCP",
    "A local agent talks JSON-RPC over STDIO. Read-only tools are the default. A fixed launch identity scopes report and lease writes.",
    "src/mcp.blood",
  ],
  [
    "Dashboard",
    "The browser renders React components and TypeScript data bindings. Tailwind and CSS provide the local dashboard styles.",
    "ui/src/main.tsx",
    "ui/src/useDesk.tsx",
  ],
  [
    "Local browser",
    "The Windows server serves bundled assets over loopback. The installed dashboard posts to local HTTP routes. The browser demo uses a separate synthetic data source.",
    "src/server.blood",
    "ui/src/data.ts",
    "ui/src/demo.ts",
  ],
];
const link = (path: string) => `<a href="${repo}/blob/main/${path}">${path} ${icon("out")}</a>`;
function snippet(path: string, name: string) {
  const lines = file("../" + path).split(/\r?\n/);
  const first = lines.findIndex((s) => s.startsWith("priv fn " + name + "("));
  const end = lines.indexOf("}", first);
  if (first < 0 || end < first || end - first > 12) throw Error("Review the source excerpt in " + path);
  const code = escape(lines.slice(first, end + 1).join("\n")).replace(
    /(&quot;.*?&quot;)|\b(priv|fn|needs|if|return|let|mut)\b|\b(Win|u64|str|u8)\b/g,
    (s, literal, keyword) =>
      `<span class="${literal ? "literal" : keyword ? "keyword" : "type"}">${s}</span>`,
  );
  return `<figure class="code"><figcaption>${link(path + "#L" + (first + 1) + "-L" + (end + 1))}</figcaption><pre><code>${code}</code></pre></figure>`;
}
export const engineering = `<section class="dark" id="blood"><div class="wrap chapter">
 <div class="split"><div><h2>Written in Blood.</h2><p>One Windows executable owns the queue. Blood starts a write transaction before advancing it, so two clients cannot claim the same exclusive slot.</p>
 <a class="link" href="https://blood-lang.org/">Discover Blood ${icon("out")}</a></div>
 <div>${snippet("src/scheduler.blood", "schedule")}<details><summary>How native results cross into Blood</summary><p>The C adapter reuses its output buffer. Blood copies each result before the next call.</p>${snippet("src/storage.blood", "result")}</details></div></div>
 <h3>Inside Clinical <small>Windows x64</small></h3>
 <div class="architecture">${architecture.map(([name, role, ...paths], i) => `<details name="component" ${i === 0 ? "open" : ""}><summary>${name}</summary><div><p>${role}</p>${paths.map(link).join("")}</div></details>`).join("")}</div>
 <p class="fine">Blood accounts for 88.8% of backend source bytes in Clinical 0.4.0-alpha.1. <a href="${repo}/blob/main/scripts/count.mjs">Counting method</a> — tracked Blood and native C/header files, UTF-8 with LF line endings. The React dashboard is outside this count. Clinical is an independent project.</p>
</div></section>`;
// Keep the reference cohort intact when the next candidate archives these results.
const archive = "../docs/PERFORMANCE-002.md";
const report = file(existsSync(archive) ? archive : "../docs/PERFORMANCE.md");
const metrics = ["Live", "Projects", "Operations", "Settings", "Legacy artifacts", "MCP"];
function row(name: string) {
  const cells = report
    .split(/\r?\n/)
    .find((line) => line.startsWith("| " + name + " |"))
    ?.split("|")
    .map((x) => x.trim());
  if (!cells) throw Error("Performance report changed. Review " + name);
  return cells.slice(1, -1);
}
const bars = metrics
  .map((name) => {
    const [, before, now] = row(name);
    if (![before, now].every((v) => +v >= 0 && +v <= 8)) throw Error("Chart domain needs review");
    return `<tr><th scope="row">${name}</th><td><svg viewBox="0 0 800 38" preserveAspectRatio="none" aria-hidden="true"><rect width="${+before * 100}" height="15" fill="var(--sub)"/><rect y="21" width="${+now * 100}" height="15" fill="var(--red)"/></svg></td><td>${before}</td><td>${now}</td></tr>`;
  })
  .join("");
export const performance = `<section class="wrap chapter" id="performance"><div class="split">
 <div><h2>Usage at scale.</h2><p>In a synthetic test of 10 million events, daily summaries took 6.26 ms at P95. Monthly summaries took 30.86 ms. Each query used 31 warm samples.</p><a class="link" href="${repo}/blob/main/docs/USAGE-PERFORMANCE.md">See the 0.4 measurements ${icon("out")}</a><h3>Earlier benchmarks · 0.2</h3><p>Warm HTTP reads took less than 7 ms at the 95th percentile on the reference machine. The live route slowed from 4.24 to 5.42 ms.</p>
 <p>Clinical 0.2.0-rc.1 · Blood 0.0.29 release<br>Windows 11 x64 · 16 logical processors · 32 GiB RAM</p>
 <a class="link" href="${repo}/blob/6309ef7/docs/PERFORMANCE.md">Full measurement report ${icon("out")}</a></div>
 <div><table class="bars"><caption>Warm HTTP requests · P95 in ms</caption><thead><tr><th>Route</th><th>0–8 ms</th><th>Previous</th><th>Clinical</th></tr></thead><tbody>${bars}</tbody></table>
 <p class="fine">One warmup, then 30 sequential requests per route including transfer and parsing. Nearest-rank P95. The snapshot included roughly 460,000 artifacts.</p></div></div>
 <div class="measurements">
 <details><summary>CPU and memory <span>0.2602% · 37.04 MiB</span></summary><p>Over 30 seconds without an active dashboard workload, the three native processes used 0.2602% of total CPU capacity, up from 0.1200%. The watcher accounted for most of the increase. Combined final working sets rose from 36.62 to 37.04 MiB. Background activity was uncontrolled.</p></details>
 <details><summary>Startup and CLI <span>425 ms · 16.38 ms</span></summary><p>A single warm-index launch took 425 ms from executable start to data and fonts at 2560 × 1440. CLI status P95 rose from 13.07 to 16.38 ms across 20 fresh processes. Startup and CLI timings measure different work.</p></details>
 <details><summary>Storage and indexing <span>0.88 ms · 528 ms</span></summary><p>SQLite P95 was 0.88 ms across 100 reads of 100 rows on a separate Node connection. In a different synthetic 460,000-row fixture, first use took 465 ms for the type index and 528 ms for the project index. A rare warm substring search took 267 ms.</p></details>
 <details><summary>Concurrent reservations <span>Scope and limits</span></summary><p>The <a href="${repo}/blob/6309ef7/tests/queue.mjs">queue test</a> checks that three cooperating exclusive jobs run in sequence. It measures correctness. No throughput estimate follows from this test. Other development tools were active during the performance study.</p></details></div>
</section>`;
