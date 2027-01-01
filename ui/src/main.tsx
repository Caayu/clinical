import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import {
  Activity,
  PanelsTopLeft,
  ChartNoAxesCombined,
  Boxes,
  Folder,
  GitFork,
  Timer,
  Workflow,
  Settings,
  Search,
  Plus,
  ChevronRight,
  Menu,
  Pause,
  Play,
  Layers,
  SquareTerminal,
  Radio,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";
import { Desk, useController, titles, useDesk } from "./useDesk";
import { Mission } from "./Mission";
import { Explorer } from "./Explorer";
import { Artifacts } from "./Artifacts";
import { Operations } from "./Operations";
import { Processes, Queue } from "./Resources";
import { Dialog, Inspector, nameOf } from "./Inspect";
import { Empty, Head, Table, Tools, clock } from "./components";
import { DEMO } from "./data";
import mark from "./mark.svg";
import "./style.css";
import "./clinical.css";
import { ShiftPicker } from "./Shift";
import { Usage } from "./usage/Usage";
function SettingsView() {
  const { config: c, save } = useDesk();
  return c ? (
    <section>
      <Head name="Local environment" meta="Windows x64" />
      <div className="preferences">
        <h3>Monitored roots</h3>
        {c.roots.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <code>clinical root "D:\Studio"</code>
        <h3>Monitoring</h3>
        {(
          [
            ["timeout", "Session heartbeat timeout · 5 to 86,400 seconds"],
            ["interval", "Sampling interval · 2 to 60 seconds"],
            ["samples", "Retention · 30 to 17,280 samples"],
            ["exclude", "Excluded folders · comma-separated"],
          ] as const
        ).map(([k, t]) => (
          <label key={k}>
            {t}
            <input
              key={c[k]}
              defaultValue={c[k]}
              onBlur={(e) => {
                if (e.target.value !== c[k]) save(k, e.target.value);
              }}
            />
          </label>
        ))}
        <label>
          Godot and Blender interference
          <select
            value={c.external}
            onChange={(e) => save("external", e.target.value)}
          >
            <option value="warn">Warn</option>
            <option value="block">Wait for exit</option>
          </select>
        </label>
        <label>
          Quiet mode
          <input
            type="checkbox"
            checked={c.quiet === "1"}
            onChange={(e) => save("quiet", e.target.checked ? "1" : "0")}
          />
        </label>
        {(["processGpu", "usage"] as const).map((k) => (
          <label key={k}>
            {k === "processGpu"
              ? "Process GPU and memory counters"
              : "Accept reported usage and costs"}
            <input
              type="checkbox"
              checked={c[k] === "1"}
              onChange={(e) => save(k, e.target.checked ? "1" : "0")}
            />
          </label>
        ))}
        <h3>Claude profiles</h3>
        <p>{c.profiles?.join(" · ") || "No additional profiles"}</p>
        <code>clinical profile "Studio" "D:\Studio\Profile"</code>
        <h3>Privacy</h3>
        <p>
          Loopback only · Read-only Git · No conversations or arguments
          collected. Model, account and context require reports.
        </p>
        {!document.documentElement.hasAttribute("data-demo") && (
          <a
            href={DEMO ? "#" : "#demo"}
            onClick={() => setTimeout(() => location.reload(), 15)}
          >
            {DEMO ? "Exit demo" : "Open synthetic demo"}
          </a>
        )}
      </div>
    </section>
  ) : (
    <Empty>Settings unavailable.</Empty>
  );
}
function Servers() {
  const { servers, open, view, match } = useDesk(),
    rows = servers.filter(
      (m) =>
        match(m.name, m.scope, m.client) &&
        (!view.filter || view.filter === m.status),
    );
  return (
    <>
      <Tools filters={[...new Set(servers.map((m) => m.status))]} />
      <section>
        <Head
          name="Passive diagnostics"
          meta={
            servers.length -
            new Set(servers.map((m) => m.name)).size +
            " duplicate names"
          }
        />
        <p className="note">
          The inventory checks configuration and executable paths. Connection
          and latency remain unknown.
        </p>
        <Table
          head={[
            "Server",
            "Client",
            "Transport",
            "Executable",
            "Diagnostics",
            "Scope",
          ]}
          rows={rows.map((m) => [
            m.name,
            m.client,
            m.transport,
            m.command || "—",
            m.status,
            m.scope,
          ])}
          open={(i) => open({ type: "mcp", value: rows[i] })}
        />
      </section>
    </>
  );
}
const pages = [
  Mission,
  Processes,
  Explorer,
  Operations,
  Explorer,
  Processes,
  Queue,
  Artifacts,
  Servers,
  SettingsView,
  Usage,
];
const icons = [
  PanelsTopLeft,
  SquareTerminal,
  Folder,
  Layers,
  GitFork,
  Activity,
  Timer,
  Boxes,
  Workflow,
  Settings,
  ChartNoAxesCombined,
];
function App() {
  const d = useController(),
    [menu, toggle] = useState(false);
  useEffect(() => {
    if (!menu) return;
    const fn = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        toggle(false);
        document.querySelector<HTMLButtonElement>(".mobile")?.focus();
      }
    };
    window.addEventListener("keydown", fn);
    document.querySelector<HTMLButtonElement>("aside [aria-current]")?.focus();
    return () => window.removeEventListener("keydown", fn);
  }, [menu]);
  const {
    view,
    ops,
    projects,
    agents,
    servers,
    live,
    open,
    stale,
    config,
    save,
    go,
  } = d;
  const { page: p, full } = view,
    Page = pages[p];
  const counts = [
    null,
    agents.length,
    projects.length,
    ops.length,
    projects.filter((x) => x.git.repo && x.git.repo !== x.path).length,
    null,
    d.reserved.length,
    null,
    servers.length,
    null,
  ];
  function nav(i: number) {
    const Icon = icons[i];
    return (
      <button
        key={i}
        title={
          i === 10 ? "Usage · Alt+U" : titles[i] + " · Alt+" + ((i + 1) % 10)
        }
        aria-current={p === i ? "page" : undefined}
        onClick={() => {
          go(i);
          toggle(false);
        }}
      >
        <Icon />
        {titles[i]}
        {counts[i] != null && <small className="end">{counts[i]}</small>}
      </button>
    );
  }
  return (
    <Desk.Provider value={d}>
      <aside className={menu ? "open" : ""}>
        <div className="brand">
          <img alt="" src={mark} />
          CLINICAL
        </div>
        <nav>
          {nav(0)}
          <h4>Workspace</h4>
          {[1, 2, 3, 4].map(nav)}
          <h4>Infrastructure</h4>
          {[5, 6, 7, 8].map(nav)}
          {nav(10)}
        </nav>
        <div className="bottom">
          {nav(9)}
          <div className="host">
            <Radio />
            <span>
              {DEMO
                ? "Isolated demo"
                : live.index === "busy"
                  ? "Indexing…"
                  : "Local host"}
              <small>Written in Blood.</small>
            </span>
          </div>
        </div>
      </aside>
      <main
        onClick={(e) => {
          if (menu && !(e.target as Element).closest(".mobile")) toggle(false);
        }}
      >
        <header>
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => toggle(!menu)}
          >
            <Menu />
          </button>
          <button
            className="plain"
            aria-label="Back"
            disabled={!d.canBack}
            onClick={d.back}
          >
            <ArrowLeft />
          </button>
          <span className="crumb">
            Clinical <ChevronRight />
            {titles[p]}
          </span>
          <button
            className="search end"
            onClick={() => open({ type: "palette" })}
          >
            <Search />
            Search or run<kbd>Ctrl K</kbd>
          </button>
          <ShiftPicker />
          {!DEMO && live.review === "1" && (
            <strong
              className="demo"
              title="Private snapshot. This queue is independent of your original installation."
            >
              Review · isolated queue
            </strong>
          )}
          {DEMO && <strong className="demo">DEMO · SYNTHETIC</strong>}
          <span
            className={
              "status " +
              (d.error ? "red" : stale || live.quiet ? "gold" : "green")
            }
          >
            <i />
            {d.error
              ? "Offline"
              : live.quiet
                ? "Quiet"
                : stale
                  ? "Stale"
                  : DEMO
                    ? "Simulation"
                    : "Live"}
          </span>
          <button
            className="plain"
            title="Refresh"
            aria-label="Refresh"
            onClick={() => d.refresh()}
          >
            <RefreshCw />
          </button>
        </header>
        <article>
          <div className="heading">
            <div>
              <div className="eyebrow">
                <em /> {String(p + 1).padStart(2, "0")} /{" "}
                {full
                  ? "INVESTIGATION"
                  : p === 0
                    ? "SYSTEM MONITOR"
                    : p === 10
                      ? "TOKEN INTELLIGENCE"
                      : p < 5
                        ? "WORKSPACE"
                        : "INFRASTRUCTURE"}{" "}
                <span>
                  · {live.history[0] ? clock(live.history[0].at) : "—"}
                </span>
              </div>
              <h1 tabIndex={-1}>{full ? nameOf(full) : titles[p]}</h1>
            </div>
            <div className="actions">
              {p === 10 && (
                <span className="usage-clock">
                  {Intl.DateTimeFormat().resolvedOptions().timeZone} · Local
                  time
                </span>
              )}
              {full ? (
                <button onClick={d.back}>
                  <ArrowLeft />
                  Back
                </button>
              ) : (
                <>
                  {[0, 5, 6].includes(p) && (
                    <button
                      aria-pressed={config?.quiet === "1"}
                      onClick={() =>
                        save("quiet", config?.quiet === "1" ? "0" : "1")
                      }
                    >
                      {config?.quiet === "1" ? <Play /> : <Pause />}Quiet mode
                    </button>
                  )}
                  {[0, 3].includes(p) && (
                    <button
                      className="primary"
                      onClick={() => open({ type: "report" })}
                    >
                      <Plus />
                      New operation
                    </button>
                  )}
                  {[5, 6].includes(p) && (
                    <button
                      className="primary"
                      onClick={() => open({ type: "reserve" })}
                    >
                      <Plus />
                      Reserve
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
          {d.error && (
            <div role="alert" className="danger">
              Connection failed · {d.error}
              <button onClick={() => d.refresh()}>Retry</button>
            </div>
          )}
          {d.loading ? (
            <Empty>Loading local index…</Empty>
          ) : full ? (
            <section className="details full">
              <Inspector target={full} />
            </section>
          ) : (
            <Page />
          )}
        </article>
      </main>
      {d.overlay && <Dialog key={d.overlay.type} />}{" "}
      {d.notice && (
        <div className="toast" role="status">
          {d.notice}
        </div>
      )}
    </Desk.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
