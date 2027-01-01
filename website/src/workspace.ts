import { base, icon, repo, escape } from "./layout.ts";
const source = "../../ui/src/demo.ts";
type Sample = { cpu: number; gpu: number; ram: number };
type Operation = {
  id: string;
  owner: string;
  branch: string;
  state: string;
  last: { next: string; milestone: string };
  files: string[];
};
const { demoApi, cover } = await import(source);
const operations: Operation[] = demoApi("operations").slice(0, 3);
const history: Sample[] = demoApi("live").history.slice(0, 61).reverse();
const cpu = history.map((s) => s.cpu / 10);
const trace = cpu.map((v, i) => `${i ? "L" : "M"}${i * 10} ${190 - v * 1.8}`).join("");
export const workspace = `
<section class="wrap split chapter" id="overview">
 <div><h2>See everything.</h2><p>Five agents, three branches, one machine. Follow each reported operation back to its worktree before you switch terminals.</p>
 <a class="link" href="${base}demo/">Explore the workspace ${icon("arrow")}</a></div>
 <div class="ledger"><h3>Operations <small>Sample data</small></h3>
 ${operations.map((o) => `<details name="reports"><summary><b>${o.id}</b><span>${o.owner}</span><code>${o.branch}</code><span class="state">${o.state}</span></summary><p>${o.last.milestone}. Next step — ${o.last.next.toLowerCase()}.</p></details>`).join("")}</div>
</section>
<section class="band"><div class="wrap split reverse chapter" id="telemetry">
 <div><h2>Know what<br>is running.</h2><p>Read process names alongside total CPU, memory, GPU, and disk activity. A process name is a clue. Agents report their own intent and progress.</p><p>Inspect five minutes of simulated CPU activity in five-second steps.</p></div>
 <figure class="plot">
 <figcaption>CPU <output id="reading" for="inspect">${cpu.at(-1)}% · Now</output></figcaption>
 <div class="chart"><svg viewBox="0 0 600 200" aria-hidden="true" preserveAspectRatio="none">
 <defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".21"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
 <path d="${trace}V190H0Z" fill="url(#wash)"/><path class="series" d="${trace}" pathLength="1" stroke="currentColor" stroke-width="2.6" fill="none"/>
 <path id="hair" stroke="currentColor" stroke-dasharray="4 3" d="M600 0V200"/><circle id="point" cx="600" cy="${190 - cpu[60] * 1.8}" r="6" fill="currentColor"/></svg></div>
 <input class="requires-js" type="range" id="inspect" aria-label="Inspect CPU sample" min="0" max="60" value="60" data-series="${cpu.join(",")}">
 <div class="axis"><span>−5 min</span><span>−2:30</span><span>Now</span></div>
 <details><summary>CPU samples · 0–100%</summary><table><thead><tr><th>Seconds ago</th><th>CPU</th></tr></thead><tbody>${cpu.map((n, i) => `<tr><td>${(60 - i) * 5}</td><td>${n}%</td></tr>`).join("")}</tbody></table></details></figure>
</div></section>`;
export const collision = `<section class="wrap chapter" id="scheduler">
 <div class="split"><h2>Avoid collisions.</h2><p>A shader build and a GPU render are already running. What happens if another agent starts a benchmark? Compare both paths in this educational simulation.</p></div>
 <div class="sim">
 <div class="choices requires-js" role="group" aria-label="Workload mode"><button aria-pressed="true" data-coord="yes">Coordinated workload</button><button aria-pressed="false" data-coord="no">Uncoordinated workload</button></div>
 <div class="tracks" id="tracks">
 ${[
   ["Compile", "Codex", "CPU", "Building shaders", "FLX-086"],
   ["Render", "Claude Code", "GPU", "Rendering the north passage", "MRD-217"],
   ["Benchmark", "Gemini CLI", "Exclusive", "Measuring frame time", "MRD-212"],
 ]
   .map(
     ([task, agent, resource, detail, id], i) =>
       `<details><summary><b>${task}</b><span class="agent">${agent}</span><span class="track"><i></i></span><span class="condition">${i === 2 ? "Ready" : "Running"}</span></summary><p>${id} · ${agent} · ${resource} — ${detail}. <span class="lease">${i === 2 ? "No request yet." : "Reservation active."}</span></p></details>`,
   )
   .join("")}
 </div>
 <div class="simulation"><div class="actions requires-js"><button class="btn primary" id="advance">Request benchmark</button><button id="reset" class="btn">${icon("reset")} Reset</button></div>
 <p role="status" id="outcome">Inspect a row to see who holds each reservation.</p></div>
 <noscript>With coordination the benchmark waits for both leases to end. Without coordination all three jobs can overlap.</noscript></div>
 <p class="fine">Only cooperating clients that share a Clinical database honor these reservations. Other processes can still interfere.</p>
</section>`;
const op = operations[0];
export const handoff = `<section class="band"><div class="wrap split chapter" id="checkpoint">
 <div><h2>Never lose the next step.</h2><p>Leave a checkpoint before closing a session. The next agent can recover the branch, changed files, and next action without reading your chat history.</p></div>
 <div class="receipt"><h3>${icon("branch")} ${op.id}<small>Sample checkpoint</small></h3><dl>${[
   ["Branch", op.branch],
   ["Files", op.files.join(" · ")],
   ["Milestone", op.last.milestone],
   ["Next", op.last.next],
 ]
   .map(([k, v]) => `<div><dt>${k}</dt><dd>${escape(v)}</dd></div>`)
   .join("")}</dl>
 <details><summary>Resume in a new session</summary><code>.\\clinical.exe resume ${op.id} compact</code><p>${op.id} · ${op.state} · ${op.last.milestone} · ${op.last.next}</p></details></div>
</div></section>
<section class="wrap split reverse chapter" id="artifacts">
 <div><h2>Inspect the result.</h2><p>Find the files an operation produced. Drag the divider to compare two sample renders from the artifact library, or use the arrow keys.</p>
 <a href="${base}demo/" class="link">Try Artifacts in the demo ${icon("arrow")}</a></div>
 <figure class="compare">
 <div class="images"><img width="320" height="180" loading="lazy" src="${base}render-b.svg" alt="Alternate terrain with a lower ridge and warm sky"><img width="320" height="180" loading="lazy" src="${base}render-a.svg" alt="First terrain study with a high central ridge">
 <span aria-hidden="true">↔</span>
 <input type="range" class="requires-js" min="0" max="100" value="49" aria-label="Portion of image A" id="compare"></div>
 <figcaption class="axis"><span>A / north-pass-01.png</span><span>B / north-pass-09.png</span></figcaption></figure>
</section>
<section class="wrap split chapter connectors" id="mcp"><div><h2>Connect your tools.</h2><p>Start a local Model Context Protocol server over standard input and output. Read the queue, inspect worktrees, or give one trusted client permission to report its own work.</p>
 <a class="link" href="${repo}/blob/main/docs/MCP.md">Read the MCP guide ${icon("out")}</a></div><div>
 <h3>Client setup <small>STDIO</small></h3>
 ${[
   ["Codex", "codex.toml"],
   ["Claude Code", "claude-gemini.json"],
   ["Gemini CLI", "claude-gemini.json"],
 ]
   .map(
     ([name, path]) =>
       `<a class="config" href="${repo}/blob/main/examples/${path}"><b>${name}</b><code>${path}</code>${icon("out")}</a>`,
   )
   .join("")}
 <p class="fine">Read-only by default. The client identity limits writes to its own reports and reservations.</p></div>
</section>`;
export const renders = [0, 8].map((i) => decodeURIComponent(cover(i).split(",")[1]));
