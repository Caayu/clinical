import { base, icon, repo, ctas, escape } from "./layout.ts";
const guides = [
  [
    "Getting started",
    "Open a sample workspace and follow one operation.",
    "README.md#follow-one-operation-across-sessions",
  ],
  ["Installation", "Plan a fresh checkout, upgrade, or rollback.", "docs/INSTALLATION.md"],
  ["Command line", "Scan a project, check status, and resume a report.", "docs/CLI.md"],
  ["MCP integration", "Choose read-only or scoped access for an agent.", "docs/MCP.md"],
  [
    "Operations",
    "Record a milestone and hand off the next action.",
    "skills/clinical-operation/SKILL.md",
  ],
  [
    "Resource scheduling",
    "Reserve hardware and run an exclusive benchmark.",
    "docs/CLI.md#cooperative-scheduling",
  ],
  ["Privacy and security", "Review what stays on disk and how access is scoped.", "docs/SECURITY.md"],
  ["Architecture", "Follow an HTTP request through the Windows application.", "docs/ARCHITECTURE.md"],
  [
    "Troubleshooting",
    "Check discovery limits, missing counters, and queue behavior.",
    "docs/LIMITATIONS.md",
  ],
  ["Contributing", "Build, test, and prepare a focused change.", "CONTRIBUTING.md"],
];
export const docs = `<div class="wrap guide chapter"><h1 class="page-title">Clinical documentation.</h1><p>Choose a task to open its maintained guide on GitHub.</p>${ctas}
 <div class="guide-list">${guides.map(([title, detail, path]) => `<a href="${repo}/blob/main/${path}"><strong>${title}</strong><span>${detail}</span>${icon("out")}</a>`).join("")}</div></div>`;
function command(line: string) {
  return `<div class="command"><code>${escape(line)}</code><button class="copy requires-js" aria-label="Copy ${escape(line)}">${icon("copy")}<span role="status">Copy</span></button></div>`;
}
const build = ["git clone https://github.com/Caayu/clinical.git", "cd clinical", ".\\scripts\\build.ps1"]
  .map(command)
  .join("");
export const setup = `<section class="wrap chapter setup"><h1 class="page-title">Run it locally.</h1><p>Clinical 0.2.0-rc.1 is a review candidate for Windows 11 x64. Build from source or <a href="${base}demo/">explore the interactive demo</a>. The earlier Conductor download is a different release.</p>
 <div class="guide-list"><h2>Build from source</h2><p>Install Git, Node.js 24 with npm, <a href="https://github.com/anomalyco/blood/releases/tag/v0.0.29">Blood 0.0.29</a>, Visual Studio Clang, and the Windows SDK. You’ll need a browser and Windows SQLite with JSON support. Run these commands in PowerShell.</p>${build}
 <h2>Start a new workspace</h2><p>Already using Conductor? Read the <a href="${repo}/blob/main/docs/INSTALLATION.md#upgrade-and-rollback">upgrade guide</a> before running Clinical. For a fresh setup, replace the example path with the folder you want to index.</p>
 ${["$env:CLINICAL_ROOT = 'D:\\Studio'", ".\\clinical.exe scan", ".\\START-CLINICAL.bat"].map(command).join("")}
 <details><summary>CLI quick start</summary><p>Check the running workspace and its cooperative queue. Closing a browser tab leaves the server running. Use the last command to stop it.</p>${["status", "queue", "stop"].map((c) => command(".\\clinical.exe " + c)).join("")}</details>
 <details><summary>MCP setup</summary><p>Configure your client to launch the absolute executable path with the <code>mcp</code> argument. The first command starts a read-only STDIO server. The second enables scoped writes for a trusted client. Choose a distinct identity for each client.</p>${command(".\\clinical.exe mcp")}${command(".\\clinical.exe mcp --agent studio-1")}<a class="link" href="${repo}/blob/main/docs/MCP.md">Client configuration ${icon("out")}</a></details>
 <a class="link" href="${base}docs/">All guides ${icon("arrow")}</a></div></section>`;
export const install = `<section class="band"><div class="wrap chapter split" id="install"><div><h2>Run it locally.</h2><p>Build the Windows review candidate from source. You’ll need Blood 0.0.29, Visual Studio Clang, the Windows SDK, Git, and Node.js 24.</p><div class="actions"><a class="btn primary" href="${base}install/">Installation guide ${icon("arrow")}</a><a class="btn" href="${base}docs/">Documentation</a></div></div>
 <div><h3>PowerShell <small>Windows 11 x64</small></h3>${build}<a class="link" href="${repo}">View on GitHub ${icon("out")}</a></div></div></section>`;
