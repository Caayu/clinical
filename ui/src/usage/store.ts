import { api, DEMO, now } from "../data";
import { useState, useEffect } from "react";

export const sections = [
  "Overview",
  "Projects",
  "Operations",
  "Agents",
  "Models",
  "Calendar",
  "Events",
  "Data sources",
  "Reconciliation",
];
export const dimensions =
  "family project repo worktree branch operation task agent parentAgent session parentSession client provider model profile effort quality source outcome workspace".split(
    " ",
  );
export type Filters = Record<string, string>;
export type Row = Record<string, any>;
export const tokenTypes: Record<string, string> = {
  tokens: "All tokens",
  input: "Input (incl. cache)",
  uncached: "Uncached input",
  output: "Output",
  read: "Cache read",
  write: "Cache write",
  shortWrite: "Cache write · 5 min",
  longWrite: "Cache write · 1 hr",
  reasoning: "Reasoning",
  tool: "Tool tokens",
  native: "Provider total",
};
function demoMetric(row: Row, metric: string) {
  if (metric === "uncached") return row.input - row.read - row.write;
  return row[metric] ?? null;
}
export const day = (t: number) =>
  new Date(t * 1000).toLocaleDateString("sv-SE");
export const label = (k: string) =>
  ({
    repo: "Repository",
    parentAgent: "Parent agent",
    parentSession: "Parent session",
    quality: "Quality",
  })[k] || k.charAt(0).toUpperCase() + k.slice(1);
export function bounds(period: string): Filters {
  const d = new Date(now() * 1000);
  d.setHours(0, 0, 0, 0);
  const to = new Date(d);
  to.setDate(d.getDate() + (period === "yesterday" ? 0 : 1));
  if (period === "yesterday") d.setDate(d.getDate() - 1);
  if (period === "week") d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  if (period === "month") d.setDate(1);
  if (period === "year") d.setMonth(0, 1);
  if (period === "30d") d.setDate(d.getDate() - 29);
  if (period === "365d") d.setDate(d.getDate() - 364);
  return period === "all"
    ? {}
    : { from: String(+d / 1000), to: String(+to / 1000) };
}
export const fmt = (v: any, exact = false) =>
  v == null
    ? "—"
    : new Intl.NumberFormat("en-US", {
        notation: exact ? "standard" : "compact",
        maximumFractionDigits: 2,
      }).format(/^\d+$/.test(String(v)) ? BigInt(v) : Number(v));
export const money = (v: any, currency = "USD") =>
  v == null
    ? "—"
    : Number(v).toLocaleString("en-US", {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
      });
export const pct = (v: any, total: any) =>
  v == null || !Number(total)
    ? "—"
    : ((100 * Number(v)) / Number(total)).toFixed(1) + "%";
export function download(rows: Row[], type: string) {
  const flat = rows.map(({ info, original, pricing, ...r }) => ({
    ...r,
    ...info,
  }));
  const keys = Array.from(new Set(flat.flatMap((r) => Object.keys(r))));
  const cell = (v: any) => {
    const s = String(v ?? "");
    return (
      '"' +
      (/^\s*[-+=@\t\r]/.test(s) ? "'" : "") +
      s.replaceAll('"', '""') +
      '"'
    );
  };
  const text =
    type === "csv"
      ? [
          keys.join(","),
          ...flat.map((r) => keys.map((k) => cell(r[k])).join(",")),
        ].join("\r\n")
      : JSON.stringify(rows, null, 2);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  a.download = "clinical-usage." + type;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 500);
}

