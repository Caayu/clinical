import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  CircleAlert,
  Copy,
  Download,
  Filter,
  Bookmark,
  X,
  ScanLine,
  ClipboardCheck,
  Search,
  Banknote,
  Clock3,
  Activity,
} from "lucide-react";
import { api, DEMO, now } from "../data";
import {
  sections,
  tokenTypes,
  useUsage,
  dimensions,
  fmt,
  day,
  pct,
  money,
  download,
  label,
  type Filters,
  type Row,
} from "./store";
import { Trace, Heat, Calendar, Rank, Mix } from "./Charts";
import "./usage.css";

const periods: Filters = {
  today: "Today",
  yesterday: "Yesterday",
  week: "This week",
  month: "This month",
  "30d": "Last 30 days",
  "365d": "Last 365 days",
  year: "This year",
  all: "All time",
  custom: "Custom range",
};
const start: Filters = { period: "30d" };
const storage = "clinical-usage-v1";
function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(storage) || "{}");
  } catch {
    return {};
  }
}
const dateTime = (n: any) =>
  n
    ? new Date(+n * 1000).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
const names: Record<string, string> = {
  Projects: "project",
  Operations: "operation",
  Agents: "agent",
  Models: "model",
  "Data sources": "source",
};
const change = (v: any, prev: any) =>
  !Number(prev) || v == null
    ? "No comparison"
    : (v >= prev ? "+" : "") + ((100 * (v - prev)) / prev).toFixed(1) + "%";
function Dialog({
  close,
  children,
  title,
}: {
  close: () => void;
  children: React.ReactNode;
  title: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={ref} className="u-dialog" aria-label={title} onCancel={close}>
      <div className="u-title">
        <strong>{title}</strong>
        <button onClick={close} aria-label="Close">
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function Thresholds({
  policy,
  close,
  done,
}: {
  policy: Row;
  close: () => void;
  done: () => void;
}) {
  const [msg, set] = useState("");
  const fields: Filters = {
    daily: "Daily tokens",
    weekly: "Weekly tokens",
    monthly: "Monthly tokens",
    project: "Project",
    projectLimit: "Project tokens",
    operation: "Operation",
    operationLimit: "Operation tokens",
    estimate: "API equivalent · USD",
    spike: "Daily increase %",
    repeat: "Cache reads · tokens",
    cache: "Minimum cache %",
    output: "Output tokens",
    retry: "Retries",
    offline: "Offline minutes",
    cooldown: "Reminder cooldown · min",
    subscription: "Subscription name",
    monthlyFee: "Monthly fee",
    currency: "USD or BRL",
    fx: "USD to BRL",
    fxSource: "Rate source",
    fxDate: "Rate date",
  };
  return (
    <Dialog title="Local thresholds & costs" close={close}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const cfg: Row = {};
          for (const [k, v] of new FormData(e.currentTarget))
            if (v !== "")
              cfg[k] = [
                "project",
                "operation",
                "subscription",
                "currency",
                "fxSource",
                "fxDate",
              ].includes(k)
                ? v
                : Number(v);
          try {
            if (DEMO) {
              set("Demo only. Changes are not saved.");
              return;
            }
            await api("usage-policy", cfg);
            done();
          } catch (e) {
            set(String(e));
          }
        }}
      >
        <p>
          Advisories appear on Overview. Leave a field empty to disable it. No
          agent will be stopped.
        </p>
        <div className="u-form">
          {Object.entries(fields).map(([k, v]) => (
            <label key={k}>
              {v}
              <input name={k} defaultValue={policy[k] ?? ""} />
            </label>
          ))}
        </div>
        <span role="status">{msg}</span>
        <button className="primary">Save settings</button>
      </form>
    </Dialog>
  );
}
function advisories(d: Row, total: Row) {
  const p = d.policy || {},
    list: string[] = [];
  const warn = (limit: number, value: number, label: string) => {
    if (limit > 0 && value >= limit) list.push(label);
  };
  for (const key of ["daily", "weekly", "monthly"])
    warn(
      p[key],
      d[
        ({ daily: "today", weekly: "week", monthly: "month" } as Filters)[key]
      ]?.[0]?.tokens,
      key + " token threshold",
    );
  for (const k of ["project", "operation"])
    warn(
      p[k + "Limit"],
      d[k]?.find((x: Row) => x.name === p[k])?.tokens,
      k + " threshold",
    );
  warn(p.estimate, total.estimate, "API-equivalent threshold");
  warn(p.output, total.output, "Output threshold");
  warn(p.retry, total.retries, "Retry threshold");
  warn(p.repeat, total.read, "Repeated context risk · cache-read heuristic");
  if (
    p.cache &&
    total.input &&
    total.read != null &&
    (100 * total.read) / total.input < p.cache
  )
    list.push("Low cache read share");
  if (p.offline && d.config?.updated)
    warn(p.offline, (now() - d.config.updated) / 60, "No new source update");
  const y = d.yesterday?.[0]?.tokens;
  if (+y)
    warn(
      p.spike,
      100 * (d.today?.[0]?.tokens / y - 1),
      "Daily spike · heuristic",
    );
  return list;
}

