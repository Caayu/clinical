import React, { useState, useEffect, ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  Grid2X2,
  Boxes,
  Folder,
  GitFork,
  Cpu,
  Timer,
  Image,
  Workflow,
  Settings,
  Search,
  Plus,
  ArrowUpRight,
  ChevronRight,
  GitBranch,
  Terminal,
  TriangleAlert,
  Copy,
  Check,
  Command,
  Menu,
  Pause,
  Play,
  Layers,
  FolderGit2,
  FolderOpen,
  File,
  SquareTerminal,
  Radio,
  MemoryStick,
  Gpu,
  HardDrive,
  LayoutList,
  Columns3,
  X,
  RefreshCw,
  Eye,
  ArrowDownUp,
} from "lucide-react";
import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./style.css";
import {
  api,
  basename,
  bytes,
  cpu,
  dirty,
  numeric,
  states,
  time,
  tone,
  Asset,
  Config,
  Live,
  Mcp,
  Metric,
  Operation,
  Proc,
  Project,
  Detail,
} from "./data";
const labels = [
  "Visão geral",
  "Agentes",
  "Projetos",
  "Operações",
  "Worktrees",
  "Recursos",
  "Fila de recursos",
  "Artefatos",
  "Servidores MCP",
  "Configurações",
];
const icons = [
  Grid2X2,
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
const subtitle = [
  "Atividade local e saúde do ambiente",
  "Executáveis observados e sessões reportadas",
  "Inventário local por diretório",
  "Histórico de marcos e próximas ações",
  "Referências locais e vínculos entre diretórios",
  "Medições do Windows e processos ativos",
  "Reservas cooperativas e histórico de execução",
  "Entregas e arquivos de avaliação encontrados",
  "Configuração local e disponibilidade do executável",
  "Preferências deste computador",
];
const resources = [
  "benchmark",
  "gpu",
  "godot",
  "blender",
  "cpu",
  "render",
  "compile",
  "video",
];
function Badge({ state }: { state: string }) {
  return (
    <span className={"badge " + tone(state)}>
      <i />
      {states[state] || state}
    </span>
  );
}
function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}
function Spark({ values }: { values: (number | null)[] }) {
  const data = values
    .slice()
    .reverse()
    .filter((x): x is number => x != null);
  if (data.length < 2) return <div className="text-xs muted">Coletando…</div>;
  const max = Math.max(...data, 1),
    min = Math.min(...data);
  const p = data
    .map((v, i) => [
      (i * 120) / (data.length - 1),
      36 - (31 * (v - min)) / Math.max(max - min, max * 0.04),
    ])
    .join(" ");
  return (
    <svg className="spark" viewBox="0 0 120 40" preserveAspectRatio="none">
      <polygon
        points={"0,40 " + p + " 120,40"}
        fill="currentColor"
        opacity=".08"
      />
      <polyline
        points={p}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function Meters({ h }: { h: Metric[] }) {
  const m = h[0];
  if (!m) return <Empty>Aguardando amostra do Windows…</Empty>;
  const items: [
    string,
    typeof Cpu,
    string,
    string,
    (m: Metric) => number | null,
    string,
  ][] = [
    ["CPU", Cpu, cpu(m.cpu), m.count + " processos", (x) => x.cpu, "cyan"],
    [
      "Memória",
      MemoryStick,
      bytes(m.ram),
      "de " + bytes(m.total),
      (x) => x.ram,
      "green",
    ],
    [
      "GPU",
      Gpu,
      m.gpu == null ? "—" : m.gpu + "%",
      "Motor mais ativo",
      (x) => x.gpu,
      "blue",
    ],
    ["VRAM", HardDrive, bytes(m.vram), "Dedicada", (x) => x.vram, "gold"],
  ];
  return (
    <section className="meters">
      {items.map(([title, Icon, value, sub, get, color]) => (
        <div key={title} className={color}>
          <div>
            <label>
              <Icon />
              {title}
            </label>
            <strong>{value}</strong>
            <small>{sub}</small>
          </div>
          <Spark values={h.slice(0, 60).map(get)} />
        </div>
      ))}
    </section>
  );
}
function CopyButton({
  value,
  label = "Copiar",
}: {
  value: string;
  label?: string;
}) {
  const [ok, set] = useState(false);
  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        set(true);
        setTimeout(() => set(false), 1300);
      }}
    >
      {ok ? <Check /> : <Copy />}
      {ok ? "Copiado" : label}
    </button>
  );
}
function Header({
  title,
  action,
  children,
}: {
  title: string;
  action?: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="panelhead">
      <h2>{title}</h2>
      {children}
      {action && (
        <button className="plain ml-auto" onClick={action}>
          Ver todos <ArrowUpRight />
        </button>
      )}
    </div>
  );
}
function Table({
  head,
  rows,
  open,
}: {
  head: string[];
  rows: ReactNode[][];
  open?: (i: number) => void;
}) {
  return !rows.length ? (
    <Empty>Nenhum registro para esta seleção.</Empty>
  ) : (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={i}
              tabIndex={open ? 0 : undefined}
              onClick={() => open?.(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter") open?.(i);
              }}
            >
              {row.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function AgentIcon({ name }: { name: string }) {
  return (
    <span
      className={
        "agenticon " +
        (name === "Claude Code" ? "orange" : name === "Codex" ? "cyan" : "blue")
      }
    >
      {name === "Claude Code" ? (
        <span>✳</span>
      ) : name === "Codex" ? (
        <Terminal />
      ) : (
        <Command />
      )}
    </span>
  );
}
function Facts({ data }: { data: Record<string, ReactNode> }) {
  return (
    <dl>
      {Object.entries(data).map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v || v === 0 ? v : "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
function detailRows(d: Detail | null) {
  return d
    ? {
        Marco: d.milestone,
        "Próxima ação": d.next,
        Testes: d.tests,
        Pendências: d.pending,
        Bloqueios: d.blockers,
        Documentos: d.docs,
        Entregas: d.delivery,
        Modelo: d.model,
        Effort: d.effort,
        Sessão: d.session,
        "Uso reportado": d.usage ? JSON.stringify(d.usage) : "—",
      }
    : {};
}
function Preview({ path }: { path: string }) {
  const [src, set] = useState(""),
    [message, info] = useState("");
  useEffect(() => {
    set("");
    info("");
  }, [path]);
  if (src)
    return (
      <img
        alt={basename(path)}
        src={src}
        className="w-full max-h-96 object-contain"
      />
    );
  return (
    <>
      <button
        onClick={() =>
          api<{ src: string }>("preview", { path })
            .then((x) => set(x.src))
            .catch((e) => info(e.message))
        }
      >
        <Image />
        Visualizar imagem
      </button>
      <small>{message}</small>
    </>
  );
}
function App() {
  const [page, setPage] = useState(0),
    [query, setQ] = useState(""),
    [filter, setFilter] = useState(""),
    [modal, setModal] = useState(""),
    [drawer, setDrawer] = useState<ReactNode>(null),
    [palette, setPal] = useState(""),
    [menu, setMenu] = useState(false),
    [err, setErr] = useState(""),
    [toast, setToast] = useState("");
  const [live, setLive] = useState<Live>({
      history: [],
      processes: [],
      queue: [],
      quiet: false,
      index: "",
    }),
    [projects, setP] = useState<Project[]>([]),
    [ops, setO] = useState<Operation[]>([]),
    [assets, setA] = useState<Asset[]>([]),
    [mcp, setM] = useState<Mcp[]>([]),
    [config, setC] = useState<Config>(),
    [board, setBoard] = useState(false),
    [selected, select] = useState<Operation>(),
    [sort, setSort] = useState("RAM"),
    [history, setHistory] = useState<Metric[]>([]);
  const error = (e: Error) => setErr(e.message);
  function load() {
    Promise.all([
      api<Project[]>("projects"),
      api<Operation[]>("operations"),
      api<Config>("settings"),
      api<Mcp[]>("mcp"),
    ])
      .then(([p, o, c, m]) => {
        setP(p);
        setO(o);
        setC(c);
        setM(m);
      })
      .catch(error);
  }
  function tick() {
    api<Live>("live")
      .then((l) => {
        setLive(l);
        setErr("");
      })
      .catch(error);
  }
  function refresh() {
    load();
    tick();
  }
  function close() {
    setModal("");
    setDrawer(null);
    setMenu(false);
    setPal("");
  }
  function go(i: number, q = "", f = "") {
    close();
    setPage(i);
    setQ(q);
    setFilter(f);
    window.scrollTo(0, 0);
  }
  function create(o?: Operation) {
    close();
    select(o);
    setModal("op");
  }
  function notify(s: string) {
    setToast(s);
    setTimeout(() => setToast(""), 3000);
  }
  async function update(key: string, value: string) {
    try {
      setC(await api<Config>("config", { key, value }));
      tick();
      notify("Preferência salva");
    } catch (e) {
      error(e as Error);
    }
  }
  useEffect(() => {
    refresh();
    const fn = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        close();
        setModal("palette");
      }
      if (e.altKey && /^[1-9]$/.test(e.key)) go(+e.key - 1);
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);
  useEffect(() => {
    const t = setInterval(
      () => {
        if (!document.hidden) tick();
      },
      live.quiet ? 15000 : Number(config?.interval || 5) * 1000,
    );
    const v = setInterval(() => {
      if (!document.hidden && !live.quiet) load();
    }, 30000);
    return () => {
      clearInterval(t);
      clearInterval(v);
    };
  }, [live.quiet, config?.interval]);
  useEffect(() => {
    if (page === 5) api<Metric[]>("history").then(setHistory).catch(error);
    if (page !== 7 && page !== 0) return;
    const t = setTimeout(
      () =>
        api<Asset[]>("artifacts", { term: query, kind: filter })
          .then(setA)
          .catch(error),
      page === 0 ? 0 : 220,
    );
    return () => clearTimeout(t);
  }, [query, filter, page, projects]);
  const procs = live.processes,
    agents = procs
      .filter((p) => p.agent && p.agent !== "Terminal")
      .sort((a, b) => b.ram - a.ram),
    active = live.queue.filter((x) => ["queued", "active"].includes(x.state)),
    pending = projects.filter(dirty),
    running = ops.filter((o) =>
      ["running", "starting", "testing", "executing_tool"].includes(o.state),
    ),
    stopped = ops.filter((o) =>
      ["interrupted", "rate_limited", "failed", "blocked"].includes(o.state),
    ),
    external = procs.filter((p) => /^(godot.*|blender)\.exe$/i.test(p.name)),
    repos = projects.filter((p) => p.git.repo),
    trees = repos.filter((p) => p.path !== p.git.repo);
  const match = (s: string) => s.toLowerCase().includes(query.toLowerCase());
  const show = (title: string, content: ReactNode) => {
    close();
    setDrawer(
      <>
        <div className="panelhead">
          <h2>{title}</h2>
          <button onClick={close} className="plain ml-auto" aria-label="Fechar">
            <X />
          </button>
        </div>
        <div className="drawerbody">{content}</div>
      </>,
    );
  };
  function proc(p: Proc) {
    show(
      p.name,
      <>
        <Facts
          data={{
            PID: p.pid,
            Agente: p.agent,
            Origem: "Processo observado",
            "Estado da sessão": "Desconhecido",
            Início: time(p.start),
            Duração: p.start
              ? Math.max(0, Math.round((Date.now() / 1000 - p.start) / 60)) +
                " min"
              : "—",
            CPU: cpu(p.cpu),
            RAM: bytes(p.ram || null),
            "Leitura de E/S": bytes(p.reads || null),
            "Escrita de E/S": bytes(p.writes || null),
            "Processo pai":
              (procs.find((x) => x.pid === p.parent)?.name || "—") +
              " · " +
              p.parent,
            "Modelo / perfil": "Sem relato",
          }}
        />
        <h3>Filhos observados</h3>
        {procs
          .filter((x) => x.parent === p.pid)
          .map((x) => (
            <button key={x.pid} onClick={() => proc(x)}>
              {x.name} · {x.pid}
            </button>
          ))}
      </>,
    );
  }
  function project(p: Project) {
    const g = p.git;
    const main =
      projects.find((x) => x.path.toLowerCase() === g.repo.toLowerCase()) || p;
    show(
      p.name,
      <>
        <p>{p.path}</p>
        <CopyButton value={p.path} />
        <Facts
          data={{
            Tecnologias: [...p.languages, ...p.frameworks].join(" · "),
            Arquivos: numeric(p.files) + (p.partial ? " (parcial)" : ""),
            Tamanho: bytes(p.bytes),
            Atividade: time(p.changed),
            Indexado: time(p.scanned),
            Branch: g.branch,
            Revisão: g.sha,
            Upstream: g.upstream || "Sem vínculo",
            "À frente / atrás": g.ahead + " / " + g.behind,
            Staging: g.staged,
            Modificados: g.modified,
            Novos: g.untracked,
            Conflitos: g.conflicts,
            Stashes: g.stash,
            Diagnóstico: g.warning || "Leitura local",
          }}
        />
        <button onClick={() => go(7, p.path)}>
          Ver artefatos <ArrowUpRight />
        </button>
        {[
          ["Arquivos pendentes", g.files],
          [
            "Operações",
            ops.filter((o) => o.project === p.path).map((o) => o.id),
          ],
          ["Worktrees conhecidas", main.git.trees],
          ["Referências locais e remotas", main.git.refs],
          ["Commits recentes", g.commits],
        ].map(([k, list]) => (
          <React.Fragment key={String(k)}>
            <h3>{k}</h3>
            <pre>{(list as string[]).join("\n") || "—"}</pre>
          </React.Fragment>
        ))}
      </>,
    );
  }
  async function op(o: Operation) {
    try {
      const d = await api<Operation>("resume", { id: o.id });
      show(
        o.id,
        <>
          <div className="actions">
            <Badge state={o.state} />
            <button onClick={() => create(o)}>
              <Plus />
              Checkpoint
            </button>
            <CopyButton value={JSON.stringify(d, null, 2)} label="Contexto" />
          </div>
          <Facts
            data={{
              Projeto: o.project,
              Origem:
                o.origin === "report"
                  ? "Reportado"
                  : o.origin === "import"
                    ? "Importado"
                    : o.origin + " · inferida",
              Responsável: o.owner,
              Atualização: time(o.updated),
              ...detailRows(o.last),
            }}
          />
          <h3>Linha do tempo</h3>
          {d.events?.map((e, i) => (
            <div className="event" key={i}>
              <small>
                {time(e.at)} · {e.agent} · {e.sha.slice(0, 8)}
              </small>
              <p>
                {states[e.state]} · {e.details.milestone}
              </p>
            </div>
          ))}
        </>,
      );
    } catch (e) {
      error(e as Error);
    }
  }
  function asset(a: Asset) {
    show(
      basename(a.path),
      <>
        <Facts
          data={{
            Projeto: basename(a.project),
            Branch: projects.find((p) => p.path === a.project)?.git.branch,
            "Operação (por pasta)": ops.find(
              (o) =>
                o.project === a.project &&
                o.origin.includes("\\") &&
                a.path.startsWith(
                  a.project +
                    "\\" +
                    o.origin.slice(0, o.origin.lastIndexOf("\\") + 1),
                ),
            )?.id,
            Tipo: a.kind,
            Caminho: a.path,
            Modificação: time(a.changed),
            Aprovação: "Sem relato",
          }}
        />
        <div className="actions">
          <CopyButton value={a.path} label="Caminho" />
          <button
            onClick={() =>
              api("folder", { path: a.path })
                .then(() => notify("Pasta aberta"))
                .catch(error)
            }
          >
            <FolderOpen />
            Pasta de origem
          </button>
        </div>
        {a.kind === "Imagem" && <Preview path={a.path} />}
        <p>O Conductor não executa o arquivo.</p>
      </>,
    );
  }
  const nav = (i: number) => {
    const Icon = icons[i];
    const count = (
      {
        1: agents.length,
        2: projects.length,
        3: ops.length,
        4: trees.length,
        6: active.length,
        8: mcp.length,
      } as Record<number, number>
    )[i];
    return (
      <button
        key={i}
        className={page === i ? "current" : ""}
        onClick={() => go(i)}
      >
        <Icon />
        {labels[i]}
        {count != null && <small>{count}</small>}
      </button>
    );
  };
  const headline = (p: Project) => (
    <span className="cell">
      <FolderGit2 />
      {p.name}
    </span>
  );
  const agentRow = (p: Proc) => (
    <span className="cell">
      <AgentIcon name={p.agent} />
      {p.agent || p.name}
    </span>
  );
  const listOps = (items: Operation[], short = false) => (
    <Table
      head={
        short
          ? ["Operação", "Estado", "Atualização"]
          : ["Operação", "Projeto", "Estado", "Agente", "Origem", "Atualização"]
      }
      rows={items.map((o) =>
        short
          ? [<b>{o.id}</b>, <Badge state={o.state} />, time(o.updated)]
          : [
              <b>{o.id}</b>,
              basename(o.project),
              <Badge state={o.state} />,
              o.owner || "—",
              o.origin === "report" ? "Relato" : o.origin,
              time(o.updated),
            ],
      )}
      open={(i) => op(items[i])}
    />
  );
  const rows = (items: Proc[], brief = false) => (
    <Table
      head={
        brief
          ? ["Agente", "PID", "Origem", "CPU", "Memória"]
          : [
              "Processo",
              "PID",
              "Pai",
              "Início",
              "CPU",
              "Memória",
              "Leitura",
              "Escrita",
            ]
      }
      rows={items.map((p) =>
        brief
          ? [
              agentRow(p),
              p.pid,
              <span className="observed">
                <Eye />
                Observado
              </span>,
              cpu(p.cpu),
              bytes(p.ram || null),
            ]
          : [
              p.agent ? agentRow(p) : p.name,
              p.pid,
              p.parent,
              time(p.start),
              cpu(p.cpu),
              bytes(p.ram || null),
              bytes(p.reads || null),
              bytes(p.writes || null),
            ],
      )}
      open={(i) => proc(items[i])}
    />
  );
  const overlaps = ops.filter(
    (o) =>
      running.includes(o) &&
      running.some((x) => x.id !== o.id && x.project === o.project),
  );
  const alerts = [
    [overlaps.length, "Operações na mesma pasta", 3, "ativas"],
    [
      repos.filter((x) => x.git.conflicts).length,
      "Projetos com conflitos Git",
      4,
      "pendentes",
    ],
    [
      stopped.filter((o) => pending.some((p) => p.path === o.project)).length,
      "Operações paradas com alterações locais",
      3,
      "atenção",
    ],
    [pending.length, "Projetos com alterações locais", 2, "pendentes"],
    [external.length, "Processos Godot ou Blender", 5, "externos"],
    [stopped.length, "Operações interrompidas ou bloqueadas", 3, "atenção"],
    [
      repos.filter((p) => p.git.behind).length,
      "Branches atrás do upstream",
      4,
      "atrás",
    ],
    [
      mcp.filter((x) => x.status === "Ausente").length,
      "Executáveis MCP ausentes",
      8,
      "Ausente",
    ],
  ] as const;
  const configView = config && (
    <section>
      <Header title="Ambiente local" />
      <div className="preferences">
        <h3>Raízes monitoradas</h3>
        {config.roots.map((r) => (
          <p key={r}>{r}</p>
        ))}
        <p>
          Adicione uma raiz pela CLI com{" "}
          <code>conductor root "C:\\Projetos"</code>.
        </p>
        {(
          [
            ["interval", "Amostragem (2–60 segundos)"],
            ["samples", "Retenção (30–17.280 amostras)"],
            ["exclude", "Pastas excluídas, separadas por vírgulas"],
          ] as const
        ).map(([k, label]) => (
          <label key={k}>
            {label}
            <input
              defaultValue={config[k]}
              onBlur={(e) => {
                if (e.target.value !== config[k]) update(k, e.target.value);
              }}
            />
          </label>
        ))}
        <label>
          Interferência de Godot e Blender
          <select
            value={config.external}
            onChange={(e) => update("external", e.target.value)}
          >
            <option value="warn">Avisar</option>
            <option value="block">Aguardar saída</option>
          </select>
        </label>
        <label>
          Modo silencioso
          <input
            type="checkbox"
            checked={config.quiet === "1"}
            onChange={(e) => update("quiet", e.target.checked ? "1" : "0")}
          />
        </label>
        <h3>Perfis Claude</h3>
        <p>
          {config.profiles?.join(" · ") || "Nenhum perfil adicional cadastrado"}
        </p>
        <p>
          Cadastre com{" "}
          <code>conductor profile "Claude Max 1" "C:\\Perfil"</code>
        </p>
        <h3>Privacidade</h3>
        <p>
          Loopback · Git em leitura · Sem conversas e argumentos de processos.
          Atribuições de perfil dependem de relato. Interface em português
          brasileiro.
        </p>
      </div>
    </section>
  );
  const filteredOps = ops.filter(
    (o) =>
      match(o.id + " " + o.project + " " + o.owner) &&
      (!filter ||
        (filter === "atenção"
          ? stopped.includes(o)
          : filter === "ativas"
            ? running.includes(o)
            : o.state === filter)),
  );
  const filteredP = (page === 4 ? repos : projects).filter(
    (p) =>
      match(
        [p.name, p.path, ...p.languages, ...p.frameworks, p.git.branch].join(
          " ",
        ),
      ) &&
      (!filter ||
        (filter === "pendentes"
          ? dirty(p)
          : filter === "atrás"
            ? p.git.behind
            : filter === "vinculadas"
              ? p.path !== p.git.repo
              : !p.git.upstream)),
  );
  if (page === 4)
    filteredP.sort((a, b) =>
      (a.git.repo + " " + a.path).localeCompare(b.git.repo + " " + b.path),
    );
  const items = (page === 1 ? procs.filter((p) => p.agent) : procs)
    .filter(
      (p) =>
        match(p.agent + " " + p.name + " " + p.pid) &&
        (!filter ||
          (filter === "externos" ? external.includes(p) : p.agent === filter)),
    )
    .sort((a, b) =>
      sort === "CPU" ? (b.cpu || 0) - (a.cpu || 0) : b.ram - a.ram,
    );
  const options =
    page === 1
      ? [...new Set(procs.map((p) => p.agent).filter(Boolean))]
      : page === 2
        ? ["pendentes"]
        : page === 3
          ? ["ativas", "atenção", ...Object.keys(states).slice(0, 15)]
          : page === 4
            ? ["pendentes", "atrás", "vinculadas", "sem upstream"]
            : page === 5
              ? ["externos"]
              : page === 7
                ? [
                    "Galeria",
                    "Documento",
                    "Executável",
                    "Imagem",
                    "Vídeo",
                    "Blender",
                    "Relatório",
                  ]
                : page === 8
                  ? ["Ausente"]
                  : [];
  const hl = live.history[0];
  const age = hl ? Date.now() / 1000 - hl.at : Infinity;
  const mcpRows = mcp.filter(
    (x) =>
      match(x.name + " " + x.client + " " + x.scope) &&
      (!filter || x.status === filter),
  );
  const commands = [
    ...labels.map((label, i) => ({ label, fn: () => go(i) })),
    { label: "Nova operação", fn: () => create() },
    { label: "Reservar recurso", fn: () => setModal("reserve") },
    ...ops.map((o) => ({ label: o.id, fn: () => op(o) })),
    ...projects.map((p) => ({ label: p.name, fn: () => project(p) })),
  ]
    .filter((x) => x.label.toLowerCase().includes(palette.toLowerCase()))
    .slice(0, 12);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await api(
        modal === "op" ? "report" : "reserve",
        Object.fromEntries(new FormData(e.currentTarget)),
      );
      close();
      refresh();
      notify(modal === "op" ? "Checkpoint salvo" : "Solicitação registrada");
    } catch (e) {
      notify((e as Error).message);
    }
  };
  return (
    <>
      <aside className={menu ? "open" : ""}>
        <div className="brand">
          <svg
            width="30"
            height="30"
            viewBox="0 0 32 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.6"
            strokeLinecap="round"
          >
            <path d="M25 6H13L5 16l8 10h12M27 12H16l-3 4 3 4h6" />
          </svg>
          Conductor
        </div>
        <nav>
          {nav(0)}
          <label>Espaço de trabalho</label>
          {[1, 2, 3, 4].map(nav)}
          <label>Infraestrutura</label>
          {[5, 6, 7, 8].map(nav)}
        </nav>
        <div className="mt-auto">
          {nav(9)}
          <div className="machine">
            <Radio />
            <div>
              <b>{live.index === "busy" ? "Indexando…" : "Host local"}</b>
              <small>127.0.0.1 · v0.1.0</small>
            </div>
            <i />
          </div>
        </div>
      </aside>
      <main>
        <header>
          <button className="mobile plain" onClick={() => setMenu(!menu)}>
            <Menu />
          </button>
          <span className="breadcrumb">
            <Boxes /> Workspace <ChevronRight />
            <b>{labels[page]}</b>
          </span>
          <button className="search" onClick={() => setModal("palette")}>
            <Search />
            Pesquisar ou executar…<kbd>Ctrl K</kbd>
          </button>
          <span
            className={
              "status " +
              (err
                ? "red"
                : live.quiet
                  ? "amber"
                  : age < 65
                    ? "green"
                    : "muted")
            }
          >
            <i />
            {err
              ? "Offline"
              : live.quiet
                ? "Silencioso"
                : age < 65
                  ? "Ao vivo"
                  : "Sem amostra"}
          </span>
          <button
            className="plain"
            title="Atualizar"
            aria-label="Atualizar"
            onClick={refresh}
          >
            <RefreshCw />
          </button>
        </header>
        <article>
          <div className="heading">
            <div>
              <h1>{labels[page]}</h1>
              <p>
                {subtitle[page]}
                {page === 0 && hl
                  ? " · " + new Date(hl.at * 1000).toLocaleTimeString("pt-BR")
                  : ""}
              </p>
            </div>
            <div className="actions">
              {[0, 5, 6].includes(page) && (
                <button
                  title="Alternar modo silencioso"
                  onClick={() =>
                    update("quiet", config?.quiet === "1" ? "0" : "1")
                  }
                >
                  {config?.quiet === "1" ? <Play /> : <Pause />}Modo silencioso
                </button>
              )}
              {[0, 3].includes(page) && (
                <button className="primary" onClick={() => create()}>
                  <Plus />
                  Nova operação
                </button>
              )}
              {[5, 6].includes(page) && (
                <button className="primary" onClick={() => setModal("reserve")}>
                  <Plus />
                  Reservar
                </button>
              )}
            </div>
          </div>
          {err && <p className="error">Falha na comunicação · {err}</p>}
          {page !== 0 && page !== 9 && (
            <div className="toolbar">
              <div>
                <Search />
                <input
                  placeholder={"Buscar em " + labels[page].toLowerCase()}
                  value={query}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
              {options.length > 0 && (
                <select
                  aria-label="Filtro"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="">Todos</option>
                  {options.map((o) => (
                    <option key={o} value={o}>
                      {states[o] || o}
                    </option>
                  ))}
                </select>
              )}
              {page === 3 && (
                <button onClick={() => setBoard(!board)}>
                  {board ? <LayoutList /> : <Columns3 />}
                  {board ? "Lista" : "Quadro"}
                </button>
              )}
              {[1, 5].includes(page) && (
                <button onClick={() => setSort(sort === "CPU" ? "RAM" : "CPU")}>
                  <ArrowDownUp />
                  {sort}
                </button>
              )}
            </div>
          )}
          {page === 0 && (
            <>
              <Meters h={live.history} />
              <div className="overview">
                <div className="stack">
                  <section>
                    <Header title="Agentes detectados" action={() => go(1)}>
                      <span className="count">{agents.length}</span>
                    </Header>
                    {rows(agents.slice(0, 6), true)}
                  </section>
                  <section>
                    <Header title="Operações recentes" action={() => go(3)}>
                      <span className="count">
                        {running.length}{" "}
                        {running.length === 1 ? "ativa" : "ativas"}
                      </span>
                    </Header>
                    {listOps(ops.slice(0, 6), true)}
                  </section>
                </div>
                <div className="stack">
                  <section>
                    <Header title="Fila de recursos" action={() => go(6)} />
                    <div className="queuecard">
                      <div>
                        <span
                          className={
                            "round " + (active.length ? "amber" : "green")
                          }
                        >
                          <Timer />
                        </span>
                        <div>
                          <b>
                            {active.length ? active[0].resource : "Fila livre"}
                          </b>
                          <small>
                            {active.filter((x) => x.state === "active").length}{" "}
                            em uso ·{" "}
                            {active.filter((x) => x.state === "queued").length}{" "}
                            aguardando
                          </small>
                        </div>
                      </div>
                      <button onClick={() => setModal("reserve")}>
                        <Plus />
                        Reservar
                      </button>
                    </div>
                  </section>
                  <section>
                    <Header title="Pontos de atenção">
                      <TriangleAlert className="amber ml-auto" />
                    </Header>
                    {alerts
                      .filter(([n]) => n > 0)
                      .map(([n, t, i, f]) => (
                        <button
                          className="item"
                          key={t}
                          onClick={() => go(i, "", f)}
                        >
                          <span className="number">{n}</span>
                          {t}
                          <ChevronRight className="ml-auto" />
                        </button>
                      ))}
                    {!alerts.some((a) => a[0]) && (
                      <Empty>Sem alertas observados.</Empty>
                    )}
                  </section>
                  <section>
                    <Header title="Artefatos recentes" action={() => go(7)} />
                    {assets.slice(0, 5).map((a) => (
                      <button
                        className="item asset"
                        onClick={() => asset(a)}
                        key={a.path}
                      >
                        <File />
                        <div>
                          <b>{basename(a.path)}</b>
                          <small>
                            {basename(a.project)} · {a.kind}
                          </small>
                        </div>
                        <small className="ml-auto">{time(a.changed)}</small>
                      </button>
                    ))}
                  </section>
                </div>
              </div>
            </>
          )}
          {page === 1 && (
            <>
              <section>
                <Header title="Processos observados" />
                {rows(items)}
              </section>
              <section>
                <Header title="Sessões com relato" />
                {listOps(
                  ops.filter((o) => o.last && match(o.owner + " " + o.id)),
                )}
              </section>
            </>
          )}
          {page === 2 && (
            <section>
              <Table
                head={[
                  "Projeto",
                  "Tecnologias",
                  "Branch",
                  "Pendências",
                  "Arquivos",
                  "Tamanho",
                  "Atividade",
                ]}
                rows={filteredP.map((p) => [
                  headline(p),
                  [...p.frameworks, ...p.languages].join(" · ") || "—",
                  p.git.branch || "—",
                  dirty(p) || "—",
                  numeric(p.files),
                  bytes(p.bytes),
                  time(p.changed),
                ])}
                open={(i) => project(filteredP[i])}
              />
            </section>
          )}
          {page === 3 &&
            (board ? (
              <div className="board">
                {[...new Set(filteredOps.map((o) => o.state))].map((s) => (
                  <section key={s}>
                    <Header title={states[s]} />
                    {filteredOps
                      .filter((o) => o.state === s)
                      .map((o) => (
                        <button
                          key={o.id}
                          className="item"
                          onClick={() => op(o)}
                        >
                          {o.id}
                        </button>
                      ))}
                  </section>
                ))}
              </div>
            ) : (
              <section>{listOps(filteredOps)}</section>
            ))}
          {page === 4 && (
            <section>
              <Table
                head={[
                  "Repositório",
                  "Worktree",
                  "Branch",
                  "SHA",
                  "↑ / ↓",
                  "Alterações",
                  "Conflitos",
                ]}
                rows={filteredP.map((p) => [
                  basename(p.git.repo),
                  headline(p),
                  <span className="cell">
                    <GitBranch />
                    {p.git.branch}
                  </span>,
                  p.git.sha.slice(0, 8),
                  p.git.upstream
                    ? p.git.ahead + " / " + p.git.behind
                    : "Sem upstream",
                  dirty(p),
                  p.git.conflicts,
                ])}
                open={(i) => project(filteredP[i])}
              />
            </section>
          )}
          {page === 5 && (
            <>
              <Meters h={live.history} />
              <section>
                <Header title="Histórico de recursos">
                  <span className="count">
                    {history.length} amostras · GPU compartilhada{" "}
                    {bytes(hl?.shared)}
                  </span>
                </Header>
                <div className="charts">
                  {(["cpu", "gpu", "ram", "vram"] as const).map((k) => (
                    <div key={k}>
                      <label>{k.toUpperCase()}</label>
                      <Spark values={history.map((m) => m[k])} />
                    </div>
                  ))}
                </div>
              </section>
              <section>{rows(items)}</section>
            </>
          )}
          {page === 6 && (
            <>
              {external.length > 0 && (
                <p className="notice">
                  Possível interferência ·{" "}
                  {external.map((p) => p.name + " #" + p.pid).join(", ")} ·
                  Política{" "}
                  {config?.external === "block" ? "aguardar" : "avisar"}
                </p>
              )}
              <section>
                <Table
                  head={[
                    "ID",
                    "Recurso",
                    "Cliente",
                    "Estado",
                    "Prioridade",
                    "Início",
                    "Fim / expiração",
                    "Motivo / saída",
                    "Ação",
                  ]}
                  rows={live.queue
                    .filter((q) => match(q.owner + q.resource + q.id))
                    .map((q) => [
                      q.id,
                      q.resource,
                      q.owner,
                      <Badge state={q.state} />,
                      q.priority,
                      time(q.started),
                      time(q.ended || q.expires),
                      q.reason || q.code || (q.code === 0 ? "Saída 0" : "—"),
                      q.owner === "panel" && !q.ended ? (
                        <button
                          onClick={() =>
                            api("cancel", { id: String(q.id) })
                              .then(tick)
                              .catch(error)
                          }
                        >
                          Liberar
                        </button>
                      ) : (
                        "—"
                      ),
                    ])}
                />
              </section>
            </>
          )}
          {page === 7 && (
            <section>
              <Table
                head={["Artefato", "Projeto", "Tipo", "Modificação", "Pasta"]}
                rows={assets.map((a) => [
                  <b>{basename(a.path)}</b>,
                  basename(a.project),
                  a.kind,
                  time(a.changed),
                  a.path.slice(0, a.path.lastIndexOf("\\")),
                ])}
                open={(i) => asset(assets[i])}
              />
            </section>
          )}
          {page === 8 && (
            <section>
              <Header title="Diagnóstico passivo · conexão não verificada">
                <span className="count">
                  {mcp.length - new Set(mcp.map((m) => m.name)).size} nomes
                  repetidos
                </span>
              </Header>
              <Table
                head={[
                  "Servidor",
                  "Cliente",
                  "Transporte",
                  "Executável",
                  "Diagnóstico",
                  "Escopo",
                ]}
                rows={mcpRows.map((m) => [
                  m.name,
                  m.client,
                  m.transport,
                  m.command || "—",
                  m.status,
                  m.scope,
                ])}
              />
            </section>
          )}
          {page === 9 && configView}
        </article>
      </main>
      {(drawer || modal) && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          {drawer ? (
            <div className="drawer">{drawer}</div>
          ) : modal === "palette" ? (
            <section className="dialog">
              <div className="palette">
                <Search />
                <input
                  placeholder="Buscar ação, operação ou projeto"
                  autoFocus
                  value={palette}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commands[0]?.fn();
                  }}
                  onChange={(e) => setPal(e.target.value)}
                />
                <kbd>ESC</kbd>
              </div>
              {commands.map((c, i) => (
                <button className="item" key={i} onClick={c.fn}>
                  {c.label}
                  <ArrowUpRight className="ml-auto" />
                </button>
              ))}
            </section>
          ) : (
            <section className="dialog">
              <Header
                title={
                  modal === "reserve"
                    ? "Reservar recurso"
                    : selected
                      ? "Registrar checkpoint"
                      : "Nova operação"
                }
              >
                <button className="plain ml-auto" onClick={close}>
                  <X />
                </button>
              </Header>
              <form onSubmit={submit}>
                {modal === "op" ? (
                  <>
                    <label>
                      ID da operação
                      <input
                        name="id"
                        required
                        pattern="[A-Za-z0-9_.\\-]+"
                        defaultValue={selected?.id}
                        readOnly={!!selected}
                        autoFocus
                      />
                    </label>
                    <label>
                      Projeto
                      <select name="project" defaultValue={selected?.project}>
                        {projects.map((p) => (
                          <option value={p.path} key={p.path}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="pair">
                      <label>
                        Agente
                        <input
                          name="agent"
                          defaultValue={selected?.owner || "local"}
                          required
                        />
                      </label>
                      <label>
                        Estado
                        <select
                          name="state"
                          defaultValue={
                            selected?.state === "unknown"
                              ? "running"
                              : selected?.state
                          }
                        >
                          {Object.entries(states)
                            .slice(0, 15)
                            .map(([v, k]) => (
                              <option value={v} key={v}>
                                {k}
                              </option>
                            ))}
                        </select>
                      </label>
                    </div>
                    {(
                      [
                        ["milestone", "Último marco"],
                        ["next", "Próxima ação"],
                        ["pending", "Pendências"],
                        ["tests", "Testes"],
                        ["blockers", "Bloqueios"],
                        ["docs", "Documentos"],
                      ] as const
                    ).map(([key, text]) => (
                      <label key={key}>
                        {text}
                        <input
                          name={key}
                          defaultValue={selected?.last?.[key] || ""}
                        />
                      </label>
                    ))}
                  </>
                ) : (
                  <>
                    <label>
                      Recurso
                      <select name="resource">
                        {resources.map((r) => (
                          <option key={r}>{r}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Expiração em segundos
                      <input
                        type="number"
                        min="2"
                        max="86400"
                        defaultValue="300"
                        name="ttl"
                      />
                    </label>
                    <p>
                      Exclusividade entre clientes cooperativos. Outros
                      processos podem interferir.
                    </p>
                  </>
                )}
                <button className="primary">Confirmar</button>
              </form>
            </section>
          )}
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
