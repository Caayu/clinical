import { base, ctas, signature, icon, repo } from "./layout.ts";

// A family of displaced Bezier strokes. The illustration is separate from measured data.
export function signal() {
  const tracks = Array.from({ length: 52 }, (_, i) => {
    const t = i / 51,
      s = Math.sin(t * Math.PI),
      x = 90 * t,
      y = 180 * t;
    const path =
      `M0 ${262 + y * 0.2} C95 ${262 + y * 0.2} 93 ${222 - y * 0.3} ${158 + x} ${247 + y * 0.15}
 S${223 + x} ${338 - y * 0.6} ${265 + x} ${185 + y * 0.38}
 C${302 + x} ${68 + y * 1.1} ${312 + x} ${350 - y * 0.2} ${344 + x} ${192 + y * 0.51}
 C${361 + x} ${130 + y * 0.65} ${372 + x} ${28 + 130 * t * t} ${392 + x} ${28 + 130 * t * t}
 C${436 + x} ${28 + 130 * t * t} ${438 + x} ${394 - y * 0.42} ${499 + x} ${394 - y * 0.42}
 C${543 + x} ${394 - y * 0.42} ${539 + x} ${186 + y * 0.25} ${592 + x} ${186 + y * 0.25}
 S${637 + x} ${312 - y * 0.47} ${699 + x * 0.54} ${253 - y * 0.1}
 S${785 + x * 0.2} ${275 - y * 0.24} 860 ${254 - y * 0.09}`.replace(/\d+\.\d+/g, (n) =>
        Number(n).toFixed(1),
      );
    return `<path d="${path}" opacity="${(0.38 + 0.55 * s).toFixed(2)}"/>`;
  }).join("");
  const ticks = Array.from({ length: 81 }, (_, i) => `M${30 + 10 * i} 445v-${i % 5 ? 5 : 12}`).join("");
  return `<svg class="field" viewBox="0 0 860 470" fill="none" aria-hidden="true">
 <defs><pattern id="paper" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" stroke="currentColor" opacity=".14"/><path d="M25 23v4m-2-2h4" stroke="currentColor" opacity=".17"/></pattern>
 <linearGradient id="edge"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".15" stop-color="#fff"/><stop offset=".86" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <mask id="fade"><rect width="860" height="470" fill="url(#edge)"/></mask></defs>
 <g mask="url(#fade)"><path d="M0 0H860V445H0Z" fill="url(#paper)"/>
 <path d="${ticks}M0 445H860M0 250H860" stroke="currentColor" opacity=".28"/>
 <g stroke="var(--red)" stroke-width="1.25">${tracks}</g></g>
 <path class="cursor" d="M392 28V445M392 28H546" stroke="var(--red)" stroke-dasharray="4 5" opacity=".75"/>
 <circle cx="392" cy="28" r="10" fill="var(--paper)" stroke="var(--red)"/><circle cx="392" cy="28" r="5" fill="var(--red)"/>
 <g fill="currentColor" font-family="Kinky,monospace" font-size="16"><text x="559" y="33">MRD-217</text><text x="187" y="469">−30s</text><text x="388" y="469">−20s</text><text x="588" y="469">−10s</text></g></svg>`;
}
const message = `<p class="lead">Monitor AI coding agents, track token usage, and coordinate work across Git worktrees. Local on Windows.</p>`;
const intro = `<h1>CLINICAL</h1><p class="tagline">Monitor the pulse of your development.</p>`;
export const product = `<figure class="wrap dashboard"><figcaption><span>${icon("pulse")}Vitals <span class="dash-meta">/ Simulated workspace</span></span><a href="${base}demo/">Open interactive demo ${icon("out")}</a></figcaption>
<a class="preview" href="${base}demo/" aria-label="Open the interactive demo with sample data">${["day", "night"].map((mode) => `<picture class="${mode}"><source width="430" height="730" media="(max-width:640px)" srcset="${base}mobile-${mode}.png"><img loading="lazy" src="${base}vitals-${mode}.png" width="1520" height="850" alt="Clinical Vitals with resource traces, agent activity, and open reservations in a simulated workspace"></picture>`).join("")}</a></figure>`;
export function hero(proposal = "a") {
  if (proposal === "b")
    return `<section class="wrap console"><h1>CLINICAL</h1><div><div><p class="tagline">Monitor the pulse of your development.</p>${message}${ctas}</div><div class="terminal"><a href="${repo}/blob/main/docs/CLI.md">PowerShell ${icon("out")}</a><pre>&gt; .\\clinical.exe resume MRD-217 compact

<strong>MRD-217</strong>   running   feat/daylight
Calibrated indirect lighting
Next  Compare shadows in the north passage</pre>${signature}</div></div></section>${product}`;
  if (proposal === "c")
    return `<section class="wrap live"><div>${intro}</div><div>${message}${ctas}</div></section>${product}`;
  return `<section class="hero wrap"><div>${signature}${intro}${message}${ctas}</div><div class="wave">${signal()}<a href="${base}#checkpoint" aria-label="MRD-217 · Inspect the sample checkpoint"></a></div></section>${product}`;
}
