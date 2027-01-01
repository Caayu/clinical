import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  ChevronDown,
  Activity,
  Network,
  TriangleAlert,
} from "lucide-react";
import {
  Agent,
  Badge,
  Empty,
  Facts,
  Head,
  Table,
  Tabs,
  Tools,
  age,
  clock,
  duration,
} from "./components";
import {
  api,
  basename,
  bytes,
  cpu,
  now,
  time,
  type Conflict,
  type Session,
  type Proc,
  type Metric,
} from "./data";
import { useDesk } from "./useDesk";
import { Trace } from "./Pulse";
import "./sessions.css";

export function boundProcess(s: Session, list: Proc[]) {
  return list.find(
    (p) => p.pid === s.pid && s.stamp && s.stamp !== "0" && p.stamp === s.stamp,
  );
}
export function parentOf(child: Proc, list: Proc[]) {
  return list.find(
    (p) =>
      p.pid === child.parent &&
      p.pid !== child.pid &&
      p.stamp &&
      child.stamp &&
      p.stamp !== "0" &&
      child.stamp !== "0" &&
      BigInt(p.stamp) < BigInt(child.stamp),
  );
}
const closed = (s: Session) =>
  ["failed", "completed", "disconnected"].includes(s.state);
const pair = (a?: string, b?: string) => (
  <span className="session-pair" title={[a, b].filter(Boolean).join(" · ")}>
    <b>{a || "—"}</b>
    <small>{b || "—"}</small>
  </span>
);
const load = (p?: Proc) => (
  <span className="session-pair numeric">
    <b>{cpu(p?.cpu ?? null)}</b>
    <small>{bytes(p?.ram || null)}</small>
  </span>
);
const graphics = (p?: Proc) => (
  <span className="session-pair numeric">
    <b>{cpu(p?.gpu ?? null)}</b>
    <small>{bytes(p?.vram)}</small>
  </span>
);
const status = (s: Session) => (
  <span className="session-pair">
    <Badge state={s.state} />
    <small>{s.source}</small>
  </span>
);
const identity = (s: Session) => (
  <span className="session-pair">
    <Agent name={s.provider} />
    <small>{s.session}</small>
  </span>
);

