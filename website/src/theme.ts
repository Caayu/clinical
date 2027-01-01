type Mode = "day" | "night" | "system";
const key = "clinical.web.appearance";
const system = matchMedia("(prefers-color-scheme: dark)");
let mode: Mode = "day";
try {
  const saved = localStorage.getItem(key);
  if (saved === "system" || saved === "night") mode = saved;
} catch {
  /* Storage may be disabled. */
}
function applyShift() {
  const night = mode === "system" ? system.matches : mode === "night";
  document.documentElement.dataset.shift = night ? "night" : "day";
  document
    .querySelector("meta[name=theme-color]")
    ?.setAttribute("content", night ? "#090909" : "#ffffff");
  document
    .querySelectorAll<HTMLElement>("[data-mode]")
    .forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.mode === mode)));
}
applyShift();
// The offline application intentionally resets on reload. Share only appearance in the public shell.
if (document.documentElement.hasAttribute("data-demo")) {
  const choices: Mode[] = ["day", "night", "system"];
  const observe = new MutationObserver(() => {
    const controls = [...document.querySelectorAll<HTMLButtonElement>(".shifts button")];
    if (controls.length !== choices.length) return;
    observe.disconnect();
    controls.forEach((control, i) =>
      control.addEventListener("click", () => {
        mode = choices[i];
        try {
          localStorage.setItem(key, mode);
        } catch {}
        applyShift();
      }),
    );
    controls[choices.indexOf(mode)].click();
  });
  observe.observe(document.documentElement, { childList: true, subtree: true });
}
system.addEventListener("change", applyShift);
document.addEventListener("DOMContentLoaded", () => {
  applyShift();
  document.querySelectorAll<HTMLElement>("[data-mode]").forEach(
    (el) =>
      (el.onclick = () => {
        mode = el.dataset.mode as Mode;
        try {
          localStorage.setItem(key, mode);
        } catch {
          /* Keep the in-memory choice. */
        }
        applyShift();
      }),
  );
  const menu = document.querySelector<HTMLDetailsElement>(".menu");
  if (menu) {
    document.addEventListener("click", (event) => {
      if (!(event.target as Element).closest(".menu summary")) menu.open = false;
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menu.open) {
        menu.open = false;
        menu.querySelector("summary")?.focus();
      }
    });
  }
});
