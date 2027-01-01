import { api, bytes, cpu, Proc, Lease, time, now } from "./data";
import {
  Head,
  Tools,
  Table,
  Agent,
  Badge,
  Facts,
  Empty,
  duration,
  age,
} from "./components";
import { fields, labels, Pulse, Trace, statistics, value } from "./Pulse";
import { useDesk, Field } from "./useDesk";
import { OperationView } from "./Operations";
export function group(p: Proc) {
  if (p.agent) return p.agent;
  if (/^godot/i.test(p.name)) return "Godot";
  if (/^blender/i.test(p.name)) return "Blender";
  if (/^(clang|cl\.|blood|cmake|cargo|gcc|msbuild|ninja)/i.test(p.name))
    return "Build";
  if (/^(node|python|conductor|codex-|claude-)/i.test(p.name))
    return "Auxiliares";
  return "Sistema";
}
export function Processes() {
  const { view, live, change, match, open, ops, history } = useDesk(),
    isAgent = view.page === 1;
  const items = live.processes
    .filter(
      (p) =>
        (!isAgent || group(p) !== "Sistema") &&
        match(p.name, p.agent, p.pid, group(p)) &&
        (!view.filter ||
          (view.filter === "Externos"
            ? ["Blender", "Godot"].includes(group(p))
            : group(p) === view.filter)),
    )
    .sort((a, b) =>
      view.order === "CPU" ? (b.cpu ?? -1) - (a.cpu ?? -1) : b.ram - a.ram,
    );
  const h =
    history.length && live.history.length
      ? [
          ...live.history,
          ...history.filter((m) => m.at < live.history.at(-1)!.at),
        ]
      : live.history;
  return (
    <>
      {!isAgent && (
        <>
          <Pulse />
          <section>
            <Head
              name="Histórico de recursos"
              meta={
                h.length +
                " amostras · GPU compartilhada " +
                bytes(h[0]?.shared)
              }
            />
            <div className="plots">
              {fields.map((k) => (
                <div key={k}>
                  <button
                    className="link"
                    onClick={() => open({ type: "metric", value: k })}
                  >
                    {labels[k]} · {value(k, h[0]?.[k])}
                  </button>
                  <Trace h={h} k={k} large />
                </div>
              ))}
            </div>
          </section>
        </>
      )}
      <Tools
        filters={[
          "Externos",
          ...new Set(
            live.processes
              .map(group)
              .filter((k) => !isAgent || k !== "Sistema"),
          ),
        ]}
      >
        <button
          onClick={() =>
            change({ order: view.order === "CPU" ? "RAM" : "CPU" })
          }
        >
          Ordenar · {view.order || "RAM"}
        </button>
      </Tools>
      {isAgent && (
        <section>
          <Head name="Sessões com relato" meta="Dados declarados" />
          <OperationView
            mode="list"
            items={ops.filter(
              (o) =>
                o.last &&
                match(o.id, o.owner, o.project, o.last.model) &&
                (!view.filter || o.owner === view.filter),
            )}
          />
        </section>
      )}
      <section>
        <Head name="Processos observados" meta={items.length} />
        <Table
          head={[
            "Executável",
            "Grupo",
            "PID",
            "Pai",
            "Início",
            "CPU",
            "RAM",
            "Leitura",
            "Escrita",
          ]}
          keys={items.map((p) => "pid" + p.pid)}
          rows={items.map((p) => [
            p.name,
            group(p),
            p.pid,
            p.parent,
            time(p.start),
            cpu(p.cpu),
            bytes(p.ram || null),
            bytes(p.reads || null),
            bytes(p.writes || null),
          ])}
          open={(i) => open({ type: "agent", value: items[i] })}
        />
      </section>
    </>
  );
}
export function ProcessDetail({ p }: { p: Proc }) {
  const { live, open, ops } = useDesk();
  return (
    <>
      <Facts
        rows={{
          Processo: p.name,
          PID: p.pid,
          Grupo: group(p),
          Origem: "Executável observado · grupo inferido",
          "Estado da sessão": "Desconhecido",
          Início: time(p.start),
          Duração: p.start ? duration(now() - p.start) : null,
          CPU: cpu(p.cpu),
          RAM: bytes(p.ram || null),
          "Leitura de E/S": bytes(p.reads || null),
          "Escrita de E/S": bytes(p.writes || null),
          Pai:
            (live.processes.find((x) => x.pid === p.parent)?.name || "—") +
            " · " +
            p.parent,
          "GPU por processo": "Indisponível",
        }}
      />
      <h3>Conexões declaradas</h3>
      {ops
        .filter(
          (o) =>
            Number(o.last?.pid) === p.pid && p.start && p.start <= o.updated,
        )
        .map((o) => (
          <button key={o.id} onClick={() => open({ type: "op", value: o })}>
            {o.id} · {o.owner}
          </button>
        ))}
      <h3>Filhos observados</h3>
      {live.processes
        .filter((x) => x.parent === p.pid)
        .map((x) => (
          <button key={x.pid} onClick={() => open({ type: "agent", value: x })}>
            {x.name} · {x.pid}
          </button>
        ))}
    </>
  );
}
export function MetricDetail({ k }: { k: Field }) {
  const { live, open, go, reserved, ops, stale, history, view } = useDesk();
  const h =
    view.page === 5 && history.length
      ? [
          ...live.history,
          ...history.filter(
            (m) => m.at < (live.history.at(-1)?.at || Infinity),
          ),
        ]
      : live.history;
  const { peak, average, count } = statistics(h, k);
  const top = [...live.processes]
    .filter((p) =>
      k === "self"
        ? p.name.toLowerCase() === "conductor.exe"
        : k === "cpu"
          ? p.cpu != null
          : k === "ram"
            ? p.ram > 0
            : false,
    )
    .sort((a, b) => (k === "cpu" ? b.cpu! - a.cpu! : b.ram - a.ram))
    .slice(0, 10);
  return (
    <>
      <Trace h={h} k={k} large />
      <Facts
        rows={{
          Atual: value(
            k,
            h[0]?.[k] ??
              (k === "self"
                ? top.reduce((s, p) => s + p.ram, 0) || null
                : null),
          ),
          Pico: value(k, peak),
          Média: value(k, average),
          Amostras: count,
          Atualizado: time(h[0]?.at) + (stale ? " · antigo" : ""),
          Reservas: reserved.map((l) => l.resource + " #" + l.id).join(", "),
        }}
      />
      <h3>Processos · medição atual</h3>
      {top.length ? (
        <Table
          head={["Nome", "CPU", "RAM"]}
          rows={top.map((p) => [p.name, cpu(p.cpu), bytes(p.ram || null)])}
          open={(i) => open({ type: "agent", value: top[i] })}
        />
      ) : (
        <Empty>Sem atribuição confiável por processo para este contador.</Empty>
      )}
      {ops
        .filter((o) =>
          top.some(
            (p) =>
              p.pid === Number(o.last?.pid) && p.start && p.start <= o.updated,
          ),
        )
        .map((o) => (
          <button key={o.id} onClick={() => open({ type: "op", value: o })}>
            {o.id} · PID declarado
          </button>
        ))}
      <button onClick={() => go(5)}>Histórico completo</button>
    </>
  );
}
function Release({ q }: { q: Lease }) {
  const { refresh, fail, close } = useDesk();
  return q.owner === "panel" && !q.ended ? (
    <button
      onClick={(e) => {
        e.stopPropagation();
        api("cancel", { id: String(q.id) })
          .then(() => {
            close();
            refresh();
          })
          .catch(fail);
      }}
    >
      {q.state === "active" ? "Liberar" : "Cancelar"}
    </button>
  ) : null;
}
export function Queue() {
  const { live, open, match, external, config, view } = useDesk();
  const items = live.queue.filter(
    (q) =>
      match(q.owner, q.id, q.resource, q.reason) &&
      (!view.filter || q.state === view.filter),
  );
  return (
    <>
      <Tools filters={[...new Set(live.queue.map((q) => q.state))]} />
      <section>
        <Head
          name="Exclusividade cooperativa"
          meta={
            "Política · " +
            (config?.external === "block" ? "aguardar" : "avisar")
          }
        />
        <p className="note">
          {external.length
            ? "Interferência possível · " +
              external.map((p) => p.name + " #" + p.pid).join(", ")
            : "Nenhum processo Godot ou Blender na última leitura. Outros programas ainda podem interferir."}
        </p>
        <Table
          head={[
            "ID",
            "Recurso",
            "Cliente",
            "Estado",
            "Modo",
            "Prioridade",
            "Início",
            "Fim / TTL",
            "Motivo / saída",
            "Ação",
          ]}
          rows={items.map((q) => [
            q.id,
            q.resource,
            q.owner,
            <Badge state={q.state} />,
            q.mode,
            q.priority,
            time(q.started),
            time(q.ended || q.expires),
            q.reason || (q.code ?? "—"),
            <Release q={q} />,
          ])}
          open={(i) => open({ type: "lease", value: items[i] })}
        />
      </section>
    </>
  );
}
export function LeaseDetail({ q }: { q: Lease }) {
  return (
    <>
      <Badge state={q.state} />
      <Facts
        rows={{
          Recurso: q.resource,
          Cliente: q.owner,
          PID: q.pid || "—",
          Modo: q.mode,
          Prioridade: q.priority,
          Criação: time(q.created),
          Início: time(q.started),
          Ocupação: q.started ? duration((q.ended || now()) - q.started) : "—",
          Expiração: time(q.expires),
          Término: time(q.ended),
          Bloqueio: q.reason,
          Saída: q.code,
        }}
      />
      <Release q={q} />
    </>
  );
}
