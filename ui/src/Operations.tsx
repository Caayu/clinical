import {
  age,
  Badge,
  clock,
  duration,
  Empty,
  Head,
  OpName,
  Table,
  Tabs,
  Tools,
} from "./components";
import { basename, now, Operation, states, time, tone } from "./data";
import { useDesk } from "./useDesk";
export const opModes = { timeline: "Timeline", list: "Lista", board: "Kanban" };

export function Timeline({
  items,
  short = false,
}: {
  items: Operation[];
  short?: boolean;
}) {
  const { open } = useDesk();
  const t = now(),
    span = 3600;
  const ticks = [0, 1, 2, 3, 4].map((i) => clock(t - span + (i * span) / 4));
  const position = (ts: number) =>
    Math.max(0, Math.min(100, (100 * (ts - t + span)) / span));
  if (!items.length) return <Empty>Sem operações nesta seleção.</Empty>;
  return (
    <div className="timeline">
      <div className="lane ticks">
        <span>Operação / projeto</span>
        <span>Agente</span>
        <div>
          {ticks.map((k, i) => (
            <small key={i}>{k}</small>
          ))}
        </div>
        <span>Estado</span>
      </div>
      {items.map((o) => {
        const start = o.started || 0,
          last = o.updated || 0;
        const shown = !!start && last >= t - span && last > start;
        const title = [
          o.id,
          basename(o.project),
          o.owner || "Sem agente",
          start ? "Início " + time(start) : "Início desconhecido",
          "Último registro " + time(last),
          o.last?.next || o.origin,
        ].join(" · ");
        return (
          <button
            className={"lane " + tone(o.state)}
            key={o.id}
            data-key={o.id}
            onClick={() => open({ type: "op", value: o })}
            title={
              title +
              " · Faixa entre registros, sem medição de atividade contínua"
            }
          >
            <span>
              <b>{o.id}</b>
              <small>{basename(o.project)}</small>
            </span>
            <span>
              {o.owner || "—"}
              <small>
                {start && last >= start
                  ? duration(last - start) + " registrados"
                  : age(last)}
              </small>
            </span>
            <span className="track">
              {shown ? (
                <>
                  <span
                    style={{
                      left: position(start) + "%",
                      width:
                        Math.max(0.4, position(last) - position(start)) + "%",
                    }}
                  />
                  {(o.marks || o.events?.map((e) => e.at) || [])
                    .filter((x) => x >= t - span)
                    .map((x, i) => (
                      <i key={i} style={{ left: position(x) + "%" }} />
                    ))}
                </>
              ) : (
                <small>
                  {start && last < t - span
                    ? time(last)
                    : start
                      ? "Um registro"
                      : "Início desconhecido"}
                </small>
              )}
            </span>
            <Badge state={o.state} />
          </button>
        );
      })}
      {!short && (
        <p className="note">
          Janela de 60 min · Barras ligam o início ao último relato. Intervalos
          sem evidência não medem trabalho contínuo.
        </p>
      )}
    </div>
  );
}
export function OperationView({
  items,
  mode,
  short = false,
}: {
  items: Operation[];
  mode: string;
  short?: boolean;
}) {
  const { open } = useDesk();
  if (!items.length) return <Empty>Sem operações nesta seleção.</Empty>;
  if (mode === "board")
    return (
      <div className="board">
        {[...new Set(items.map((o) => o.state))].map((state) => (
          <div key={state}>
            <Badge state={state} />
            {items
              .filter((o) => o.state === state)
              .map((o) => (
                <button
                  key={o.id}
                  onClick={() => open({ type: "op", value: o })}
                >
                  <OpName o={o} />
                  <small>
                    {o.owner || "—"} · {age(o.updated)}
                  </small>
                </button>
              ))}
          </div>
        ))}
      </div>
    );
  if (mode === "list")
    return (
      <Table
        head={
          short
            ? ["Operação", "Agente", "Estado", "Relato"]
            : [
                "Operação e próxima ação",
                "Projeto",
                "Agente",
                "Estado",
                "Prioridade",
                "Origem",
                "Atualização",
              ]
        }
        keys={items.map((o) => o.id)}
        rows={items.map((o) =>
          short
            ? [
                <b>{o.id}</b>,
                o.owner || "—",
                <Badge state={o.state} />,
                age(o.updated),
              ]
            : [
                <OpName o={o} />,
                basename(o.project),
                o.owner || "—",
                <Badge state={o.state} />,
                o.priority,
                o.origin === "report"
                  ? "Declarada"
                  : o.origin === "import"
                    ? "Importada"
                    : "Inferida · " + o.origin,
                time(o.updated),
              ],
        )}
        open={(i) => open({ type: "op", value: items[i] })}
      />
    );
  return <Timeline items={items} short={short} />;
}
export function Operations() {
  const { view, change, match, ops, tasks } = useDesk();
  const items = ops.filter(
    (o) =>
      match(o.id, o.project, o.owner, o.last?.next) &&
      (!view.filter ||
        o.state === view.filter ||
        (view.filter === "Em curso" && tasks.includes(o))),
  );
  return (
    <>
      <Tools filters={["Em curso", ...new Set(ops.map((o) => o.state))]}>
        <Tabs
          items={opModes}
          value={view.mode || "timeline"}
          onChange={(mode) => change({ mode })}
        />
      </Tools>
      <section>
        <Head name="Operações" meta={items.length} />
        <OperationView items={items} mode={view.mode || "timeline"} />
      </section>
    </>
  );
}