let samples: Row[] | undefined;
// Fictional metadata only. This module never contacts a provider.
function demoRows() {
  if (samples) return samples;
  let seed = 314159;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const data: Row[] = [];
  const products = [
    "Atlas Engine",
    "Meridian",
    "Vector Lab",
    "Axiom",
    "Quartz Tools",
    "Sparrow",
    "Helios",
    "Lumen",
  ];
  for (let d = 0; d < 420; d++) {
    const count = Math.floor((0.45 + rand() * 1.55) * (d % 7 > 4 ? 17 : 42));
    for (let i = 0; i < count; i++) {
      const ts =
        now() -
        d * 86400 -
        Math.floor((rand() > 0.1 ? rand() * 0.63 + 0.05 : rand()) * 86400);
      const p = Math.floor(rand() ** 1.7 * 8),
        a = Math.floor(rand() ** 1.45 * 5);
      const provider = ["Anthropic", "OpenAI", "Google", "OpenAI", "Anthropic"][
        a
      ];
      const model = [
        "Sonnet 4.6",
        "GPT-5.4",
        "Gemini Flash",
        "GPT-5.4 mini",
        "Opus 4.6",
      ][a];
      const project = products[p],
        agent = [
          "Claude Studio",
          "Codex",
          "Gemini CLI",
          "Codex Runner",
          "Claude Labs",
        ][a];
      const operation =
        p === 7
          ? null
          : project.split(" ")[0].toUpperCase() + "-0" + (12 + (i % 3));
      const input = Math.floor(900 + rand() * 22400),
        read = Math.floor(input * (0.22 + rand() * 0.68)),
        output = Math.floor(170 + rand() * 3750),
        write = Math.floor((input - read) * 0.23);
      const id = data.length + 1;
      const info = {
        agent,
        provider,
        model,
        project,
        family: p < 3 ? "North Studio" : "Field Systems",
        repo: project,
        worktree: project + "/lab",
        branch: "feat/telemetry",
        operation,
        session: "S-" + d + "-" + a,
        source: ["claude", "codex", "gemini", "MCP", "claude"][a],
        client: agent,
        quality: a === 3 ? "Declared" : "Observed",
        profile: a === 4 ? "Research" : "Studio",
        effort: a % 2 ? "high" : "medium",
        outcome: p === 6 ? "failed" : "completed",
        parentAgent: a === 3 ? "Codex" : null,
      };
      data.push({
        ts,
        id,
        info,
        input,
        read,
        output,
        write,
        tokens:
          location.hash.includes("partial") && id % 3 === 0
            ? null
            : input + output,
        native: input + output,
        reasoning: Math.floor(output * 0.2),
        shortWrite: Math.floor(write * 0.8),
        longWrite: write - Math.floor(write * 0.8),
        tool: i % 3 === 0 ? Math.floor(input / 30) : null,
        estimate:
          provider === "Google"
            ? null
            : ((input - read) * 3 + read * 0.3 + output * 15) / 1e6,
        issue: p === 7 ? "Missing operation" : null,
        request: "req-" + id,
      });
    }
  }
  samples = data.sort((a, b) => b.ts - a.ts);
  return samples;
}
function synthetic(view: string, f: Filters): any {
  if (view === "health" || view === "checkpoint") return [];
  if (view === "config")
    return {
      enabled: "1",
      files: 78,
      updated: now() - 23,
      latest: now() - 25,
      issues: 2,
      prices: 2,
      preview: [
        {
          adapter: "claude",
          files: 37,
          records: 10602,
          profile: "Studio",
          preview: {
            sessions: 185,
            projects: 8,
            first: now() - 86400 * 400,
            last: now() - 180,
            estimatedBytes: 10856448,
          },
        },
      ],
    };
  if (view === "notes")
    return [
      { source: "claude", reason: "Duplicate", count: 9, last: now() - 120 },
      {
        source: "MCP",
        reason: "Overlapping scope",
        count: 2,
        last: now() - 540,
      },
    ];
  if (view === "budget")
    return {
      daily: 1800000,
      cooldown: 60,
      monthlyFee: 100,
      currency: "USD",
      subscription: "Lab plan",
    };
  const metric = f.metric || "tokens";
  const items = location.hash.includes("empty")
    ? []
    : demoRows().filter(
        (x) =>
          (!f.from || x.ts >= +f.from) &&
          (!f.to || x.ts < +f.to) &&
          (!f.weekday || new Date(x.ts * 1000).getDay() === +f.weekday) &&
          (!f.hour || new Date(x.ts * 1000).getHours() === +f.hour) &&
          dimensions.every(
            (k) => !f[k] || (x.info[k] ?? "Unassigned") === f[k],
          ) &&
          (!f.query ||
            Object.values(x.info)
              .join(" ")
              .toLowerCase()
              .includes(f.query.toLowerCase())),
      );
  if (view === "distribution") {
    const ns = items
      .map((r) => demoMetric(r, metric))
      .filter((x) => x != null)
      .sort((a, b) => a - b);
    return Object.fromEntries(
      [50, 90, 95, 99, 100].map((p) => [
        p === 100 ? "max" : "p" + p,
        ns[Math.ceil((ns.length * p) / 100) - 1],
      ]),
    );
  }
  if (view === "events" || view === "reconcile")
    return items
      .filter(
        (x) =>
          (view === "events" || x.issue) &&
          (metric === "tokens" || demoMetric(x, metric) != null),
      )
      .map((x) => ({ ...x, metric, metricTokens: demoMetric(x, metric) }))
      .slice(+f.offset || 0, (+f.offset || 0) + (+f.limit || 48));
  const groups = new Map<string, Row>();
  for (const x of items) {
    const dt = new Date(x.ts * 1000),
      hr = ("0" + dt.getHours()).slice(-2),
      date = day(x.ts);
    const name =
      view === "history"
        ? {
            hour: date + " " + hr,
            clock: dt.getDay() + " " + hr,
            month: date.slice(0, 7),
            year: date.slice(0, 4),
          }[f.grain] || date
        : view === "breakdown"
          ? (x.info[f.group] ?? "Unassigned")
          : "Total";
    let a = groups.get(name);
    if (!a) {
      a = {
        name,
        events: 0,
        known: 0,
        issues: 0,
        s: new Set(),
        a: new Set(),
        first: x.ts,
        last: x.ts,
      };
      groups.set(name, a);
    }
    a.events++;
    a.metric = metric;
    const observed = demoMetric(x, metric);
    if (observed != null) a.metricTokens = (a.metricTokens || 0) + observed;
    if (x.tokens != null) a.known++;
    a.issues += +!!x.issue;
    a.s.add(x.info.session);
    a.a.add(x.info.agent);
    a.first = x.ts;
    for (const k of [
      "input",
      "output",
      "read",
      "write",
      "reasoning",
      "tool",
      "shortWrite",
      "longWrite",
      "tokens",
      "native",
      "estimate",
    ])
      if (x[k] != null) a[k] = (a[k] || 0) + x[k];
    if (x.info.parentAgent) a.subagents = (a.subagents || 0) + x.tokens;
    if (x.info.outcome === "failed") a.failed = (a.failed || 0) + x.tokens;
  }
  return Array.from(groups.values(), ({ s, a, ...v }): Row => ({
    ...v,
    sessions: s.size,
    agents: a.size,
    requests: v.events,
  }))
    .filter(
      (x) =>
        view !== "breakdown" || metric === "tokens" || x.metricTokens != null,
    )
    .sort((a, b) =>
      view === "history"
        ? b.name.localeCompare(a.name)
        : b.metricTokens - a.metricTokens,
    )
    .slice(0, +f.limit || 100);
}

