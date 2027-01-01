import { base, icon, repo, ctas, escape } from "./layout.ts";
const guides = [
  ["Token usage", "Compare input, output and cache across projects and agents.", "docs/USAGE.md"],
  ["Data coverage", "Check which clients expose usage and where totals can overlap.", "docs/USAGE-LIMITATIONS.md"],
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
const download = "$file = 'Clinical-0.4.0-alpha.1-win-x64.zip'\n$url = \"https://github.com/Caayu/clinical/releases/download/v0.4.0-alpha.1/$file\"\ncurl.exe -fL -o $file $url\nif ($LASTEXITCODE) { throw 'Download failed' }\n$sum = curl.exe -fsSL \"$url.sha256\"\nif ($LASTEXITCODE -or !($sum -match '^([0-9a-f]{64})  Clinical-0\\.4\\.0-alpha\\.1-win-x64\\.zip$')) { throw 'Invalid checksum file' }\nif ((Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne $Matches[1]) { throw 'Checksum mismatch' }\nExpand-Archive -LiteralPath $file -DestinationPath .\\Clinical-0.4.0-alpha.1";
const buttons = `<div class="actions"><a class="btn primary" href="https://github.com/Caayu/clinical/releases/download/v0.4.0-alpha.1/Clinical-0.4.0-alpha.1-win-x64.zip">Download ZIP ${icon("down")}</a><a class="btn" href="https://github.com/Caayu/clinical/releases/download/v0.4.0-alpha.1/Clinical-0.4.0-alpha.1-win-x64.zip.sha256">SHA-256</a></div>`;
export const setup = `<section class="wrap chapter setup"><h1 class="page-title">Run it locally.</h1><p>Clinical 0.4.0-alpha.1 · Windows 11 x64 · Portable preview</p>${buttons}
 <p>Extract the entire ZIP to a new folder. Open <code>Clinical</code> and double-click <code>START-CLINICAL.bat</code>. Keep the dashboard files beside the executable. No compiler required. Git enables repository details.</p>
 <p>This preview is unsigned. Check the archive against the published SHA-256 before opening it. PowerShell must allow local scripts. Back up existing workspaces before upgrading. <a href="${repo}/releases/tag/v0.4.0-alpha.1">Release notes</a></p>
 <h2>Download with PowerShell</h2><p>Run in a fresh folder. This verifies and extracts the archive without starting Clinical.</p>${command(download)}
 <div class="guide-list"><h2>Build from source</h2><p>Install Git, Node.js 24 with npm, <a href="https://github.com/anomalyco/blood/releases/tag/v0.0.29">Blood 0.0.29</a>, Visual Studio Clang, and the Windows SDK. You’ll need a browser and Windows SQLite with JSON support. Run these commands in PowerShell.</p>${build}
 <h2>Start a new workspace</h2><p>Already using Conductor? Read the <a href="${repo}/blob/main/docs/INSTALLATION.md#upgrade-and-rollback">upgrade guide</a> before running Clinical. For a fresh setup, replace the example path with the folder you want to index.</p>
 ${["$env:CLINICAL_ROOT = 'D:\\Studio'", ".\\clinical.exe scan", ".\\START-CLINICAL.bat"].map(command).join("")}
 <details><summary>CLI quick start</summary><p>Check the running workspace and its cooperative queue. Closing a browser tab leaves the server running. Use the last command to stop it.</p>${["status", "queue", "stop"].map((c) => command(".\\clinical.exe " + c)).join("")}</details>
 <details><summary>MCP setup</summary><p>Configure your client to launch the absolute executable path with the <code>mcp</code> argument. The first command starts a read-only STDIO server. The second enables scoped writes for a trusted client. Choose a distinct identity for each client.</p>${command(".\\clinical.exe mcp")}${command(".\\clinical.exe mcp --agent studio-1")}<a class="link" href="${repo}/blob/main/docs/MCP.md">Client configuration ${icon("out")}</a></details>
 <a class="link" href="${base}docs/">All guides ${icon("arrow")}</a></div></section>`;
export const install = `<section class="band"><div class="wrap chapter split" id="install"><div><h2>Get Clinical.</h2><p>Windows 11 x64 · 0.4.0-alpha.1</p><p>Download the portable preview and extract it to a new folder. Open START-CLINICAL.bat to launch the dashboard.</p>${buttons}</div>
 <div><h3>Before you start</h3><p>This build is unsigned. Verify the checksum before opening it. Token collection stays off until you enable it.</p><a class="link" href="${base}install/">PowerShell instructions and source build ${icon("arrow")}</a></div></div></section>`;
