import { ReactNode, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Search,
  Terminal,
  ChevronRight,
} from "lucide-react";
import { now, states, tone, Operation } from "./data";
import { useDesk } from "./useDesk";
export const age = (n?: number) =>
  n ? duration(Math.max(0, now() - n)) + " ago" : "—";
export const duration = (n: number) =>
  n >= 86400
    ? Math.floor(n / 86400) + "d " + Math.floor((n % 86400) / 3600) + "h"
    : n >= 3600
      ? Math.floor(n / 3600) + "h " + Math.floor((n % 3600) / 60) + "m"
      : n >= 60
        ? Math.floor(n / 60) + "min"
        : Math.floor(n) + "s";
export const clock = (n: number) =>
  n
    ? new Date(n * 1000).toLocaleTimeString("en-US", {
        hour: "2-digit",
        hourCycle: "h23",
        minute: "2-digit",
      })
    : "—";
export const ell = (s?: string) => s || "—";
export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>;
}
export function Badge({ state }: { state: string }) {
  return (
    <span className={"badge " + tone(state)}>
      <i />
      {states[state] || state}
    </span>
  );
}
export function Agent({ name }: { name: string }) {
  return (
    <span className="inline">
      <span
        className={
          "symbol " +
          (name.includes("Claude")
            ? "gold"
            : name.includes("Gemini")
              ? "sky"
              : "")
        }
      >
        <Terminal />
      </span>
      {name || "—"}
    </span>
  );
}
export function Head({
  name,
  meta,
  action,
  children,
}: {
  name: string;
  meta?: ReactNode;
  action?: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="head">
      {action ? (
        <button className="link" onClick={action}>
          {name}
          <ArrowUpRight />
        </button>
      ) : (
        <h2>{name}</h2>
      )}
      {meta != null && <small>{meta}</small>}
      <div className="actions end">{children}</div>
    </div>
  );
}
export function CopyButton({
  value,
  label = "Copy",
}: {
  value: string;
  label?: string;
}) {
  const [ok, set] = useState(false);
  const { fail } = useDesk();
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          set(true);
          setTimeout(() => set(false), 1500);
        } catch (e) {
          fail(e);
        }
      }}
    >
      {ok ? <Check /> : <Copy />}
      {ok ? "Copied" : label}
    </button>
  );
}
export function Facts({ rows }: { rows: Record<string, ReactNode> }) {
  return (
    <dl>
      {Object.entries(rows).map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v || v === 0 ? v : "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
export function Tabs({
  items,
  value,
  onChange,
}: {
  items: Record<string, string>;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="tabs">
      {Object.entries(items).map(([k, v]) => (
        <button key={k} aria-pressed={value === k} onClick={() => onChange(k)}>
          {v}
        </button>
      ))}
    </div>
  );
}
export function Tools({
  filters,
  children,
}: {
  filters?: string[];
  children?: ReactNode;
}) {
  const { view, change } = useDesk();
  return (
    <div className="toolbar">
      <label>
        <Search />
        <input
          type="search"
          aria-label="Filter"
          placeholder="Filter this view   /"
          value={view.q}
          onChange={(e) => change({ q: e.target.value })}
        />
      </label>
      {filters && (
        <select
          aria-label="Filter"
          value={view.filter}
          onChange={(e) => change({ filter: e.target.value })}
        >
          <option value="">All</option>
          {filters.map((f) => (
            <option key={f} value={f}>
              {states[f] || f}
            </option>
          ))}
        </select>
      )}
      {children}
    </div>
  );
}
export function Table({
  head,
  rows,
  open,
  keys,
}: {
  head: string[];
  rows: ReactNode[][];
  open?: (i: number) => void;
  keys?: string[];
}) {
  return !rows.length ? (
    <Empty>No matching records.</Empty>
  ) : (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
            {open && <th aria-label="Inspect" />}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, i) => (
            <tr
              key={keys?.[i] || i}
              data-key={keys?.[i] || String(i)}
              tabIndex={open ? 0 : undefined}
              onClick={() => open?.(i)}
              onKeyDown={(e) => {
                if (
                  e.target === e.currentTarget &&
                  (e.key === "Enter" || e.key === " ")
                ) {
                  e.preventDefault();
                  open?.(i);
                }
              }}
            >
              {cells.map((v, j) => (
                <td key={j} title={typeof v === "string" ? v : undefined}>
                  {v}
                </td>
              ))}
              {open && (
                <td>
                  <ChevronRight />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function OpName({ o }: { o: Operation }) {
  return (
    <span className="opname">
      <b>{o.id}</b>
      <small>{o.last?.next || o.origin}</small>
    </span>
  );
}
