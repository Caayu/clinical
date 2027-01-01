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
          : "Sem checkpoint há mais de 1h",
        action: () => open({ type: "op", value: o }),
        icon: o.state === "review" ? FileCheck2 : AlertTriangle,
        severity: ["blocked", "failed"].includes(o.state) ? "red" : "gold",
      });
  }
  const missing = projects.filter((p) => p.availability === "missing");
  const changed = projects.filter(
    (p) => dirty(p) && p.availability !== "archived",
  );
  const clashes = projects.filter((p) => p.git.conflicts > 0);
  if (clashes.length)
    rows.unshift({
      title: clashes.length + " projetos com conflitos",
      why: "Git relata arquivos em conflito",
      icon: GitBranch,
      severity: "red",
      action: () => go(4, { filter: "Conflitos" }),
    });
  if (missing.length)
    rows.push({
      title: missing.length + " diretórios indisponíveis",
      why: "Revisar sem perder checkpoints",
      icon: AlertTriangle,
      severity: "gold",
      action: () => go(2, { filter: "Ausentes" }),
    });
  if (changed.length)
    rows.push({
      title: changed.length + " projetos com alterações",
      why: "Staging, modificações ou arquivos novos",
      icon: GitBranch,
      severity: "gold",
      action: () => go(2, { filter: "Pendentes" }),
    });
  if (
    tasks.some((o) =>
      tasks.some((a) => a.id !== o.id && a.project === o.project),
    )
  )
    rows.push({
      title: "Operações na mesma pasta",
      why: "Conferir worktrees declaradas",
      icon: GitBranch,
      severity: "gold",
      action: () => go(3, { filter: "Em curso" }),
    });
  for (const q of live.queue.filter(
    (q) =>
      (q.state === "expired" && now() - q.ended < 3600) ||
      (q.state === "queued" && q.reason),
  ))
    rows.push({
      title: q.resource + " #" + q.id,
      why: q.state === "expired" ? "Reserva expirada · " + q.owner : q.reason,
      icon: Clock3,
      severity: "gold",
      action: () => open({ type: "lease", value: q }),
    });
  return (
    <section>
      <Head name="Atenção" meta={rows.length + " sinais"} />
      <div className="alerts" aria-label="Alertas do ambiente" role="region">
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
          <Empty>Sem alertas nos dados disponíveis.</Empty>
        )}
      </div>
    </section>
  );
}
export function Scheduler() {
  const { live, open, go, reserved, external, stale } = useDesk();
  const busy = live.pool?.benchmark === "occupied" || reserved.length > 0;
  const status = busy
    ? "Ocupado"
    : stale
      ? "Amostra antiga"
      : external.length
        ? "Interferência possível"
        : "Fila livre";
  return (
    <section>
      <Head name="Reservas" action={() => go(6)} meta={reserved.length}>
        <button onClick={() => open({ type: "reserve" })}>
          <Plus />
          Reservar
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
          title="Um segmento por pedido · até 18 pedidos visíveis"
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
          Exclusão cooperativa ·{" "}
          {reserved.filter((q) => q.state === "active").length} em uso ·{" "}
          {reserved.filter((q) => q.state === "queued").length} na fila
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
        onClick={() => go(5, { filter: "Externos" })}
      >
        <SquareTerminal />
        <span>
          {external.length
            ? external.length + " processos Godot ou Blender observados"
            : "Sem Godot ou Blender na amostra"}
        </span>
        <ArrowUpRight className="end" />
      </button>
    </section>
  );
}
export function Mission() {
  const { agents, ops, tasks, go, open, view, change } = useDesk();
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
              name="Operações ao vivo"
              action={() => go(3)}
              meta={tasks.length + " em curso"}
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
                <span>Próxima ação</span>
                <b>{first.id}</b>
                <span>{first.last?.next}</span>
                <ArrowUpRight className="end" />
              </button>
            )}
          </section>
          <section>
            <Head
              name="Processos de agentes"
              action={() => go(1)}
              meta={agents.length + " observados"}
            />
            <div className="agentstrip">
              {agents.slice(0, 4).map((p) => (
                <button
                  key={p.pid}
                  data-key={"pid" + p.pid}
                  onClick={() => open({ type: "agent", value: p })}
                >
                  <Agent name={p.agent} />
                  <small>PID {p.pid}</small>
                  <span>
                    {cpu(p.cpu)} <small>CPU</small> · {bytes(p.ram || null)}
                  </span>
                </button>
              ))}
              {!agents.length && <Empty>Nenhum agente observado.</Empty>}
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
