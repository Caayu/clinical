import { useState, useLayoutEffect } from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { DEMO } from "./data";
const choices = { day: Sun, night: Moon, system: Monitor };
type Shift = keyof typeof choices;
const key = "clinical.theme";
function preference(): Shift {
  if (DEMO) return location.hash.includes("night") ? "night" : "day";
  try {
    const p = localStorage.getItem(key);
    if (p === "night" || p === "system") return p;
  } catch {}
  return "day";
}
export function ShiftPicker() {
  const [shift, choose] = useState<Shift>(preference);
  useLayoutEffect(() => {
    const query = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.shift =
        shift === "system" ? (query.matches ? "night" : "day") : shift;
    };
    apply();
    query.addEventListener("change", apply);
    if (!DEMO)
      try {
        localStorage.setItem(key, shift);
      } catch {}
    return () => query.removeEventListener("change", apply);
  }, [shift]);
  return (
    <div className="shifts" role="group" aria-label="Appearance">
      {(Object.keys(choices) as Shift[]).map((k) => {
        const Icon = choices[k];
        const name =
          k === "day"
            ? "Day Shift"
            : k === "night"
              ? "Night Shift"
              : "System preference";
        return (
          <button
            key={k}
            title={name}
            aria-label={name}
            aria-pressed={k === shift}
            onClick={() => choose(k)}
          >
            <Icon />
          </button>
        );
      })}
    </div>
  );
}
