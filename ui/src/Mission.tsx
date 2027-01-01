import { useState } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  AlertTriangle,
  Plus,
  Timer,
  GitBranch,
  FileCheck2,
  SquareTerminal,
  Clock3,
  PauseCircle,
} from "lucide-react";
import { useDesk } from "./useDesk";
import { Head, Empty, Agent, age, Badge, Tabs } from "./components";
import { Pulse } from "./Pulse";
import { dirty, states, now, bytes, cpu } from "./data";
import { OperationView, opModes } from "./Operations";
import { Deliveries } from "./Artifacts";
export function Attention() {
  const { ops, tasks, projects, live, go, open } = useDesk();
  const rows: {
    title: string;
    why: string;
    action: () => void;
    icon: typeof AlertTriangle;
    severity: string;
  }[] = [];
  for (const o of ops) {
    const need = [
      "blocked",
      "failed",
      "rate_limited",
      "review",
      "waiting_permission",
      "waiting_resource",
      "waiting_user",
      "interrupted",
    ].includes(o.state);
    const delay = tasks.includes(o) && now() - o.updated > 3600;
    if (need || delay)
      rows.push({
        title: o.id,
        why: need
          ? states[o.state] +
            " · " +
            (o.last?.blockers || o.last?.next || age(o.updated))
          : "No checkpoint in over an hour",
        action: () => open({ type: "op", value: o }),
        icon: o.state === "review" ? FileCheck2 : AlertTriangle,
        severity: ["blocked", "failed"].includes(o.state) ? "red" : "gold",
      });
  }
  for (const c of live.conflicts || [])
    rows.unshift({
      title: c.kind,
      why: c.certainty + " · " + c.entities,
      icon: AlertTriangle,
      severity: c.severity === "high" ? "red" : "gold",
      action: () => open({ type: "conflict", value: c }),
    });
  const missing = projects.filter((p) => p.availability === "missing");
  const changed = projects.filter(
    (p) => dirty(p) && p.availability !== "archived",
  );
  const clashes = projects.filter((p) => p.git.conflicts > 0);
  if (clashes.length)
    rows.unshift({
      title: clashes.length + " projects with conflicts",
      why: "Git reports file conflicts",
      icon: GitBranch,
      severity: "red",
      action: () => go(4, { filter: "Conflicts" }),
    });
  if (missing.length)
    rows.push({
      title: missing.length + " missing directories",
      why: "Review and keep checkpoints",
      icon: AlertTriangle,
      severity: "gold",
      action: () => go(2, { filter: "Missing" }),
    });
  if (changed.length)
    rows.push({
      title: changed.length + " projects with changes",
      why: "Staged, modified or new files",
      icon: GitBranch,
      severity: "gold",
      action: () => go(2, { filter: "Uncommitted" }),
    });
  if (
    tasks.some((o) =>
      tasks.some((a) => a.id !== o.id && a.project === o.project),
    )
  )
    rows.push({
      title: "Operations in the same folder",
      why: "Check reported worktrees",
      icon: GitBranch,
      severity: "gold",
      action: () => go(3, { filter: "In progress" }),
    });
  for (const q of live.queue.filter(
    (q) =>
      (q.state === "expired" && now() - q.ended < 3600) ||
      (q.state === "queued" && q.reason),
  ))
    rows.push({
      title: q.resource + " #" + q.id,
      why: q.state === "expired" ? "Expired lease · " + q.owner : q.reason,
      icon: Clock3,
      severity: "gold",
      action: () => open({ type: "lease", value: q }),
    });
  return (
    <section>
      <Head name="Attention center" meta={rows.length + " signals"} />
      <div className="alerts" aria-label="Environment alerts" role="region">
        {rows.length ? (
          rows.map(({ title, why, action, icon: Icon, severity }, i) => (
            <button key={i} className="item" onClick={action}>
              <Icon className={severity} />
              <span>
                <b>{title}</b>
                <small>{why}</small>
              </span>
              <ChevronRight className="end" />
            </button>
          ))
        ) : (
          <Empty>No alerts in available data.</Empty>
        )}
      </div>
    </section>
  );
}
export function Scheduler() {
  const { live, open, go, reserved, external, stale } = useDesk();
  const busy = live.pool?.benchmark === "occupied" || reserved.length > 0;
  const status = busy
    ? "Busy"
    : stale
      ? "Stale sample"
      : external.length
        ? "Possible interference"
        : "Available";
  return (
    <section>
      <Head name="Resource monitor" action={() => go(6)} meta={reserved.length}>
        <button onClick={() => open({ type: "reserve" })}>
          <Plus />
          Reserve
        </button>
      </Head>
      <button className="benchmark" onClick={() => go(6)}>
        <span className="between">
          <span className="inline">
            <Timer />
            Benchmark
          </span>
          <b
            className={
              busy ? "red" : stale || external.length ? "gold" : "green"
            }
          >
            {status}
          </b>
        </span>
        <span
          className="segments"
          title="One segment per request · up to 18 requests"
        >
          {Array.from({ length: 18 }, (_, i) => (
            <i
              key={i}
              className={
                i < reserved.length
                  ? reserved[i].state === "active"
                    ? "taken"
                    : "wait"
                  : ""
              }
            />
          ))}
        </span>
        <small>
          Cooperative access ·{" "}
          {reserved.filter((q) => q.state === "active").length} active ·{" "}
          {reserved.filter((q) => q.state === "queued").length} queued
        </small>
      </button>
      {reserved.slice(0, 2).map((q) => (
        <button
          className="item mini"
          key={q.id}
          onClick={() => open({ type: "lease", value: q })}
        >
          <Badge state={q.state} />
          <span>
            {q.resource} · {q.owner}
          </span>
          <small className="end">P{q.priority}</small>
        </button>
      ))}
      <button
        className="item mini"
        onClick={() => go(5, { filter: "External" })}
      >
        <SquareTerminal />
        <span>
          {external.length
            ? external.length + " Godot or Blender processes observed"
            : "No Godot or Blender in the last sample"}
        </span>
        <ArrowUpRight className="end" />
      </button>
    </section>
  );
}
export function Mission() {
  const { agents, ops, tasks, go, open, view, change, live } = useDesk();
  const active = (live.sessions || []).filter(
    (s) => !["disconnected", "completed", "failed"].includes(s.state),
  );
  const highlights = [...tasks, ...ops.filter((o) => !tasks.includes(o))].slice(
    0,
    5,
  );
  const first =
    tasks.find((o) => o.last?.next) || ops.find((o) => o.last?.next);
  return (
    <div className="overview">
      <Pulse />
      <div className="columns">
        <div className="stack">
          <section>
            <Head
              name="Live operations"
              action={() => go(3)}
              meta={tasks.length + " active"}
            >
              <Tabs
                items={opModes}
                value={view.mode || "timeline"}
                onChange={(mode) => change({ mode })}
              />
            </Head>
            <OperationView
              items={highlights}
              mode={view.mode || "timeline"}
              short
            />
            {first && (
              <button
                className="next"
                onClick={() => open({ type: "op", value: first })}
              >
                <span>Next action</span>
                <b>{first.id}</b>
                <span>{first.last?.next}</span>
                <ArrowUpRight className="end" />
              </button>
            )}
          </section>
          <section>
            <Head
              name="Active agents"
              action={() => go(1)}
              meta={
                active.length + " declared · " + agents.length + " observed"
              }
            />
            <div className="agentstrip">
              {active.slice(0, 4).map((s) => (
                <button
                  key={s.session}
                  data-key={"session" + s.session}
                  onClick={() => open({ type: "session", value: s })}
                >
                  <Agent name={s.provider} />
                  <small>
                    {s.operation || s.session} · {age(s.activity)}
                  </small>
                  <small>{s.milestone || s.task || "No milestone"}</small>
                  <Badge state={s.state} />
                </button>
              ))}
              {!active.length &&
                agents.slice(0, 4).map((p) => (
                  <button
                    key={p.pid}
                    data-key={"pid" + p.pid}
                    onClick={() => open({ type: "agent", value: p })}
                  >
                    <Agent name={p.agent} />
                    <small>
                      PID {p.pid} · {age(p.start)}
                    </small>
                    {ops
                      .filter(
                        (o) =>
                          Number(o.last?.pid) === p.pid &&
                          p.start &&
                          p.start <= o.updated,
                      )
                      .slice(0, 1)
                      .map((o) => (
                        <small
                          key={o.id}
                          title={[o.id, o.project, o.last?.next].join(" · ")}
                        >
                          {o.id} · {o.last?.model || o.owner}
                        </small>
                      ))}
                    <span>
                      {cpu(p.cpu)} <small>CPU</small> · {bytes(p.ram || null)}
                    </span>
                  </button>
                ))}
              {!active.length && !agents.length && (
                <Empty>No observed agents.</Empty>
              )}
            </div>
          </section>
        </div>
        <div className="stack">
          <Attention />
          <Scheduler />
        </div>
      </div>
      <Deliveries />
    </div>
  );
}
