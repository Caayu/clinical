import { GitBranch, ChevronRight, FolderGit2, ScanSearch } from "lucide-react";
import { api, basename, bytes, dirty, numeric, time, Project } from "./data";
import {
  CopyButton,
  Facts,
  Head,
  Table,
  Tabs,
  Tools,
  Empty,
} from "./components";
import { useDesk } from "./useDesk";

const family = (p: Project) => p.git.repo || p.path;
const status = (p: Project) =>
  p.availability === "archived"
    ? "Arquivado"
    : p.availability === "missing"
      ? "Indisponível"
      : p.git.warning || (p.git.branch ? dirty(p) + " alterações" : "Sem Git");
export function Explorer() {
  const { view, match, change, open, projects, ops, refresh, fail, notify } =
    useDesk();
  const expanded = view.expanded || [],
    toggle = (v: string[]) => change({ expanded: v });
  const tree = view.page === 4;
  const items = projects.filter(
    (p) =>
      (!tree || p.git.repo) &&
      match(
        p.path,
        ...p.languages,
        ...p.frameworks,
        p.git.branch,
        p.git.repo,
      ) &&
      (view.filter === "Arquivados"
        ? p.availability === "archived"
        : p.availability !== "archived" &&
          (!view.filter ||
            (view.filter === "Pendentes"
              ? dirty(p)
              : view.filter === "Ausentes"
                ? p.availability === "missing"
                : view.filter === "Conflitos"
                  ? p.git.conflicts
                  : view.filter === "Atrás"
                    ? p.git.behind
                    : view.filter === "Vinculadas"
                      ? p.git.repo && p.path !== p.git.repo
                      : !p.git.upstream))),
  );

  const families = new Map<string, Project[]>();
  items.forEach((p) => {
    const k = family(p);
    if (!families.has(k)) families.set(k, []);
    families.get(k)!.push(p);
  });
  async function check() {
    try {
      const x = await api<{ checked: number; missing: number }>("reconcile");
      notify(x.checked + " verificados · " + x.missing + " indisponíveis");
      refresh();
    } catch (e) {
      fail(e);
    }
  }
  return (
    <>
      <Tools
        filters={[
          "Pendentes",
          "Ausentes",
          "Arquivados",
          "Conflitos",
          "Atrás",
          "Vinculadas",
          "Sem upstream",
        ]}
      >
        <button onClick={check}>
          <ScanSearch />
          Reconciliar
        </button>
        <Tabs
          items={{ table: "Tabela", tree: "Relações" }}
          value={view.mode || "table"}
          onChange={(mode) => change({ mode })}
        />
      </Tools>
      <section>
        <Head
          name={tree ? "Referências locais" : "Inventário"}
          meta={items.length + " diretórios · " + families.size + " grupos"}
        />
        {view.mode === "tree" ? (
          <div className="families">
            {Array.from(families).map(([k, ps]) => (
              <div key={k}>
                <button
                  className="item"
                  aria-expanded={expanded.includes(k)}
                  onClick={() =>
                    toggle(
                      expanded.includes(k)
                        ? expanded.filter((x) => x !== k)
                        : expanded.concat(k),
                    )
                  }
                >
                  <ChevronRight />
                  <FolderGit2 />
                  <b>{basename(k)}</b>
                  <small>{ps.length} diretórios</small>
                  <small className="end">
                    {ps.reduce((n, p) => n + dirty(p), 0)} alterações
                  </small>
                </button>
                {expanded.includes(k) && (
                  <div className="tree">
                    {ps.map((p) => (
                      <div className="branch" key={p.path}>
                        <button
                          onClick={() => open({ type: "project", value: p })}
                        >
                          <GitBranch />
                          {p.git.branch || "Sem branch"}
                          <small>{p.name}</small>
                        </button>
                        {ops
                          .filter((o) => o.project === p.path)
                          .map((o) => (
                            <button
                              key={o.id}
                              onClick={() => open({ type: "op", value: o })}
                            >
                              {o.id}
                            </button>
                          ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {!items.length && <Empty>Nenhum grupo encontrado.</Empty>}
          </div>
        ) : (
          <Table
            head={
              tree
                ? [
                    "Repositório",
                    "Worktree",
                    "Branch",
                    "SHA",
                    "↑ / ↓",
                    "Estado",
                    "Conflitos",
                  ]
                : [
                    "Projeto",
                    "Stack",
                    "Branch",
                    "Estado",
                    "Arquivos",
                    "Tamanho",
                    "Atividade",
                  ]
            }
            keys={items.map((p) => p.path)}
            rows={items.map((p) =>
              tree
                ? [
                    basename(family(p)),
                    p.name,
                    p.git.branch,
                    p.git.sha.slice(0, 8),
                    p.git.upstream
                      ? p.git.ahead + " / " + p.git.behind
                      : "Sem upstream",
                    status(p),
                    p.git.conflicts,
                  ]
                : [
                    p.name,
                    [...p.frameworks, ...p.languages].join(" · ") || "—",
                    p.git.branch || "—",
                    status(p),
                    numeric(p.files),
                    bytes(p.bytes),
                    time(p.changed),
                  ],
            )}
            open={(i) => open({ type: "project", value: items[i] })}
          />
        )}
      </section>
    </>
  );
}
export function ProjectDetail({ p }: { p: Project }) {
  const { projects, ops, open, go, refresh, close, notify, fail } = useDesk(),
    g = p.git,
    root =
      projects.find((x) => x.path.toLowerCase() === g.repo.toLowerCase()) || p;
  async function reconcile(action: string) {
    try {
      await api("reconcile", { path: p.path, action });
      await refresh();
      close();
      notify("Índice verificado. Histórico preservado.");
    } catch (e) {
      fail(e);
    }
  }
  return (
    <>
      <p>{p.path}</p>
      <div className="actions">
        <CopyButton value={p.path} label="Caminho" />
        <button onClick={() => go(7, { project: p.path })}>Artefatos</button>
        {p.availability === "missing" ? (
          <button onClick={() => reconcile("archive")}>
            Arquivar referência
          </button>
        ) : p.availability === "archived" ? (
          <button onClick={() => reconcile("restore")}>Restaurar</button>
        ) : (
          <button onClick={() => reconcile("check")}>Verificar pasta</button>
        )}
      </div>
      <Facts
        rows={{
          Estado: status(p),
          Tecnologias: [...p.frameworks, ...p.languages].join(" · "),
          Arquivos: numeric(p.files) + (p.partial ? " (parcial)" : ""),
          Tamanho: bytes(p.bytes),
          Atividade: time(p.changed),
          Indexado: time(p.scanned),
          Branch: g.branch,
          Revisão: g.sha,
          Upstream: g.upstream,
          "À frente / atrás": g.upstream
            ? g.ahead + " / " + g.behind
            : "Sem vínculo",
          Staging: g.staged,
          Modificados: g.modified,
          Novos: g.untracked,
          Conflitos: g.conflicts,
          Stashes: g.stash,
          Diagnóstico: g.warning || "Leitura local",
        }}
      />
      <h3>Operações</h3>
      {ops
        .filter((o) => o.project === p.path)
        .map((o) => (
          <button key={o.id} onClick={() => open({ type: "op", value: o })}>
            {o.id}
          </button>
        ))}
      {(
        [
          ["Arquivos pendentes", g.files],
          ["Worktrees conhecidas", root.git.trees],
          ["Referências locais e remotas", root.git.refs],
          ["Commits recentes", g.commits],
        ] as const
      ).map(([k, list]) => (
        <details key={k}>
          <summary>
            {k} · {list.length}
          </summary>
          <pre>{list.join("\n") || "—"}</pre>
        </details>
      ))}
    </>
  );
}