export async function read(view: string, f: Filters, signal: AbortSignal) {
  if (DEMO) return synthetic(view, f);
  for (let retry = 0; ; retry++)
    try {
      return await api<any>("usage", { ...f, view }, signal);
    } catch (e) {
      if (signal.aborted || retry >= 3 || !String(e).includes("busy")) throw e;
      await new Promise((r) => setTimeout(r, 75));
    }
}
export function useUsage(section: string, filters: Filters, version: number) {
  const [data, set] = useState<Record<string, any>>({});
  const [error, fail] = useState(""),
    [loading, load] = useState(true);
  const id = JSON.stringify({ section, filters, version });
  useEffect(() => {
    const controller = new AbortController(),
      s = controller.signal;
    let updating = false;
    async function refresh() {
      if (updating || s.aborted) return;
      updating = true;
      try {
        if (DEMO && location.hash.includes("fault"))
          throw Error("Usage database unavailable");
        if (DEMO && location.hash.includes("wait")) return;
        const { period, ...rest } = filters;
        const range = period === "custom" ? {} : bounds(period);
        const f: Filters = { ...rest, ...range };
        const source: Row = {};
        const ask = async (key: string, view: string, args: Filters) => {
          if (!s.aborted) {
            try {
              source[key] = await read(view, args, s);
            } catch (e) {
              if (view !== "distribution" && view !== "checkpoint") throw e;
              source[key] = null;
            }
          }
        };
        const task: Promise<void>[] = [];
        const jobs: [string, string, Filters][] = [
          ["total", "summary", f],
          ["config", "config", {}],
          ["policy", "budget", {}],
        ];
        const group = (g: string) =>
          jobs.push([g, "breakdown", { ...f, group: g, limit: "100" }]);
        if (section === "Overview" || section === "Calendar") {
          jobs.push(
            ["days", "history", { ...f, grain: "day", limit: "1000" }],
            ["hours", "history", { ...f, grain: "clock", limit: "168" }],
          );
          for (const key of ["provider", "project", "operation"]) group(key);
          if (section === "Overview") {
            for (const p of ["today", "yesterday", "month", "week", "all"])
              jobs.push([
                p,
                "summary",
                {
                  ...rest,
                  from: "",
                  to: "",
                  period: p,
                  ...(DEMO ? bounds(p) : {}),
                },
              ]);
            jobs.push(["events", "events", { ...f, limit: "6" }]);
          } else for (const key of ["agent", "model"]) group(key);
        } else if (section === "Events" || section === "Reconciliation") {
          jobs.push(
            [
              "events",
              section === "Events" ? "events" : "reconcile",
              { ...f, limit: "48" },
            ],
            ["notes", "notes", {}],
          );
        } else if (section === "Data sources") {
          group("source");
          jobs.push(["notes", "notes", {}], ["health", "health", {}]);
        } else {
          for (const key of {
            Projects: ["project", "family", "repo", "worktree"],
            Operations: ["operation", "outcome", "parentAgent", "session"],
            Agents: ["agent", "client", "profile", "effort"],
            Models: ["model", "provider", "quality", "source"],
          }[section] || [])
            group(key);
          jobs.push(
            ["days", "history", { ...f, grain: "day", limit: "180" }],
            ["distribution", "distribution", f],
          );
        }
        if (section === "Operations" && f.operation)
          jobs.push(["checkpoints", "checkpoint", f]);
        if (f.from && f.to) {
          const from = +f.from,
            to = +f.to,
            diff = to - from;
          const prior = (v: number) => {
            const d = new Date(v * 1000);
            d.setFullYear(d.getFullYear() - 1);
            return String(+d / 1000);
          };
          jobs.push(
            [
              "previous",
              "summary",
              { ...f, from: String(from - diff), to: String(from) },
            ],
            ["yearAgo", "summary", { ...f, from: prior(from), to: prior(to) }],
          );
        }
        for (let i = 0; i < 2; i++)
          task.push(
            (async () => {
              while (!s.aborted && jobs.length) await ask(...jobs.shift()!);
            })(),
          );
        await Promise.all(task);
        if (!s.aborted && section === "Overview" && source.policy?.retry)
          source.total[0].retries = (await read("retries", f, s)).retries;
        if (!s.aborted) {
          set(source);
          fail("");
          load(false);
        }
      } catch (e) {
        if (!s.aborted) {
          fail(String(e));
          load(false);
        }
      } finally {
        updating = false;
      }
    }
    load(true);
    fail("");
    set({});
    void refresh();
    const timer = setInterval(
      () => {
        if (!DEMO && !document.hidden) void refresh();
      },
      section === "Events" ? 1800 : 15000,
    );
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [id]);
  return { data, loading, error };
}
