import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import {
  Activity,
  PanelsTopLeft,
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
function SettingsView() {
  const { config: c, save } = useDesk();
  return c ? (
    <section>
      <Head name="Ambiente local" meta="Windows x64" />
      <div className="preferences">
        <h3>Raízes monitoradas</h3>
        {c.roots.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <code>conductor root "D:\Studio"</code>
        <h3>Monitoramento</h3>
        {(
          [
            ["interval", "Intervalo de captura · 2 a 60 segundos"],
            ["samples", "Retenção · 30 a 17.280 amostras"],
            ["exclude", "Pastas excluídas · separadas por vírgula"],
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
          Interferência de Godot e Blender
          <select
            value={c.external}
            onChange={(e) => save("external", e.target.value)}
          >
            <option value="warn">Avisar</option>
            <option value="block">Aguardar saída</option>
          </select>
        </label>
        <label>
          Modo silencioso
          <input
            type="checkbox"
            checked={c.quiet === "1"}
            onChange={(e) => save("quiet", e.target.checked ? "1" : "0")}
          />
        </label>
        <h3>Perfis Claude</h3>
        <p>{c.profiles?.join(" · ") || "Nenhum perfil adicional"}</p>
        <code>conductor profile "Studio" "D:\Studio\Perfil"</code>
        <h3>Privacidade</h3>
        <p>
          Loopback · Git em leitura · Sem captura de conversas ou argumentos.
          Modelo, conta e contexto dependem de relatos.
        </p>
        {!document.documentElement.hasAttribute("data-demo") && (
          <a
            href={DEMO ? "#" : "#demo"}
            onClick={() => setTimeout(() => location.reload(), 15)}
          >
            {DEMO ? "Sair da demonstração" : "Abrir demonstração fictícia"}
          </a>
        )}
      </div>
    </section>
  ) : (
    <Empty>Preferências indisponíveis.</Empty>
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
          name="Diagnóstico passivo"
          meta={
            servers.length -
            new Set(servers.map((m) => m.name)).size +
            " nomes repetidos"
          }
        />
        <p className="note">
          O inventário verifica configuração e executável. Conexão e latência
          permanecem desconhecidas.
        </p>
        <Table
          head={[
            "Servidor",
            "Cliente",
            "Transporte",
            "Executável",
            "Diagnóstico",
            "Escopo",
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
        title={titles[i] + " · Alt+" + ((i + 1) % 10)}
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
          Conductor
        </div>
        <nav>
          {nav(0)}
          <h4>Workspace</h4>
          {[1, 2, 3, 4].map(nav)}
          <h4>Infraestrutura</h4>
          {[5, 6, 7, 8].map(nav)}
        </nav>
        <div className="bottom">
          {nav(9)}
          <div className="host">
            <Radio />
            <span>
              {DEMO
                ? "Demo isolada"
                : live.index === "busy"
                  ? "Indexando…"
                  : "Host local"}
              <small>Blood · v0.2.0-rc.1</small>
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
            aria-label="Voltar"
            disabled={!d.canBack}
            onClick={d.back}
          >
            <ArrowLeft />
          </button>
          <span className="crumb">
            Conductor <ChevronRight />
            {titles[p]}
          </span>
          <button
            className="search end"
            onClick={() => open({ type: "palette" })}
          >
            <Search />
            Buscar ou executar<kbd>Ctrl K</kbd>
          </button>
          {DEMO && <strong className="demo">DEMO · FICTÍCIO</strong>}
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
                ? "Silencioso"
                : stale
                  ? "Sem leitura recente"
                  : DEMO
                    ? "Simulação"
                    : "Ao vivo"}
          </span>
          <button
            className="plain"
            title="Atualizar"
            aria-label="Atualizar"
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
                  ? "INVESTIGAÇÃO"
                  : p === 0
                    ? "CENTRAL DE OPERAÇÕES"
                    : p < 5
                      ? "WORKSPACE"
                      : "INFRAESTRUTURA"}{" "}
                <span>
                  · {live.history[0] ? clock(live.history[0].at) : "—"}
                </span>
              </div>
              <h1 tabIndex={-1}>{full ? nameOf(full) : titles[p]}</h1>
            </div>
            <div className="actions">
              {full ? (
                <button onClick={d.back}>
                  <ArrowLeft />
                  Voltar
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
                      {config?.quiet === "1" ? <Play /> : <Pause />}Modo
                      silencioso
                    </button>
                  )}
                  {[0, 3].includes(p) && (
                    <button
                      className="primary"
                      onClick={() => open({ type: "report" })}
                    >
                      <Plus />
                      Nova operação
                    </button>
                  )}
                  {[5, 6].includes(p) && (
                    <button
                      className="primary"
                      onClick={() => open({ type: "reserve" })}
                    >
                      <Plus />
                      Reservar
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
          {d.error && (
            <div role="alert" className="danger">
              Falha na comunicação · {d.error}
              <button onClick={() => d.refresh()}>Tentar novamente</button>
            </div>
          )}
          {d.loading ? (
            <Empty>Carregando índice local…</Empty>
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
