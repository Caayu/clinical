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
    ? "Archived"
    : p.availability === "missing"
      ? "Unavailable"
      : p.git.warning || (p.git.branch ? dirty(p) + " changes" : "No Git");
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
      (view.filter === "Archived"
        ? p.availability === "archived"
        : p.availability !== "archived" &&
          (!view.filter ||
            (view.filter === "Uncommitted"
              ? dirty(p)
              : view.filter === "Missing"
                ? p.availability === "missing"
                : view.filter === "Conflicts"
                  ? p.git.conflicts
                  : view.filter === "Behind"
                    ? p.git.behind
                    : view.filter === "Linked"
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
      notify(x.checked + " checked · " + x.missing + " unavailable");
      refresh();
    } catch (e) {
      fail(e);
    }
  }
  return (
    <>
      <Tools
        filters={[
          "Uncommitted",
          "Missing",
          "Archived",
          "Conflicts",
          "Behind",
          "Linked",
          "No upstream",
        ]}
      >
        <button onClick={check}>
          <ScanSearch />
          Reconcile
        </button>
        <Tabs
          items={{ table: "Table", tree: "Relationships" }}
          value={view.mode || "table"}
          onChange={(mode) => change({ mode })}
        />
      </Tools>
      <section>
        <Head
          name={tree ? "Local references" : "Inventory"}
          meta={items.length + " directories · " + families.size + " groups"}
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
                  <small>{ps.length} directories</small>
                  <small className="end">
                    {ps.reduce((n, p) => n + dirty(p), 0)} changes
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
                          {p.git.branch || "No branch"}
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
            {!items.length && <Empty>No matching groups.</Empty>}
          </div>
        ) : (
          <Table
            head={
              tree
                ? [
                    "Repository",
                    "Worktree",
                    "Branch",
                    "SHA",
                    "↑ / ↓",
                    "State",
                    "Conflicts",
                  ]
                : [
                    "Project",
                    "Stack",
                    "Branch",
                    "State",
                    "Files",
                    "Size",
                    "Activity",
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
                      : "No upstream",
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
      notify("Index checked. History preserved.");
    } catch (e) {
      fail(e);
    }
  }
  return (
    <>
      <p>{p.path}</p>
      <div className="actions">
        <CopyButton value={p.path} label="Path" />
        <button onClick={() => go(7, { project: p.path })}>Artifacts</button>
        {p.availability === "missing" ? (
          <button onClick={() => reconcile("archive")}>
            Archive reference
          </button>
        ) : p.availability === "archived" ? (
          <button onClick={() => reconcile("restore")}>Restore</button>
        ) : (
          <button onClick={() => reconcile("check")}>Check folder</button>
        )}
      </div>
      <Facts
        rows={{
          State: status(p),
          Stack: [...p.frameworks, ...p.languages].join(" · "),
          Files: numeric(p.files) + (p.partial ? " (parcial)" : ""),
          Size: bytes(p.bytes),
          Activity: time(p.changed),
          Indexed: time(p.scanned),
          Branch: g.branch,
          Revision: g.sha,
          Upstream: g.upstream,
          "Ahead / behind": g.upstream
            ? g.ahead + " / " + g.behind
            : "Unlinked",
          Staging: g.staged,
          Modified: g.modified,
          New: g.untracked,
          Conflicts: g.conflicts,
          Stashes: g.stash,
          Diagnostics: g.warning || "Local snapshot",
        }}
      />
      <h3>Operations</h3>
      {ops
        .filter((o) => o.project === p.path)
        .map((o) => (
          <button key={o.id} onClick={() => open({ type: "op", value: o })}>
            {o.id}
          </button>
        ))}
      {(
        [
          ["Uncommitted files", g.files],
          ["Known worktrees", root.git.trees],
          ["Local and remote refs", root.git.refs],
          ["Recent commits", g.commits],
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
