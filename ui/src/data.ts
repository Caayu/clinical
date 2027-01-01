import { demoApi, epoch } from "./demo";
export const DEMO =
  location.hash.startsWith("#demo") ||
  document.documentElement.hasAttribute("data-demo");
export const now = () => (DEMO ? epoch : Math.floor(Date.now() / 1000));
export type Session = {
  agent: string;
  session: string;
  provider: string;
  client: string;
  state: string;
  declared: string;
  source: "declared" | "inferred";
  started: number;
  heartbeat: number;
  activity: number;
  pid?: number;
  stamp?: string;
  project?: string;
  branch?: string;
  operation?: string;
  model?: string;
  effort?: string;
  task?: string;
  milestone?: string;
  next?: string;
  output?: string;
  resource?: string;
  usage?: Record<string, string>;
  usageAt?: number;
  declaredAt?: Record<string,number>;
  branchAt?: number;
  events?: { at: number; action: string; state: string; milestone?: string }[];
};
export type Conflict = {
  kind: string;
  severity: string;
  certainty: string;
  at: number;
  state: string;
  entities: string;
  evidence: string;
  action: string;
};
export type Proc = {
  stamp?: string;
  gpu?: number | null;
  vram?: number | null;
  shared?: number | null;
  engine?: string;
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
  uptime?: number;
  disk?: number | null;
  self?: number | null;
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
  review?: string;
  sessions?: Session[];
  conflicts?: Conflict[];
  pool?: { benchmark: string; interference: Pick<Proc, "name" | "pid">[] };
  history: Metric[];
  processes: Proc[];
  queue: Lease[];
  quiet: boolean;
  index: string;
};
export type Project = {
  availability?: string;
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
  pid?: string;
  objective?: string;
  decisions?: string;
  evidence?: string;
  approval?: string;
  dependencies?: string;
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
  marks?: number[];
  started?: number;
  branch?: string;
  sha?: string;
  files?: string[];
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
  bytes?: number | null;
  op?: string;
  sha?: string;
  approval?: string;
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
  timeout?: string;
  usage?: string;
  processGpu?: string;
  roots: string[];
  interval: string;
  samples: string;
  quiet: string;
  external: string;
  exclude: string;
};
export const states: Record<string, string> = {
  running: "Running",
  starting: "Starting",
  testing: "Testing",
  executing_tool: "Using a tool",
  idle: "Idle",
  waiting_user: "Waiting for user",
  waiting_resource: "Waiting for resource",
  waiting_permission: "Waiting for permission",
  blocked: "Blocked",
  interrupted: "Interrupted",
  rate_limited: "Rate limited",
  review: "Needs review",
  completed: "Completed",
  failed: "Failed",
  unknown: "Unreported",
  active: "Active",
  waiting: "Waiting",
  reviewing: "Reviewing",
  disconnected: "Disconnected",
  queued: "Queued",
  released: "Released",
  cancelled: "Canceled",
  expired: "Expired",
  finished: "Finished",
  abandoned: "Abandoned",
};
export const basename = (p: string) => p.split(/[\\/]/).pop() || p;
export const dirty = (p: Project) =>
  p.git.modified + p.git.staged + p.git.untracked + p.git.conflicts;
export const numeric = (n: number) => n.toLocaleString("en-US");
export const time = (n: number) =>
  n
    ? new Date(n * 1000).toLocaleString("en-US", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
export const bytes = (n: number | null | undefined) =>
  n == null
    ? "—"
    : n >= 2 ** 30
      ? (n / 2 ** 30).toFixed(1) + " GiB"
      : n >= 2 ** 20
        ? (n / 2 ** 20).toFixed(1) + " MiB"
        : n >= 1024
          ? (n / 1024).toFixed(1) + " KiB"
          : n + " B";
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
export async function api<T>(
  route: string,
  payload: object = {},
  signal?: AbortSignal,
): Promise<T> {
  if (DEMO) {
    if (location.hash === "#demo-error") throw Error("Connection unavailable");
    return structuredClone(
      demoApi(
        route,
        payload as Record<string, string>,
        location.hash === "#demo-empty",
      ),
    ) as T;
  }
  const r = await fetch("/api/" + route, {
    signal,
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Clinical": "1" },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw Error("HTTP " + r.status);
  const data = await r.json();
  if (data.error) throw Error(data.error);
  return data;
}