function Registry({ rows }: { rows: Session[] }) {
  const { live, open } = useDesk();
  return (
    <section className="registry">
      <Head
        name="Agent registry"
        meta={rows.length + " sessions · latest heartbeat first"}
      />
      <Table
        head={[
          "Provider / session",
          "Model / effort",
          "Operation / project",
          "State / source",
          "Duration / activity",
          "CPU / RAM",
          "GPU / VRAM",
          "Milestone / next",
        ]}
        keys={rows.map((s) => "session-" + s.session)}
        open={(i) => open({ type: "session", value: rows[i] })}
        rows={rows.map((s) => {
          const p = closed(s) ? undefined : boundProcess(s, live.processes);
          return [
            identity(s),
            pair(s.model, s.effort),
            pair(s.operation, basename(s.project || "")),
            status(s),
            pair(
              duration(
                Math.max(0, (closed(s) ? s.heartbeat : now()) - s.started),
              ),
              age(s.activity),
            ),
            load(p),
            graphics(p),
            pair(s.milestone, s.next),
          ];
        })}
      />
      <p className="registry-note">
        Agents declare their sessions. Resource samples require a matching PID
        and creation time. A dash indicates an unavailable reading.
      </p>
    </section>
  );
}
function Timeline({ rows }: { rows: Session[] }) {
  const { open } = useDesk(),
    end = now(),
    start = end - 3600;
  const pct = (at: number) => Math.max(0, Math.min(100, (at - start) / 36));
  return (
    <section className="signal-log">
      <Head
        name="Session timeline"
        meta="Last hour · reported span, not continuous execution"
      />
      <div className="session-lane session-axis">
        <span>Session</span>
        <span className="session-times">
          {[60, 45, 30, 15, 0].map((m) => (
            <span key={m}>{m === 0 ? "Now" : clock(end - m * 60)}</span>
          ))}
        </span>
        <span>Latest report</span>
      </div>
      {rows.map((s) => (
        <button
          key={s.session}
          className="session-lane"
          data-key={"lane-" + s.session}
          onClick={() => open({ type: "session", value: s })}
        >
          {pair(s.provider, s.session)}
          <span
            className="session-lane-plot"
            title={time(s.started) + " – " + time(s.heartbeat)}
          >
            {s.heartbeat >= start ? (
              <>
                <span
                  className={"span-line " + s.state}
                  style={{
                    left: pct(s.started) + "%",
                    width: pct(s.heartbeat) - pct(s.started) + "%",
                  }}
                />
                <i
                  style={{ left: pct(s.activity) + "%" }}
                  title={"Activity · " + time(s.activity)}
                />
              </>
            ) : (
              <small>Outside window</small>
            )}
          </span>
          {status(s)}
        </button>
      ))}
      {!rows.length && <Empty>No sessions in this view.</Empty>}
      <p className="registry-note">
        Line from first report to last heartbeat. The marker shows the latest
        activity.
      </p>
    </section>
  );
}
function Tree({ rows }: { rows: Session[] }) {
  const { live, open, view, change, match } = useDesk();
  const collapsed = view.expanded || [],
    list = live.processes;
  const edges = new Map<number, Proc[]>();
  for (const p of list) {
    const parent = parentOf(p, list);
    if (!parent) continue;
    const children = edges.get(parent.pid) || [];
    children.push(p);
    edges.set(parent.pid, children);
  }
  const seen = new Set<number>();
  const roots = rows
    .filter((s) => !closed(s))
    .map((s) => boundProcess(s, list))
    .filter((p): p is Proc => !!p);
  const walk = (p: Proc, depth: number): { p: Proc; depth: number }[] => {
    if (seen.has(p.pid) || depth > 40) return [];
    seen.add(p.pid);
    return [
      { p, depth },
      ...(edges.get(p.pid) || []).flatMap((c) => walk(c, depth + 1)),
    ];
  };
  const observed = roots.length === 0;
  if (observed)
    roots.push(...list.filter((p) => p.agent && match(p.agent, p.name, p.pid)));
  const forest = roots
    .sort((a, b) => a.start - b.start)
    .flatMap((p) => walk(p, 0));
  const hidden = new Set<number>();
  const sum = (key: "ram" | "cpu") => {
    const values = forest
      .map(({ p }) => p[key])
      .filter((v): v is number => v != null && (key !== "ram" || v > 0));
    return values.length
      ? key === "ram"
        ? bytes(values.reduce((a, b) => a + b, 0))
        : cpu(values.reduce((a, b) => a + b, 0))
      : "—";
  };
  return (
    <section className="process-family">
      <Head
        name="Process tree"
        meta={
          forest.length +
          " unique processes · " +
          sum("cpu") +
          " CPU · " +
          sum("ram") +
          " working sets"
        }
      />
      <p className="registry-note">
        {observed ? "Detected agent executables" : "Declared roots"} and
        observed descendants. Totals include available readings once per
        process. Children do not inherit an operation.
      </p>
      <div className="scroll">
        <div className="process-branches">
          <div className="process-branch session-axis">
            <span>Process / PID</span>
            <span>Association</span>
            <span>CPU</span>
            <span>RAM</span>
            <span>GPU</span>
            <span>VRAM</span>
            <span>Runtime</span>
          </div>
          {forest.map(({ p, depth }) => {
            const key = p.pid + ":" + p.stamp,
              folded = collapsed.includes(key);
            const skip = hidden.has(p.parent) && depth > 0;
            if (skip || folded) hidden.add(p.pid);
            if (skip) return null;
            const linked = rows.filter(
              (s) => !closed(s) && boundProcess(s, [p]),
            );
            return (
              <div className="process-branch" key={key}>
                <div style={{ paddingLeft: Math.min(8, depth) * 16 }}>
                  {edges.has(p.pid) ? (
                    <button
                      aria-label={"Toggle " + p.name}
                      aria-expanded={!folded}
                      onClick={() =>
                        change({
                          expanded: folded
                            ? collapsed.filter((x) => x !== key)
                            : [...collapsed, key],
                        })
                      }
                    >
                      {folded ? <ChevronRight /> : <ChevronDown />}
                    </button>
                  ) : (
                    <Network />
                  )}
                  <button
                    className="link"
                    onClick={() => open({ type: "agent", value: p })}
                  >
                    {p.name} · {p.pid}
                  </button>
                </div>
                <span>
                  {linked.length
                    ? linked.map((s) => (
                        <button
                          className="link"
                          key={s.session}
                          onClick={() => open({ type: "session", value: s })}
                        >
                          {s.session}
                        </button>
                      ))
                    : depth
                      ? "Observed child"
                      : "Observed root"}
                </span>
                <span>{cpu(p.cpu)}</span>
                <span>{bytes(p.ram || null)}</span>
                <span>{cpu(p.gpu ?? null)}</span>
                <span>{bytes(p.vram)}</span>
                <span>{duration(now() - p.start)}</span>
              </div>
            );
          })}
        </div>
      </div>
      {!forest.length && (
        <Empty>
          No active session has a verified process lifetime. See Observed for
          system processes.
        </Empty>
      )}
    </section>
  );
}
export function ConflictDetail({ c }: { c: Conflict }) {
  const { live, open, go } = useDesk();
  return (
    <>
      <Facts
        rows={{
          Severity: c.severity,
          Evidence: c.evidence,
          Confidence: c.certainty,
          Entities: c.entities,
          Detected: time(c.at),
          State: c.state,
          "Recommended action": c.action,
        }}
      />
      {live.sessions
        ?.filter((s) =>
          c.entities
            .split(", ")
            .some((id) => id === s.session || id === s.agent),
        )
        .map((s) => (
          <button
            key={s.session}
            onClick={() => open({ type: "session", value: s })}
          >
            {s.session}
            <ArrowUpRight />
          </button>
        ))}
      <button onClick={() => go(6)}>Inspect resource queue</button>
    </>
  );
}
function Risks() {
  const { live, open, match } = useDesk(),
    rows = (live.conflicts || []).filter((c) =>
      match(c.entities, c.kind, c.evidence),
    );
  return (
    <section>
      <Head
        name="Coordination conflicts"
        meta="Advisory · no automatic intervention"
      />
      {rows.map((c, i) => (
        <button
          key={i}
          className="item risk-row"
          onClick={() => open({ type: "conflict", value: c })}
        >
          <TriangleAlert className={c.severity === "high" ? "red" : "gold"} />
          {pair(c.kind, c.certainty + " · " + c.severity)}
          {pair(c.entities, c.evidence)}
          <span>{c.action}</span>
          <ChevronRight />
        </button>
      ))}
      {!rows.length && <Empty>No matching evidence of contention.</Empty>}
    </section>
  );
}
export function ProcessHistory({ p }: { p: Proc }) {
  const [history, set] = useState<Metric[]>([]),
    { live } = useDesk();
  useEffect(() => {
    if (!p.stamp) return;
    let valid = true;
    api<Metric[]>("process-history", { pid: String(p.pid), stamp: p.stamp })
      .then((h) => {
        if (valid) set(h);
      })
      .catch(() => {
        if (valid) set([]);
      });
    return () => {
      valid = false;
    };
  }, [p.stamp, p.pid, live.history[0]?.at]);
  if (!history.length)
    return <Empty>No retained process samples for this lifetime.</Empty>;
  return (
    <div className="process-traces">
      <h3>Observed history · {history.length} samples</h3>
      {(["cpu", "gpu", "ram", "vram"] as const).map((k) => (
        <div key={k}>
          <small>{k.toUpperCase()}</small>
          <Trace
            h={history.map((x) => ({
              ...x,
              total: live.history[0]?.total || x.ram || 1,
            }))}
            k={k}
          />
        </div>
      ))}
    </div>
  );
}
export function SessionDetail({ initial }: { initial: Session }) {
  const { live, ops, open } = useDesk(),
    [details, set] = useState(initial);
  const s = details.session === initial.session ? details : initial,
    p = boundProcess(s, live.processes);
  const op = ops.find((o) => o.id === s.operation);
  useEffect(() => {
    let active = true;
    api<Session[]>("sessions", { session: initial.session })
      .then((a) => {
        if (a[0] && active) set(a[0]);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initial.session, live]);
  return (
    <>
      <div className="session-title">
        <Agent name={s.provider} />
        <Badge state={s.state} />
        <small>{s.source}</small>
      </div>
      <Facts
        rows={{
          Identity: s.agent,
          Client: s.client,
          "Declared model": s.model,
          "Model reported": s.declaredAt?.model ? time(s.declaredAt.model) : undefined,
          Effort: s.effort,
          "Declared state": s.declared,
          Started: time(s.started),
          Heartbeat: time(s.heartbeat),
          Activity: time(s.activity),
          "Declared workspace": s.project,
          "Indexed branch": s.branch,
          "Index updated": s.branchAt ? time(s.branchAt) : undefined,
          Operation: op ? (
            <button
              className="link"
              onClick={() => open({ type: "op", value: op })}
            >
              {op.id} · {op.state}
            </button>
          ) : (
            s.operation
          ),
          Task: s.task,
          Milestone: s.milestone,
          "Next action": s.next,
          Output: s.output,
          Resource: s.resource,
        }}
      />
      <h3>Process association</h3>
      <Facts
        rows={{
          "Declared PID": s.pid,
          "Observed creation ticks": s.stamp,
          "Current match": p ? (
            <button
              className="link"
              onClick={() => open({ type: "agent", value: p })}
            >
              {p.name} · {p.pid}
            </button>
          ) : (
            "Unavailable"
          ),
          CPU: cpu(p?.cpu ?? null),
          RAM: bytes(p?.ram || null),
          GPU: cpu(p?.gpu ?? null),
          "Dedicated GPU": bytes(p?.vram),
          "Shared GPU": bytes(p?.shared),
          "Sample time": p ? time(live.history[0]?.at) : null,
        }}
      />
      {p && <ProcessHistory p={p} />}
      {s.usage && (
        <>
          <h3>Declared usage · {time(s.usageAt || 0)}</h3>
          <Facts
            rows={{
              Source: s.usage.source,
              Input: s.usage.input,
              Output: s.usage.tokensOut,
              Cached: s.usage.cached,
              Reasoning: s.usage.reasoning,
              "Reported cost": s.usage.cost
                ? s.usage.cost + " " + s.usage.currency
                : null,
            }}
          />
        </>
      )}
      <h3>Session events</h3>
      {s.events?.map((e, i) => (
        <div className="signal-event" key={i}>
          <Activity />
          <div>
            <b>{e.action.replaceAll("_", " ")}</b> · {e.state}
            <small>
              {time(e.at)} · {e.milestone || "—"}
            </small>
          </div>
        </div>
      ))}
    </>
  );
}
export function Sessions({ filters }: { filters: string[] }) {
  const { live, match, view, change, fail } = useDesk(),
    mode = view.mode || "registry";
  const [page, setPage] = useState<Session[]>([]);
  const offset = view.offset;
  useEffect(() => {
    if (!offset) return;
    let active = true;
    api<{ sessions: Session[] }>("activity", { offset: String(offset) })
      .then((data) => {
        if (active) setPage(data.sessions);
      })
      .catch(fail);
    return () => {
      active = false;
    };
  }, [offset, live]);
  const all = offset ? page : live.sessions || [];
  const rows = all.filter((s) =>
    match(
      s.agent,
      s.session,
      s.provider,
      s.project,
      s.operation,
      s.milestone,
      s.model,
      s.state,
      s.branch,
    ),
  );
  return (
    <>
      <Tools filters={mode === "observed" ? filters : undefined}>
        <Tabs
          items={{
            registry: "Registry",
            timeline: "Timeline",
            tree: "Process tree",
            risks: "Conflicts",
            observed: "Observed",
          }}
          value={mode}
          onChange={(mode) => change({ mode, filter: "" })}
        />
        {mode === "observed" && (
          <select
            aria-label="Sort processes"
            value={view.order || "RAM"}
            onChange={(e) => change({ order: e.target.value })}
          >
            {["CPU", "RAM", "GPU", "VRAM"].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        )}
      </Tools>
      {mode !== "observed" &&
        mode !== "risks" &&
        (offset > 0 || all.length === 64) && (
          <div className="toolbar">
            <button
              disabled={!offset}
              onClick={() => change({ offset: offset - 64 })}
            >
              Previous
            </button>
            <small>
              Sessions {offset + 1}–{offset + all.length} · filters apply to
              this page
            </small>
            <button
              disabled={all.length !== 64}
              onClick={() => change({ offset: offset + 64 })}
            >
              Next
            </button>
          </div>
        )}
      {mode === "registry" ? (
        <Registry rows={rows} />
      ) : mode === "tree" ? (
        <Tree rows={rows} />
      ) : mode === "timeline" ? (
        <Timeline rows={rows} />
      ) : mode === "risks" ? (
        <Risks />
      ) : null}
    </>
  );
}