export function Usage() {
  const [section, tab] = useState("Overview"),
    [filters, put] = useState<Filters>(start),
    [version, bump] = useState(0),
    [exact, toggle] = useState(false),
    [panel, open] = useState(""),
    [selected, select] = useState<Row>(),
    [expanded, expand] = useState(false),
    [hint, say] = useState(""),
    [saved, save] = useState<Record<string, Filters>>(DEMO ? {} : loadSaved);
  const { data: d, loading, error } = useUsage(section, filters, version);
  const total: Row = d.total?.[0] || {},
    group = names[section],
    events: Row[] = d.events || [];
  const metric = filters.metric || "tokens";
  const focused = metric !== "tokens";
  const metricLabel = focused ? tokenTypes[metric] : undefined;
  const metricValue = (r?: Row) => (focused ? r?.metricTokens : r?.tokens);
  const chartRows = (rows: Row[] = []) =>
    focused ? rows.map((r) => ({ ...r, tokens: metricValue(r) })) : rows;
  const active = Object.entries(filters).filter(
    ([k, v]) => v && !["period", "offset", "metric"].includes(k),
  );
  function go(name: string) {
    tab(name);
    put({ ...filters, offset: "0" });
  }
  function apply(changes: Filters, next = section) {
    put({ ...filters, offset: "0", ...changes });
    tab(next);
  }
  function date(name: string) {
    const x = new Date(name + "T00:00:00"),
      y = new Date(x);
    y.setDate(y.getDate() + 1);
    apply(
      {
        from: String(+x / 1000),
        to: String(+y / 1000),
        period: "custom",
        weekday: "",
        hour: "",
      },
      "Calendar",
    );
  }
  const f = (v: any) => fmt(v, exact);
  const close = () => {
    open("");
    select(undefined);
  };
  const done = () => {
    close();
    bump((x) => x + 1);
  };
  const notices = advisories(d, total);
  const alerts = notices.join(" · ");
  useEffect(() => {
    if (!alerts || DEMO || section !== "Overview") return;
    const k = "usage-reminder",
      last = Number(sessionStorage.getItem(k) || 0);
    if (now() - last > 60 * (d.policy?.cooldown ?? 30)) {
      say(alerts);
      sessionStorage.setItem(k, String(now()));
    }
  }, [alerts]);
  useEffect(() => {
    if (hint) {
      const t = setTimeout(() => say(""), 3400);
      return () => clearTimeout(t);
    }
  }, [hint]);
  const pick = (key: string, value: string) =>
    apply({ [key]: value }, "Events");
  const rank = (key: string, title?: string) => (
    <Rank
      title={title}
      exact={exact}
      name={key}
      metric={metricLabel}
      rows={chartRows(d[key])}
      pick={(v) => pick(key, v)}
    />
  );
  const stream = (
    <section>
      <div className="u-title">
        <Activity />
        <strong>
          {section === "Reconciliation" ? "Needs attention" : "Usage events"}
        </strong>
        <small>Newest first · {events.length} rows</small>
        <button onClick={() => download(events, "csv")}>CSV</button>
        <button onClick={() => download(events, "json")}>JSON</button>
      </div>
      <div className="u-scroll">
        <table>
          <thead>
            <tr>
              {[
                "Time",
                "Client",
                "Model",
                "Project",
                "Operation",
                "Input",
                "Cache read",
                "Output",
                metricLabel || "Tokens",
                "Evidence",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {events.map((x) => (
              <tr key={x.id} onClick={() => select(x)}>
                <td>
                  <button>{dateTime(x.ts)}</button>
                </td>
                <td>{x.info.client || x.info.provider}</td>
                <td>{x.info.model || "—"}</td>
                <td>{x.info.project || "Unassigned"}</td>
                <td>{x.info.operation || "Unassigned"}</td>
                <td>{f(x.input)}</td>
                <td>{f(x.read)}</td>
                <td>{f(x.output)}</td>
                <td>
                  <b>{f(metricValue(x))}</b>
                </td>
                <td className={x.issue ? "gold" : "green"}>
                  {x.issue || x.info.quality}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!events.length && (
        <p className="u-note">No matching events on this page.</p>
      )}
      <div className="u-footer">
        {section === "Overview" ? (
          <button onClick={() => go("Events")}>
            Explore events <ChevronRight />
          </button>
        ) : (
          <>
            <button
              disabled={!+filters.offset}
              onClick={() => apply({ offset: String(+filters.offset - 48) })}
            >
              Previous
            </button>
            <span>Page {Math.floor((+filters.offset || 0) / 48) + 1}</span>
            <button
              disabled={events.length < 48}
              onClick={() =>
                apply({ offset: String((+filters.offset || 0) + 48) })
              }
            >
              Next
            </button>
          </>
        )}
      </div>
    </section>
  );
  const breakdown = group && (
    <section>
      <div className="u-title">
        <strong>{label(group)} breakdown</strong>
        <small>Top 100 by {metricLabel || "normalized tokens"}</small>
        <button onClick={() => download(d[group] || [], "csv")}>
          <Download /> CSV
        </button>
      </div>
      <div className="u-scroll">
        <table>
          <thead>
            <tr>
              {[
                label(group),
                metricLabel || "Tokens",
                "Input mix & output",
                "Cache share",
                "Output",
                "Requests",
                "Sessions",
                "Subagents",
                "Failed",
                "API equiv.",
                "Issues",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(d[group] || []).map((x: Row) => (
              <tr key={x.name} onClick={() => apply({ [group]: x.name })}>
                <td>
                  <button title={x.name}>
                    {x.name}
                    <ChevronRight />
                  </button>
                </td>
                <td>
                  <b>{f(metricValue(x))}</b>
                </td>
                <td>
                  <Mix row={x} />
                </td>
                <td>{pct(x.read, x.input)}</td>
                <td>{f(x.output)}</td>
                <td>{f(x.requests)}</td>
                <td>{f(x.sessions)}</td>
                <td>{f(x.subagents)}</td>
                <td>{f(x.failed)}</td>
                <td>{money(x.estimate)}</td>
                <td>{f(x.issues)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
  const notes = (
    <section>
      <div className="u-title">
        <CircleAlert />
        <strong>Source diagnostics</strong>
        <small>All time</small>
      </div>
      {d.notes?.length ? (
        d.notes.map((x: Row, i: number) => (
          <div className="u-line" key={i}>
            <b>{x.source}</b>
            <span>{x.reason}</span>
            <code>{x.count}</code>
            <small>{dateTime(x.last)}</small>
          </div>
        ))
      ) : (
        <p className="u-note">No recorded source discrepancies.</p>
      )}
    </section>
  );
  const needsHelp = !total.events && !loading && !error;
  return (
    <div className="usage">
      <div className="u-tabs" role="navigation" aria-label="Usage views">
        {sections.map((name) => (
          <button
            key={name}
            aria-current={section === name ? "page" : undefined}
            onClick={() => go(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="u-bar">
        <select
          aria-label="Usage period"
          value={filters.period}
          onChange={(e) => apply({ period: e.target.value, from: "", to: "" })}
        >
          {Object.entries(periods).map(([v, name]) => (
            <option key={v} value={v}>
              {name}
            </option>
          ))}
        </select>
        <select
          aria-label="Token type"
          className="u-metric"
          value={metric}
          onChange={(e) => apply({ metric: e.target.value })}
        >
          {Object.entries(tokenTypes).map(([v, name]) => (
            <option key={v} value={v}>
              {name}
            </option>
          ))}
        </select>
        <button onClick={() => expand(!expanded)} aria-expanded={expanded}>
          <Filter /> Filters {active.length || ""}
        </button>
        {active.map(([k, v]) => (
          <button
            key={k}
            className="u-tag"
            title={v}
            onClick={() =>
              apply({ [k]: "", ...(["from", "to"].includes(k) ? start : {}) })
            }
          >
            {label(k)} ·{" "}
            {["from", "to"].includes(k) ? dateTime(v) : v.split("\\").pop()}{" "}
            <X />
          </button>
        ))}
        <button
          title="Save current filters"
          onClick={() => {
            const name = prompt("Save view as");
            if (name) {
              const state = { ...saved, [name]: filters };
              save(state);
              if (!DEMO) localStorage.setItem(storage, JSON.stringify(state));
            }
          }}
        >
          <Bookmark />
          Save
        </button>
        {Object.keys(saved).length > 0 && (
          <select
            aria-label="Saved views"
            value=""
            onChange={(e) => put(saved[e.target.value] || start)}
          >
            <option value="">Saved views</option>
            {Object.keys(saved).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        )}
        <span className="u-spacer" />
        <button onClick={() => open("policy")}>
          <Banknote />
          Budgets
        </button>
        <button onClick={() => toggle(!exact)} aria-pressed={exact}>
          Exact
        </button>
        <button
          onClick={() => {
            download(group ? d[group] || [] : [total], "json");
          }}
        >
          <Download /> JSON
        </button>
      </div>
      {(expanded || filters.period === "custom") && (
        <form
          key={JSON.stringify(filters)}
          className="u-form"
          onSubmit={(e) => {
            e.preventDefault();
            const next = Object.fromEntries(
              new FormData(e.currentTarget),
            ) as Filters;
            for (const k of ["from", "to"])
              if (next[k]) {
                next[k] = String(+new Date(next[k]) / 1000);
                next.period = "custom";
              }
            apply(next);
            expand(false);
          }}
        >
          {["from", "to", ...(expanded ? [...dimensions, "query"] : [])].map(
            (k) => {
              const time = ["from", "to"].includes(k),
                v = filters[k];
              return (
                <label key={k}>
                  {label(k)}
                  {k === "to" ? " (exclusive)" : ""}
                  <input
                    name={k}
                    type={time ? "datetime-local" : "text"}
                    defaultValue={
                      v && time
                        ? day(+v) +
                          "T" +
                          new Date(+v * 1000).toTimeString().slice(0, 5)
                        : v || ""
                    }
                    placeholder={k === "query" ? "Search metadata" : "Any"}
                  />
                </label>
              );
            },
          )}
          <button
            type="reset"
            onClick={() => {
              put(start);
              expand(false);
            }}
          >
            Reset
          </button>
          <button className="primary">
            <Search /> Apply
          </button>
        </form>
      )}
      {focused && !loading && !error && (
        <div className="u-scope">
          <strong>{metricLabel}</strong>
          <span>
            {metricValue(total) == null
              ? "This counter was not reported in the selected window."
              : "Charts and rankings use the selected counter. Events include reported zeros."}{" "}
            Other totals and costs retain their original scope.
          </span>
          <button onClick={() => apply({ metric: "tokens" })}>
            All tokens <X />
          </button>
        </div>
      )}
      {error ? (
        <section className="u-note" role="alert">
          Could not load usage. {error} <button onClick={done}>Retry</button>
        </section>
      ) : loading ? (
        <section className="u-note" role="status">
          Reading local usage…
        </section>
      ) : (
        <>
          {alerts && section === "Overview" && (
            <div className="u-alert">
              <CircleAlert />
              {alerts}
            </div>
          )}
          {section === "Overview" && (
            <section className="u-periods">
              {["today", "yesterday", "week", "month", "all"].map((k) => (
                <button
                  key={k}
                  onClick={() => apply({ period: k, from: "", to: "" })}
                >
                  <span>{periods[k]}</span>
                  <b>{f(metricValue(d[k]?.[0]))}</b>
                </button>
              ))}
            </section>
          )}
          {needsHelp && section !== "Data sources" && (
            <section className="u-note u-welcome">
              <ScanLine />
              <div>
                <h2>
                  {active.length
                    ? "No matching observations"
                    : "No usage recorded in this period"}
                </h2>
                <p>
                  {active.length
                    ? "Change the active filters or widen the time range."
                    : "Preview local metadata before importing. Usage reporting starts disabled. Missing data is shown as a dash."}
                </p>
              </div>
              <button
                onClick={() => {
                  put(start);
                  tab("Data sources");
                }}
              >
                Data sources <ArrowUpRight />
              </button>
              <button
                onClick={() => {
                  put({ period: "all" });
                }}
              >
                All time
              </button>
              {!DEMO && (
                <button
                  className="primary"
                  onClick={() => {
                    location.hash = "demo-usage";
                    location.reload();
                  }}
                >
                  Synthetic demo
                </button>
              )}
            </section>
          )}
          {!needsHelp && (
            <>
              <section className="u-stats">
                {[
                  [
                    metricLabel || "Normalized tokens",
                    f(metricValue(total)),
                    change(metricValue(total), metricValue(d.previous?.[0])) +
                      " vs prior",
                    "Events",
                  ],
                  [
                    "Input",
                    f(total.input),
                    pct(total.read, total.input) + " read from cache",
                    "Models",
                  ],
                  [
                    "Output",
                    f(total.output),
                    pct(total.output, total.input) + " of input",
                    "Models",
                  ],
                  [
                    "Active agents",
                    f(total.agents),
                    f(total.sessions) + " sessions",
                    "Agents",
                  ],
                  [
                    "Coverage",
                    pct(total.known, total.events),
                    f(total.events) + " observations",
                    "Reconciliation",
                  ],
                  [
                    "API equivalent",
                    money(total.estimate),
                    "Estimate · priced events",
                    "Data sources",
                  ],
                ].map(([name, v, sub, page]) => (
                  <button key={name} onClick={() => go(page)}>
                    <small>{name}</small>
                    <b>{v}</b>
                    <span>{sub}</span>
                  </button>
                ))}
              </section>
              {section === "Calendar" && (
                <Calendar
                  rows={chartRows(d.days)}
                  metric={metricLabel}
                  pick={date}
                  exact={exact}
                />
              )}
              {section === "Overview" && (
                <>
                  <div className="u-focus">
                    <Trace
                      rows={chartRows(d.days)}
                      metric={metricLabel}
                      pick={date}
                      exact={exact}
                    />
                    <section className="u-split">
                      <div className="u-title">
                        <strong>Accounting</strong>
                        <button
                          title="Copy summary"
                          onClick={async () => {
                            await navigator.clipboard.writeText(
                              JSON.stringify(total),
                            );
                            say("Copied summary");
                          }}
                        >
                          <Copy />
                        </button>
                      </div>
                      <Mix row={total} />
                      {[
                        ["Cache reads", f(total.read)],
                        ["Cache writes", f(total.write)],
                        ["Reasoning", f(total.reasoning)],
                        ["Tool tokens", f(total.tool)],
                        ["Subagent tokens", f(total.subagents)],
                        ["Failed or abandoned", f(total.failed)],
                        ["Unassigned project", f(total.unassigned)],
                        ["Context compactions", f(total.compactions)],
                        [
                          "Year over year",
                          change(
                            metricValue(total),
                            metricValue(d.yearAgo?.[0]),
                          ),
                        ],
                      ].map(([k, v]) => (
                        <button
                          key={k}
                          onClick={() => {
                            const type = (
                              {
                                "Cache reads": "read",
                                "Cache writes": "write",
                                Reasoning: "reasoning",
                                "Tool tokens": "tool",
                              } as Filters
                            )[k];
                            if (type) apply({ metric: type }, "Events");
                            else if (k === "Unassigned project")
                              apply(
                                { project: "Unassigned" },
                                "Reconciliation",
                              );
                            else go("Events");
                          }}
                        >
                          {k}
                          <code>{v}</code>
                        </button>
                      ))}
                    </section>
                  </div>
                  <div className="u-three">
                    {rank("provider", "Providers")}
                    {rank("project")}
                    {rank("operation")}
                  </div>
                </>
              )}
              {["Overview", "Calendar"].includes(section) && (
                <div className="u-focus">
                  <Heat
                    rows={chartRows(d.hours)}
                    metric={metricLabel}
                    pick={(weekday, h) =>
                      apply(
                        { weekday: String(weekday), hour: String(h) },
                        "Events",
                      )
                    }
                  />
                  <section className="u-split">
                    <div className="u-title">
                      <strong>Financial record</strong>
                    </div>
                    {[
                      ["Reported USD", money(total.usd)],
                      ["Reported BRL", money(total.brl, "BRL")],
                      ["Cache savings · est.", money(total.savings)],
                      [
                        "Subscription / month",
                        money(d.policy?.monthlyFee, d.policy?.currency),
                      ],
                      [
                        "Equivalent in BRL",
                        total.estimate != null && d.policy?.fx
                          ? money(total.estimate * d.policy.fx, "BRL")
                          : "—",
                      ],
                    ].map(([k, v]) => (
                      <button key={k} onClick={() => open("policy")}>
                        {k}
                        <code>{v}</code>
                      </button>
                    ))}
                    <p>
                      Estimates exclude unpriced usage. Subscription fees stay
                      separate.
                    </p>
                  </section>
                </div>
              )}
              {section === "Calendar" && (
                <div className="u-three u-calendar-ranks">
                  {["project", "operation", "agent", "model", "provider"].map(
                    (k) => (
                      <div key={k}>{rank(k)}</div>
                    ),
                  )}
                </div>
              )}
              {group && breakdown}
              {group && section !== "Data sources" && (
                <>
                  <div className="u-focus">
                    <Trace
                      rows={chartRows(d.days)}
                      metric={metricLabel}
                      pick={date}
                      exact={exact}
                    />
                    <section className="u-split">
                      <div className="u-title">
                        <strong>Request size</strong>
                        <small>
                          {f(d.distribution?.n ?? total.requests)} requests
                        </small>
                      </div>
                      {[
                        "avg",
                        "p50",
                        "p90",
                        "p95",
                        "p99",
                        "max",
                        "activeMinutes",
                        "tokensPerMinute",
                      ].map((k) => (
                        <button key={k} onClick={() => go("Events")}>
                          {k === "activeMinutes"
                            ? "Active minutes"
                            : k === "tokensPerMinute"
                              ? "Tokens / minute"
                              : k.toUpperCase()}
                          <code>{f(d.distribution?.[k])}</code>
                        </button>
                      ))}
                      <button onClick={() => go("Events")}>
                        View matching events <ChevronRight />
                      </button>
                    </section>
                  </div>
                  <div className="u-three">
                    {Object.keys(d)
                      .filter((k) => dimensions.includes(k) && k !== group)
                      .map((k) => (
                        <div key={k}>{rank(k, label(k))}</div>
                      ))}
                  </div>
                </>
              )}
              {["Overview", "Events", "Reconciliation"].includes(section) &&
                stream}
            </>
          )}
          {d.checkpoints?.length > 0 && (
            <section>
              <div className="u-title">
                <strong>Checkpoint boundaries</strong>
                <small>Within this window · cumulative before / after</small>
              </div>
              {d.checkpoints.map((x: Row, i: number) => (
                <div className="u-line" key={i}>
                  <b>{dateTime(x.at)}</b>
                  <span>{x.state}</span>
                  <code>
                    {f(x.before)} / {f(x.after)}
                  </code>
                </div>
              ))}
            </section>
          )}
          {["Reconciliation", "Data sources"].includes(section) && notes}
          {section === "Data sources" && (
            <section className="u-sources">
              <div className="u-title">
                <ClipboardCheck />
                <strong>Local collection</strong>
                <small>
                  Capture {d.config?.enabled === "1" ? "enabled" : "disabled"}
                  {d.config?.following && " · Following " + d.config.following}
                </small>
              </div>
              <div className="u-line">
                <span>Tracked cursors · {d.config?.files}</span>
                <span>Latest import · {dateTime(d.config?.updated)}</span>
                <span>Last event · {dateTime(d.config?.latest)}</span>
                <span>Invalid records · {f(d.config?.issues)}</span>
              </div>
              {d.health?.map((x: Row) => (
                <div className="u-line" key={x.adapter + x.profile}>
                  <b>
                    {x.adapter} · {x.profile}
                  </b>
                  <span>
                    {x.records} accepted · {x.duplicates} duplicates ·{" "}
                    {x.invalid} invalid · {x.partial} partial
                  </span>
                  <small>{dateTime(x.updated)}</small>
                </div>
              ))}
              {["claude", "codex", "gemini"].map((k, i) => (
                <div className="u-line" key={k}>
                  <b>{["Claude Code", "Codex", "Gemini CLI"][i]}</b>
                  <span>{k}/1</span>
                  <code>clinical usage import --preview --adapter {k}</code>
                  <button onClick={() => open(k)}>Import instructions</button>
                </div>
              ))}
              <p>
                Preview runs locally in the CLI. It reads usage metadata only.
                No account credentials are required. Additional adapters accept
                explicit, structured files.
              </p>
            </section>
          )}
        </>
      )}
      {panel === "policy" && (
        <Thresholds policy={d.policy || {}} close={close} done={done} />
      )}
      {panel && panel !== "policy" && (
        <Dialog title={"Historical import · " + label(panel)} close={close}>
          <div className="u-note">
            <p>
              Use an isolated Clinical home. Check the available dates,
              projects, session count and unsupported rows before granting
              access. Keep previews private.
            </p>
            {d.config?.preview
              ?.filter((x: Row) => x.adapter === panel)
              .map((x: Row) => (
                <p key={x.profile}>
                  {x.files} files · {x.preview.sessions} sessions · {x.records}{" "}
                  candidates · {dateTime(x.preview.first)} –{" "}
                  {dateTime(x.preview.last)}
                </p>
              ))}
            <pre>
              clinical usage import --preview --adapter {panel}
              {"\n"}clinical config usage 1{"\n"}clinical usage import --confirm
              --adapter {panel}
            </pre>
            <p>
              Repeat with the same filters to resume. Stop future collection
              with clinical config usage 0.
            </p>
          </div>
        </Dialog>
      )}
      {selected && (
        <Dialog title={"Observation #" + selected.id} close={close}>
          <div className="u-note">
            <h3>
              {dateTime(selected.ts)} · {fmt(selected.tokens, true)} tokens
            </h3>
            <div className="u-info">
              {Object.entries({
                ...selected.info,
                ...selected,
                info: null,
                original: null,
                pricing: null,
              })
                .filter(([, v]) => v != null)
                .map(([k, v]) => (
                  <div key={k}>
                    <span>{label(k)}</span>
                    <code>{String(v)}</code>
                  </div>
                ))}
            </div>
            <details>
              <summary>Original counters & pricing evidence</summary>
              <pre>
                {JSON.stringify(
                  { record: selected.original, pricing: selected.pricing },
                  null,
                  2,
                )}
              </pre>
            </details>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (DEMO) {
                  say("Demo changes are disabled");
                  return;
                }
                try {
                  await api("usage-edit", {
                    ...Object.fromEntries(new FormData(e.currentTarget)),
                    id: String(selected.id),
                  });
                  done();
                } catch (e) {
                  say(String(e));
                }
              }}
            >
              <h3>Reassign with an audit record</h3>
              {["family", "project", "operation", "note"].map((k) => (
                <label key={k}>
                  {k === "note" ? "Reason" : label(k)}
                  <input
                    name={k}
                    defaultValue={selected.info[k] || ""}
                    required={k === "note"}
                  />
                </label>
              ))}
              <button className="primary" disabled={DEMO}>
                Save assignment
              </button>
            </form>
          </div>
        </Dialog>
      )}
      {hint && (
        <div className="toast" role="status">
          {hint}
        </div>
      )}
    </div>
  );
}
