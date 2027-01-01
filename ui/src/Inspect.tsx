import { useEffect, useRef, useState, FormEvent, ReactNode } from "react";
import { ArrowUpRight, Expand, X, Search, Plus } from "lucide-react";
import { Target, titles, useDesk } from "./useDesk";
import { Badge, CopyButton, Empty, Facts, Head } from "./components";
import { api, Operation, states, time, basename, DEMO } from "./data";
import { ProjectDetail } from "./Explorer";
import { LeaseDetail, MetricDetail, ProcessDetail } from "./Resources";
import { labels } from "./Pulse";
import { AssetDetail } from "./Artifacts";
export function nameOf(x: Target) {
  switch (x.type) {
    case "metric":
      return labels[x.value];
    case "op":
      return x.value.id;
    case "asset":
      return basename(x.value.path);
    case "lease":
      return x.value.resource + " · #" + x.value.id;
    default:
      return x.value.name;
  }
}
function OperationDetail({ o }: { o: Operation }) {
  const { open, go, projects } = useDesk(),
    [data, set] = useState<Operation>(),
    [compact, text] = useState(""),
    [failure, error] = useState("");
  useEffect(() => {
    let active = true;
    error("");
    set(undefined);
    Promise.all([
      api<Operation>("resume", { id: o.id }),
      api<{ text: string }>("compact", { id: o.id }),
    ])
      .then(([d, s]) => {
        if (active) {
          set(d);
          text(s.text);
        }
      })
      .catch((e) => {
        if (active) error(e.message);
      });
    return () => {
      active = false;
    };
  }, [o.id]);
  if (failure) return <Empty>{failure}</Empty>;
  if (!data) return <Empty>Carregando histórico…</Empty>;
  const l = data.last,
    p = projects.find((x) => x.path === o.project);
  return (
    <>
      <div className="actions">
        <Badge state={data.state} />
        <button
          onClick={() =>
            open({ type: "report", value: { ...o, last: data.last } })
          }
        >
          <Plus />
          Checkpoint
        </button>
        <CopyButton value={compact} label="Copiar retomada" />
        <CopyButton value={JSON.stringify(data, null, 2)} label="JSON" />
      </div>
      <Facts
        rows={{
          Objetivo: l?.objective,
          Marco: l?.milestone,
          "Próxima ação": l?.next,
          Pendências: l?.pending,
          Bloqueios: l?.blockers,
          Dependências: l?.dependencies,
          Decisões: l?.decisions,
          Testes: l?.tests,
          Evidências: l?.evidence,
          Documentos: l?.docs,
          Entrega: l?.delivery,
          Aprovação: l?.approval,
        }}
      />
      <h3>Identidade e contexto</h3>
      <Facts
        rows={{
          Origem:
            o.origin === "report"
              ? "Declarado pelo agente"
              : o.origin === "import"
                ? "Importado"
                : o.origin + " · ID inferido",
          Agente: o.owner,
          Modelo: l?.model,
          Effort: l?.effort,
          Sessão: l?.session,
          "PID declarado": l?.pid,
          "Uso reportado": l?.usage ? JSON.stringify(l.usage) : null,
          Worktree: data.project,
          Branch: data.branch,
          Commit: data.sha,
          Início: time(o.started || 0),
          Atualização: time(o.updated),
        }}
      />
      <div className="actions">
        {p && (
          <button onClick={() => open({ type: "project", value: p })}>
            Inspecionar projeto
          </button>
        )}
        <button onClick={() => go(7, { op: o.id })}>
          Artefatos relacionados
        </button>
      </div>
      <details>
        <summary>Arquivos relevantes no índice</summary>
        <pre>{data.files?.join("\n") || "Sem arquivos informados."}</pre>
      </details>
      <h3>Checkpoints e eventos</h3>
      {data.events?.length ? (
        data.events.map((e, i) => (
          <div className="event" key={i}>
            <small>
              {time(e.at)} · {e.agent} · {e.sha?.slice(0, 9)}
            </small>
            <b>
              {states[e.state]} · {e.details.milestone}
            </b>
            <p>{e.details.next}</p>
            {i > 0 && (
              <details>
                <summary>Detalhes do relato</summary>
                <pre>{JSON.stringify(e.details, null, 2)}</pre>
              </details>
            )}
          </div>
        ))
      ) : (
        <Empty>Sem checkpoints registrados.</Empty>
      )}
    </>
  );
}
export function Inspector({ target: x }: { target: Target }) {
  switch (x.type) {
    case "op":
      return <OperationDetail o={x.value} />;
    case "metric":
      return <MetricDetail k={x.value} />;
    case "agent":
      return <ProcessDetail p={x.value} />;
    case "asset":
      return <AssetDetail a={x.value} />;
    case "lease":
      return <LeaseDetail q={x.value} />;
    case "project":
      return <ProjectDetail p={x.value} />;
    case "mcp":
      return (
        <Facts
          rows={{
            Cliente: x.value.client,
            Escopo: x.value.scope,
            Executável: x.value.command,
            Transporte: x.value.transport,
            Diagnóstico: x.value.status,
            Conexão: "Não verificada",
            Latência: "Indisponível",
          }}
        />
      );
  }
}
function Palette() {
  const { ops, projects, open, go } = useDesk(),
    [term, set] = useState(""),
    [pos, move] = useState(0);
  const items = [
    ...titles.map((title, i) => ({ title, run: () => go(i) })),
    { title: "Nova operação", run: () => open({ type: "report" }) },
    { title: "Reservar recurso", run: () => open({ type: "reserve" }) },
    ...ops.map((o) => ({
      title: o.id,
      run: () => open({ type: "op", value: o }),
    })),
    ...projects.map((p) => ({
      title: p.name,
      run: () => open({ type: "project", value: p }),
    })),
  ]
    .filter((i) => i.title.toLowerCase().includes(term.toLowerCase()))
    .slice(0, 12);
  return (
    <>
      <div className="palette">
        <Search />
        <input
          autoFocus
          aria-label="Pesquisar"
          placeholder="Ação, projeto ou operação"
          value={term}
          onChange={(e) => {
            set(e.target.value);
            move(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") items[pos]?.run();
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              move(
                Math.max(
                  0,
                  Math.min(
                    items.length - 1,
                    pos + (e.key === "ArrowDown" ? 1 : -1),
                  ),
                ),
              );
            }
          }}
        />
        <kbd>ESC</kbd>
      </div>
      {items.map((x, i) => (
        <button
          key={i}
          className={"item " + (i === pos ? "chosen" : "")}
          onClick={x.run}
        >
          {x.title}
          <ArrowUpRight className="end" />
        </button>
      ))}
      {!items.length && <Empty>Nenhum resultado.</Empty>}
    </>
  );
}
function Editor({ op, lease }: { op?: Operation; lease: boolean }) {
  const { projects, close, notify, refresh } = useDesk(),
    [error, set] = useState(""),
    [busy, wait] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    wait(true);
    try {
      const fields = Object.fromEntries(new FormData(e.currentTarget));
      await api(
        lease ? "reserve" : "report",
        lease ? fields : { ...op?.last, ...fields },
      );
      close();
      notify(lease ? "Solicitação registrada" : "Checkpoint salvo");
      refresh();
    } catch (e) {
      set((e as Error).message);
      wait(false);
    }
  }
  return (
    <form onSubmit={submit}>
      {lease ? (
        <>
          <label>
            Recurso
            <select name="resource">
              {[
                "benchmark",
                "gpu",
                "godot",
                "blender",
                "cpu",
                "render",
                "compile",
                "video",
              ].map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <label>
            Expiração em segundos
            <input
              name="ttl"
              type="number"
              min="2"
              max="86400"
              required
              defaultValue="300"
            />
          </label>
          <p>
            Exclusividade cooperativa. Espere a reserva ficar em uso antes de
            começar. Outros processos podem interferir.
          </p>
        </>
      ) : (
        <>
          <div className="pair">
            <label>
              ID da operação
              <input
                name="id"
                required
                pattern={"[A-Za-z0-9_.\\-]+"}
                maxLength={100}
                defaultValue={op?.id}
                readOnly={!!op}
              />
            </label>
            <label>
              Projeto
              <select name="project" required defaultValue={op?.project}>
                {projects.map((p) => (
                  <option key={p.path} value={p.path}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="pair">
            <label>
              Agente
              <input
                required
                name="agent"
                defaultValue={op?.owner || "local"}
              />
            </label>
            <label>
              Estado
              <select
                name="state"
                defaultValue={
                  op && op.state !== "unknown" ? op.state : "running"
                }
              >
                {Object.keys(states)
                  .slice(0, 15)
                  .map((s) => (
                    <option key={s} value={s}>
                      {states[s]}
                    </option>
                  ))}
              </select>
            </label>
          </div>
          {(
            [
              ["objective", "Objetivo"],
              ["milestone", "Último marco"],
              ["next", "Próxima ação"],
              ["pending", "Pendências"],
              ["tests", "Testes"],
              ["blockers", "Bloqueios"],
            ] as const
          ).map(([k, t]) => (
            <label key={k}>
              {t}
              <input name={k} defaultValue={op?.last?.[k] || ""} />
            </label>
          ))}
          <details>
            <summary>Evidências e sessão</summary>
            {(
              [
                ["decisions", "Decisões"],
                ["dependencies", "Dependências"],
                ["docs", "Documentos"],
                ["evidence", "Evidências"],
                ["delivery", "Entrega"],
                ["approval", "Aprovação"],
                ["session", "Sessão"],
                ["model", "Modelo"],
                ["effort", "Effort"],
                ["pid", "PID"],
              ] as const
            ).map(([k, t]) => (
              <label key={k}>
                {t}
                <input name={k} defaultValue={op?.last?.[k] || ""} />
              </label>
            ))}
          </details>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy}>
        Confirmar
      </button>
    </form>
  );
}
export function Dialog() {
  const { overlay: x, go, close, view } = useDesk(),
    ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    el.querySelector("input")?.focus();
    return () => el.close();
  }, []);
  if (!x) return null;
  const edit = x.type === "report" || x.type === "reserve",
    palette = x.type === "palette",
    target = palette || edit ? null : (x as Target);
  return (
    <dialog
      ref={ref}
      aria-label={target ? nameOf(target) : palette ? "Comandos" : "Formulário"}
      className={target ? "drawer" : "dialog"}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const b = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < b.left ||
            e.clientX > b.right ||
            e.clientY < b.top ||
            e.clientY > b.bottom
          )
            close();
        }
      }}
    >
      {palette ? (
        <Palette />
      ) : (
        <>
          <Head
            name={
              target
                ? nameOf(target)
                : x.type === "reserve"
                  ? "Reservar recurso"
                  : x.type === "report" && x.value
                    ? "Novo checkpoint"
                    : "Nova operação"
            }
          >
            {target && (
              <button onClick={() => go(view.page, { ...view, full: target })}>
                <Expand />
                Ampliar
              </button>
            )}
            <button aria-label="Fechar" onClick={close}>
              <X />
            </button>
          </Head>
          {target ? (
            <div className="details">
              <Inspector target={target} />
            </div>
          ) : (
            <Editor
              lease={x.type === "reserve"}
              op={x.type === "report" ? x.value : undefined}
            />
          )}
        </>
      )}
    </dialog>
  );
}
