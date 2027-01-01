// Synthetic presentation world. No network, filesystem, clock or persistent storage.
import type {
  Asset,
  Session,
  Conflict,
  Config,
  Live,
  Operation,
  Project,
  Proc,
  Lease,
  Metric,
} from "./data";
export const epoch = 1800028800;
const GiB = 2 ** 30;
const base = "D:\\Studio\\";
const names = [
  "meridian",
  "meridian-light",
  "meridian-audio",
  "meridian-qa",
  "flux-engine",
  "flux-shaders",
  "atlas-ui",
  "relay-tools",
  "inkpress",
];
const branches = [
  "main",
  "feat/daylight",
  "audio/impulse",
  "test/capture",
  "main",
  "render/fog",
  "feat/hud",
  "tools/metrics",
  "main",
];
const tasks = [
  [
    "MRD-217",
    "Codex",
    "running",
    "Calibrated indirect lighting",
    "Compare shadows in the north passage",
  ],
  [
    "FLX-086",
    "Claude Code",
    "testing",
    "Verified incremental compilation",
    "Measure frame time at 4K",
  ],
  [
    "ATL-042",
    "Gemini CLI",
    "review",
    "Exported the navigation panel",
    "Review HUD contrast",
  ],
  [
    "MRD-212",
    "Claude Code",
    "waiting_resource",
    "Prepared validation scenes",
    "Run capture suite",
  ],
  [
    "MRD-206",
    "Codex",
    "blocked",
    "Converted impulse bank",
    "Confirm audio format",
  ],
  [
    "RLY-101",
    "Codex",
    "failed",
    "Generated partial report",
    "Review the memory limit",
  ],
  [
    "INK-033",
    "Claude Code",
    "completed",
    "Published print layouts",
    "Archive catalog",
  ],
  [
    "FLX-074",
    "Gemini CLI",
    "completed",
    "Delivered normal map",
    "Review material",
  ],
];
const positions = [1, 5, 6, 3, 2, 7, 8, 4];
const path = (i: number) => base + names[i];
const sha = (i: number) => (0x12ac7b83 + 7912907 * i).toString(16).repeat(5);
const projects: Project[] = names.map((name, i) => ({
  name,
  path: path(i),
  changed: epoch - 45 - i * 133,
  scanned: epoch - 14,
  files: 1620 + 812 * i,
  bytes: Math.floor((1.7 + i / 3) * GiB),
  languages:
    i === 6 ? ["TypeScript"] : i === 7 ? ["Blood"] : ["GDScript", "C++"],
  frameworks: [i === 6 ? "React" : i === 7 ? "CLI" : "Godot"],
  partial: false,
  availability: "present",
  git: {
    warning: "",
    branch: branches[i],
    repo: path(i < 4 ? 0 : i < 6 ? 4 : i),
    sha: sha(i),
    upstream: "origin/" + branches[i],
    ahead: i % 3,
    behind: i === 3 ? 2 : 0,
    stash: 0,
    staged: i % 2,
    modified: i % 4,
    untracked: i % 2,
    conflicts: 0,
    files: i % 4 ? ["scenes/world.tscn", "src/light.gd"] : [],
    trees: names
      .map((_, j) => path(j))
      .filter((_, j) => (i < 4 ? j < 4 : i < 6 ? j === 4 || j === 5 : i === j)),
    refs: ["main " + sha(i).slice(0, 8), "origin/main " + sha(i).slice(0, 8)],
    commits: [sha(i).slice(0, 8) + " " + (epoch - 594)],
  },
}));
const ops: Operation[] = tasks.map(([id, owner, state, milestone, next], i) => {
  const p = positions[i],
    start = epoch - [3210, 2130, 3020, 1980, 2600, 3570, 3300, 3550][i],
    updated = epoch - [12, 19, 360, 120, 810, 600, 1440, 2640][i];
  const last = {
    milestone,
    next,
    objective: next,
    pending: state === "completed" ? "" : next,
    tests: i === 5 ? "Volume test failed" : "Local integration test",
    blockers: i === 4 ? "Missing sample format" : "",
    dependencies: i === 3 ? "FLX-086" : "",
    docs: "docs/plan.md",
    delivery: i === 2 ? "interface.png" : "",
    model: ["Orion", "Helix", "Lyra"][i % 3],
    effort: "high",
    session: "session-" + (80 + i),
    usage: null,
    pid: String(6150 + i),
    decisions: "Keep processing local",
    approval: i === 2 ? "pending" : "",
  };
  return {
    id,
    project: path(p),
    owner,
    state,
    priority: 8 - i,
    started: start,
    updated,
    origin: "report",
    last,
    branch: branches[p],
    sha: sha(p),
    files: projects[p].git.files,
    events: [
      { at: updated, state, details: last, sha: sha(p), agent: owner },
      {
        at: start,
        state: "starting",
        agent: owner,
        sha: sha(p),
        details: { ...last, milestone: "Confirmed scope" },
      },
    ],
  };
});
const procs: Proc[] = [
  "Codex",
  "Claude Code",
  "Gemini CLI",
  "Claude Code",
  "Codex",
  "Godot",
  "Blender",
  "clang",
  "clinical",
  "node",
  "Terminal",
].map((n, i) => ({
  name: n.toLowerCase().split(" ")[0] + ".exe",
  agent: i < 5 || i === 10 ? n : "",
  stamp: String(13400000 + i),
  gpu: [18, 11, 3, 0, null, 314, 217, 0, 0, 2, 0][i],
  engine: i === 4 ? "-" : i === 6 ? "Compute" : "3D",
  vram:
    i === 4
      ? null
      : [140, 210, 90, 65, 0, 1940, 2340, 4, 0, 10, 15][i] * 2 ** 20,
  shared: i === 4 ? null : 26 * 2 ** 20,
  pid: 6150 + i,
  parent: i === 5 ? 6150 : i === 6 ? 6151 : i === 9 ? 6152 : 2030,
  start: epoch - 4310 + i * 37,
  cpu: [72, 41, 22, 3, 1, 123, 58, 28, 2, 17, 2][i],
  ram: [730, 424, 389, 129, 303, 2180, 1300, 645, 16, 232, 24][i] * 2 ** 20,
  reads: 128782110,
  writes: 36592182,
}));
const queue: Lease[] = ["benchmark", "benchmark", "gpu", "cpu", "gpu"].map(
  (resource, i) => ({
    id: 42 - i,
    resource,
    owner: ops[i === 1 ? 3 : i].owner + " / " + ops[i === 1 ? 3 : i].id,
    mode: "exclusive",
    priority: 8 - i,
    created: epoch - 600,
    started: i === 1 || i === 2 ? 0 : epoch - 515,
    expires: i >= 3 ? epoch - 420 : epoch + 310,
    state: ["active", "queued", "queued", "finished", "expired"][i],
    reason: i === 1 || i === 2 ? "Incompatible lease" : "",
    pid: i ? 0 : 6150,
    ended: i >= 3 ? epoch - 420 : 0,
    code: i === 3 ? 0 : null,
  }),
);
const history: Metric[] = Array.from({ length: 120 }, (_, i) => {
  const f = (n: number) =>
    Math.abs(
      Math.sin(i * 0.127 + n) * 0.57 +
        Math.cos(i * 0.64 + n) * 0.21 +
        Math.sin(i * 4.7 + n) * 0.19,
    );
  return {
    at: epoch - i * 5,
    uptime: 176807 - i * 5,
    cpu: Math.round(252 + 354 * f(0)),
    ram: Math.floor((17.3 + 2 * f(2)) * GiB),
    total: 32 * GiB,
    gpu: Math.round(19 + 72 * f(4)),
    vram: Math.floor((6.1 + f(5)) * GiB),
    shared: 1.2 * GiB,
    count: 143,
    disk: Math.round(f(7) ** 3 * 72 * 2 ** 20),
    self: Math.floor((37 + f(8) * 6) * 2 ** 20),
  };
});
const assets: Asset[] = Array.from({ length: 84 }, (_, i) => {
  const op = ops[[0, 1, 2, 3, 4, 6, 7][i % 7]];
  const kind = [
    "Image",
    "Image",
    "Image",
    "Video",
    "Report",
    "Image",
    "Document",
    "Blender",
  ][i % 8];
  const title = [
    "north-pass",
    "volume-field",
    "interface",
    "capture",
    "measurements",
    "contour",
    "review",
    "island",
  ][i % 8];
  return {
    path:
      op.project +
      "\\out\\" +
      title +
      "-" +
      String(i + 1).padStart(2, "0") +
      "." +
      ["png", "png", "png", "mp4", "pdf", "png", "md", "blend"][i % 8],
    project: op.project,
    kind,
    changed: epoch - 100 - i * 241,
    bytes: 332701 + i * 271317,
    op: op.id,
    sha: op.sha,
    approval: i === 2 ? "Needs review" : "",
  };
});
// Vector covers are generated only for demonstration assets.
export function cover(i: number) {
  const [a, b] = [
    ["#ef6348", "#ffb782"],
    ["#8995ff", "#c5e2fc"],
    ["#61c9b1", "#defade"],
    ["#e39b46", "#ffd995"],
    ["#baa37d", "#ebe4cf"],
    ["#d46d94", "#ffa4c3"],
  ][i % 6];
  let lines = "";
  for (let j = 0; j < 43; j++) {
    let d = "";
    for (let k = 0; k <= 75; k++) {
      const x = k * 5 - 30,
        y =
          116 +
          j * 2.5 -
          67 *
            Math.exp(-((k - 32 + Math.sin(j * 0.08) * 6) ** 2) / 260) *
            Math.abs(Math.cos(k * 0.08 + i * 0.5 + j * 0.018)) +
          9 * Math.cos(k * 0.16 + j * 0.07 + i);
      d += (k ? "L" : "M") + x + " " + y.toFixed(1);
    }
    lines +=
      '<path d="' +
      d +
      'V250H-30Z" fill="#111112" stroke="' +
      a +
      '" stroke-width=".85"/>';
  }
  const content =
    i % 3 === 1
      ? Array.from(
          { length: 44 },
          (_, j) =>
            '<ellipse cx="160" cy="92" rx="103" ry="' +
            (29 + j * 0.65) +
            '" fill="none" stroke="' +
            (j % 2 ? b : a) +
            '" stroke-width="1" transform="rotate(' +
            j * 4 +
            ' 160 92)"/>',
        ).join("")
      : '<circle cx="196" cy="73" r="49" fill="' + b + '"/>' + lines;
  return (
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#171719"/>' +
        content +
        "</svg>",
    )
  );
}
const sessions: Session[] = ops.slice(0, 6).map((o, i) => {
  const state = [
    "running",
    "running",
    "reviewing",
    "waiting",
    "blocked",
    "disconnected",
  ][i];
  const started = o.started || epoch - 3600,
    heartbeat = i === 5 ? epoch - 360 : epoch - i * 5;
  return {
    agent: "studio-" + (i + 1),
    session: "session-" + (80 + i),
    provider: o.owner,
    client: "CLI",
    state,
    declared: i === 5 ? "running" : state,
    source: i === 5 ? "inferred" : "declared",
    started,
    heartbeat,
    activity: o.updated,
    pid: i < 5 ? procs[i].pid : undefined,
    stamp: i < 5 ? procs[i].stamp : undefined,
    operation: o.id,
    project: o.project,
    branch: o.branch,
    model: o.last?.model,
    effort: ["high", "medium", "high", "low", "medium", "high"][i],
    milestone: o.last?.milestone,
    next: o.last?.next,
    task: o.last?.objective,
    resource: i < 2 ? "gpu" : undefined,
    usage:
      i === 0
        ? {
            source: "Synthetic provider",
            input: "4250",
            tokensOut: "710",
            cached: "2400",
            reasoning: "118",
          }
        : undefined,
    usageAt: heartbeat,
    events: [
      {
        at: o.updated,
        action: "update_activity",
        state,
        milestone: o.last?.milestone,
      },
      ...(i === 0
        ? [
            {
              at: epoch - 480,
              action: "start_session",
              state: "active",
              milestone: "Restored checkpoint",
            },
            {
              at: epoch - 620,
              action: "heartbeat_timeout",
              state: "disconnected",
            },
          ]
        : []),
      { at: started, action: "start_session", state: "starting" },
    ],
  };
});
const conflicts: Conflict[] = [
  {
    kind: "Resource overlap",
    severity: "warning",
    certainty: "potential",
    entities: "session-80, session-81",
    evidence: "GPU requested by two sessions",
    action: "Use cooperative reservations",
    at: epoch - 3,
    state: "current",
  },
  {
    kind: "Benchmark queue",
    severity: "warning",
    certainty: "confirmed",
    entities: queue[1].owner,
    evidence: "Request #41 · Incompatible lease",
    action: "Wait for admission",
    at: epoch - 3,
    state: "current",
  },
  {
    kind: "Owner offline",
    severity: "warning",
    certainty: "potential",
    entities: "session-85",
    evidence: "Heartbeat timeout",
    action: "Review the latest checkpoint",
    at: epoch - 3,
    state: "current",
  },
];
const settings: Config = {
  usage: "1",
  timeout: "120",
  processGpu: "1",
  profiles: ["Studio"],
  roots: [base],
  interval: "5",
  samples: "720",
  quiet: "0",
  external: "warn",
  exclude: "build,cache",
};
export function demoApi(
  route: string,
  body: Record<string, string> = {},
  empty = false,
): unknown {
  const id = body.id,
    selected = ops.find((x) => x.id === id);
  switch (route) {
    case "activity":
      return {
        sessions: empty ? [] : sessions,
        conflicts: empty ? [] : conflicts,
      };
    case "sessions":
      return empty
        ? []
        : sessions.filter((s) => !body.session || s.session === body.session);
    case "process-history": {
      const p = procs.find(
        (p) => String(p.pid) === body.pid && p.stamp === body.stamp,
      );
      if (!p || empty) return [];
      return history.map((m, i) => ({
        ...m,
        cpu: i
          ? Math.round((p.cpu || 0) * (1 + Math.sin(i / 5) * 0.35))
          : p.cpu,
        ram: p.ram,
        gpu: p.gpu == null ? null : (p.gpu * (1 + Math.sin(i / 8) * 0.24)) / 10,
        vram: p.vram,
      }));
    }
    case "settings":
      return settings;
    case "config":
      Object.assign(settings, { [body.key]: body.value });
      return settings;
    case "projects":
      return empty ? [] : projects;
    case "operations":
      return empty ? [] : ops;
    case "mcp":
      return empty
        ? []
        : ["workspace", "render", "docs"].map((name, i) => ({
            name,
            scope: "Studio",
            client: tasks[i][1],
            command: "tool.exe",
            transport: "stdio",
            status: i === 2 ? "Missing" : "Found",
          }));
    case "live":
      return {
        history: empty ? [] : history,
        processes: empty ? [] : procs,
        queue: empty ? [] : queue,
        quiet: settings.quiet === "1",
        index: "idle",
        pool: {
          benchmark:
            !empty && queue.some((q) => q.state === "active")
              ? "occupied"
              : "free",
          interference: empty ? [] : procs.slice(5, 7),
        },
      } as Live;
    case "history":
      return empty ? [] : history;
    case "resume":
      return selected;
    case "compact":
      return {
        text: [
          id,
          selected?.state,
          selected?.last?.milestone,
          selected?.last?.next,
        ].join(" · "),
      };
    case "reserve":
      queue.unshift({
        ...queue[0],
        id: queue[0].id + 1,
        owner: "panel",
        resource: body.resource,
        state: queue.some((x) => x.state === "active") ? "queued" : "active",
        created: epoch,
        expires: epoch + Number(body.ttl),
      });
      return queue;
    case "cancel": {
      const q = queue.find((x) => String(x.id) === id && x.owner === "panel");
      if (q) {
        q.state = "released";
        q.ended = epoch;
      }
      return queue;
    }
    case "report": {
      const o = selected || { ...ops[0], id, started: epoch, events: [] };
      o.updated = epoch;
      o.state = body.state;
      o.owner = body.agent;
      o.project = body.project;
      o.last = { ...o.last!, ...body };
      o.events?.unshift({
        at: epoch,
        details: o.last,
        agent: o.owner,
        state: o.state,
        sha: "",
      });
      if (!selected) ops.unshift(o);
      return o;
    }
    case "artifacts":
    case "catalog": {
      const offset = Number(body.offset || 0);
      return empty
        ? []
        : assets
            .filter(
              (a) =>
                (!body.op || a.op === body.op) &&
                (!body.extension ||
                  a.path
                    .toLowerCase()
                    .endsWith("." + body.extension.toLowerCase())) &&
                (!body.minBytes ||
                  (a.bytes != null && a.bytes >= Number(body.minBytes))) &&
                (!body.since || a.changed >= Number(body.since)) &&
                (!body.until || a.changed <= Number(body.until)) &&
                (!body.kind || a.kind === body.kind) &&
                (!body.project || a.project === body.project) &&
                a.path.toLowerCase().includes((body.term || "").toLowerCase()),
            )
            .sort((a, b) =>
              body.order === "size"
                ? b.bytes! - a.bytes!
                : body.order === "old"
                  ? a.changed - b.changed
                  : body.order === "kind"
                    ? a.kind.localeCompare(b.kind)
                    : body.order === "project"
                      ? a.project.localeCompare(b.project)
                      : b.changed - a.changed,
            )
            .slice(offset, offset + Number(body.limit || 48));
    }
    case "preview":
      if (!body.path.endsWith(".png"))
        return { text: "Demo preview · synthetic file" };
      return {
        src: cover(
          Math.max(
            0,
            assets.findIndex((x) => x.path === body.path),
          ),
        ),
      };
    case "reconcile":
      return { checked: projects.length, missing: 0 };
    default:
      throw Error("Action unavailable in the demo");
  }
}
