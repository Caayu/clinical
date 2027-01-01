import { metadata, base } from "./layout.ts";

// Require the offline shell so a normal application build cannot silently replace it.
export function demo(html: string) {
  if (!html.includes("data-demo") || !html.includes("connect-src 'none'"))
    throw Error("Missing isolated demo");
  const script = html.match(/<script type="module">([\s\S]*)<\/script>/)?.[1];
  const style = html.match(/<style>([\s\S]*)<\/style>/)?.[1];
  if (!script || !style) throw Error("Unexpected demo layout");
  return {
    script,
    style,
    html: `<!doctype html><html lang="en-US" data-demo><head>${metadata("demo/", "Interactive demo · Clinical", "Explore a simulated Clinical workspace with sample projects, agent checkpoints, resource reservations, artifacts, and synthetic token usage.")}
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self' 'unsafe-inline'; font-src data: 'self'; img-src data: 'self'; script-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'">
 <link rel="preload" as="font" type="font/woff2" href="${base}inter.woff2" crossorigin>
 <script src="${base}theme.js"></script>
 <link rel="stylesheet" href="${base}demo/demo.css"></head><body>
 <div class="web-banner" role="banner"><a href="${base}">← Clinical</a><span>Interactive demo</span><span>Simulated workspace</span><span>Sample data</span></div>
 <noscript>Enable JavaScript to try the interactive demo. <a href="${base}docs/">Read the guides</a>.</noscript>
 <div id="root"></div><script type="module" src="${base}demo/demo.js"></script></body></html>`,
  };
}
