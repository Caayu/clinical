export type Proc = {
  name: string;
  agent: string;
  pid: number;
  parent: number;
  start: number;
  cpu: number | null;
  ram: number;
  reads: number;
  writes: number;
};
export type Metric = {
  at: number;
  cpu: number | null;
  ram: number;
  total: number;
  gpu: number | null;
  vram: number | null;
  shared: number | null;
  count: number;
};
export type Lease = {
  id: number;
  resource: string;
  owner: string;
  mode: string;
  priority: number;
  created: number;
  started: number;
  state: string;
  expires: number;
  reason: string;
  pid: number;
  ended: number;
  code: number | null;
};
export type Live = {
  history: Metric[];
  processes: Proc[];
  queue: Lease[];
  quiet: boolean;
  index: string;
};
export type Project = {
  name: string;
  path: string;
  changed: number;
  scanned: number;
  languages: string[];
  frameworks: string[];
  files: number;
  bytes: number;
  partial: boolean;
  git: {
    repo: string;
    branch: string;
    sha: string;
    upstream: string;
    ahead: number;
    behind: number;
    stash: number;
    staged: number;
    modified: number;
    untracked: number;
    conflicts: number;
    files: string[];
    trees: string[];
    commits: string[];
    refs: string[];
    warning: string;
  };
};
export type Detail = {
  milestone: string;
  next: string;
  tests: string;
  pending: string;
  blockers: string;
  docs: string;
  delivery: string;
  model: string;
  effort: string;
  session: string;
  usage: unknown;
};
export type Event = {
  agent: string;
  at: number;
  details: Detail;
  sha: string;
  state: string;
};
export type Operation = {
  id: string;
  project: string;
  owner: string;
  state: string;
  priority: number;
  updated: number;
  origin: string;
  last: Detail | null;
  events?: Event[];
};
export type Asset = {
  path: string;
  project: string;
  kind: string;
  changed: number;
};
export type Mcp = {
  name: string;
  client: string;
  scope: string;
  command: string;
  transport: string;
  status: string;
};
export type Config = {
  profiles: string[];
  roots: string[];
  interval: string;
  samples: string;
  quiet: string;
  external: string;
  exclude: string;
};
export const states: Record<string, string> = {
  running: "Em andamento",
  starting: "Iniciando",
  testing: "Em teste",
  executing_tool: "Executando ferramenta",
  idle: "Ociosa",
  waiting_user: "Aguardando usuário",
  waiting_resource: "Aguardando recurso",
  waiting_permission: "Aguardando permissão",
  blocked: "Bloqueada",
  interrupted: "Interrompida",
  rate_limited: "Limite de uso",
  review: "Para avaliação",
  completed: "Concluída",
  failed: "Falha",
  unknown: "Sem relato",
  active: "Em uso",
  queued: "Na fila",
  released: "Liberada",
  cancelled: "Cancelada",
  expired: "Expirada",
  finished: "Finalizada",
  abandoned: "Abandonada",
};
export const basename = (p: string) => p.split(/[\\/]/).pop() || p;
export const dirty = (p: Project) =>
  p.git.modified + p.git.staged + p.git.untracked + p.git.conflicts;
export const numeric = (n: number) => n.toLocaleString("pt-BR");
export const time = (n: number) =>
  n
    ? new Date(n * 1000).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
export const bytes = (n: number | null) =>
  n == null
    ? "—"
    : n >= 2 ** 30
      ? (n / 2 ** 30).toFixed(1) + " GiB"
      : Math.round(n / 2 ** 20) + " MiB";
export const cpu = (n: number | null) =>
  n == null ? "—" : (n / 10).toFixed(1) + "%";
export const tone = (s: string) =>
  ["completed", "finished", "released"].includes(s)
    ? "green"
    : ["interrupted", "failed", "abandoned"].includes(s)
      ? "red"
      : ["running", "testing", "active", "starting"].includes(s)
        ? "cyan"
        : ["unknown", "idle", "cancelled"].includes(s)
          ? ""
          : "amber";
export async function api<T>(route: string, payload: object = {}): Promise<T> {
  const r = await fetch("/api/" + route, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Conductor": "1" },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw Error("HTTP " + r.status);
  const data = await r.json();
  if (data.error) throw Error(data.error);
  return data;
}
