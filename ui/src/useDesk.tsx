import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  api,
  now,
  DEMO,
  Config,
  Live,
  Project,
  Mcp,
  Operation,
  Proc,
  Asset,
  Metric,
  Lease,
} from "./data";
export const titles = [
  "Vitals",
  "Agents",
  "Projects",
  "Operations",
  "Worktrees",
  "Resources",
  "Queue",
  "Artifacts",
  "MCP servers",
  "Settings",
  "Usage",
];
export type Field = "cpu" | "ram" | "gpu" | "vram" | "disk" | "self";
export type Target =
  | { type: "session"; value: import("./data").Session }
  | { type: "conflict"; value: import("./data").Conflict }
  | { type: "agent"; value: Proc }
  | { type: "project"; value: Project }
  | { type: "op"; value: Operation }
  | { type: "metric"; value: Field }
  | { type: "asset"; value: Asset }
  | { type: "lease"; value: Lease }
  | { type: "mcp"; value: Mcp };
type Overlay =
  | { type: "reserve" | "palette" }
  | { type: "report"; value?: Operation }
  | Target;
type View = {
  page: number;
  q: string;
  filter: string;
  project: string;
  op: string;
  mode: string;
  order: string;
  offset: number;
  expanded?: string[];
  window?: string;
  extension?: string;
  minBytes?: string;
  since?: string;
  until?: string;
  full?: Target;
};
const initial: View = {
  page: location.hash.includes("usage") ? 10 : 0,
  q: "",
  filter: "",
  project: "",
  op: "",
  mode: "",
  order: "",
  offset: 0,
};
const blank: Live = {
  history: [],
  processes: [],
  queue: [],
  quiet: false,
  index: "",
};
function useController() {
  const [live, setLive] = useState(blank),
    [projects, setProjects] = useState<Project[]>([]),
    [ops, setOps] = useState<Operation[]>([]),
    [servers, setServers] = useState<Mcp[]>([]),
    [config, setConfig] = useState<Config>();
  const [overlay, inspect] = useState<Overlay>(),
    [view, setView] = useState<View>(initial),
    [notice, setNotice] = useState(""),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<Metric[]>([]),
    [version, bump] = useState(0);
  const stack = useRef<
      { view: View; scroll: number; focus: HTMLElement | null }[]
    >([]),
    opener = useRef<HTMLElement | null>(null),
    timer = useRef<number>(0),
    inFlight = useRef(false),
    lastLoad = useRef(0);
  const [compare, setCompare] = useState<Asset[]>([]);
  function notify(s: string) {
    setNotice(s);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(""), 4200);
  }
  function fail(e: unknown) {
    notify(e instanceof Error ? e.message : String(e));
  }
  function open(x: Overlay) {
    if (!overlay) opener.current = document.activeElement as HTMLElement;
    inspect(x);
  }
  function close() {
    inspect(undefined);
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }
  function go(page: number, changes: Partial<View> = {}) {
    stack.current.push({
      view,
      scroll: window.scrollY,
      focus: overlay ? opener.current : (document.activeElement as HTMLElement),
    });
    if (stack.current.length > 40) stack.current.shift();
    setView({ ...initial, page, ...changes });
    inspect(undefined);
    window.scrollTo(0, 0);
    requestAnimationFrame(() =>
      document.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true }),
    );
  }
  function back() {
    if (overlay) {
      close();
      return;
    }
    const prev = stack.current.pop();
    if (!prev) return;
    setView(prev.view);
    const marker = prev.focus?.dataset.key;
    const restore = (attempt: number) => {
      const el = marker
        ? document.querySelector<HTMLElement>(
            '[data-key="' + CSS.escape(marker) + '"]',
          )
        : prev.focus;
      if (marker && !el && attempt < 30) {
        requestAnimationFrame(() => restore(attempt + 1));
        return;
      }
      window.scrollTo(0, prev.scroll);
      if (el?.isConnected) el.focus({ preventScroll: true });
      else
        document
          .querySelector<HTMLElement>("h1")
          ?.focus({ preventScroll: true });
    };
    requestAnimationFrame(() => restore(0));
  }
  function change(p: Partial<View>) {
    setView((v) => ({ ...v, offset: 0, ...p }));
  }
  async function refresh(all = true) {
    if (inFlight.current && !all) return;
    inFlight.current = true;
    try {
      const [state, activity] = await Promise.all([
        api<Live>("live"),
        api<Pick<Live, "sessions" | "conflicts">>("activity"),
      ]);
      Object.assign(state, activity);
      setLive(state);
      if (all || (!state.quiet && Date.now() - lastLoad.current > 29500)) {
        const [p, o, m, c] = await Promise.all([
          api<Project[]>("projects"),
          api<Operation[]>("operations"),
          api<Mcp[]>("mcp"),
          api<Config>("settings"),
        ]);
        setProjects(p);
        setOps(o);
        setServers(m);
        setConfig(c);
        bump((x) => x + 1);
        lastLoad.current = Date.now();
      }
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Connection unavailable");
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }
  async function save(key: string, value: string) {
    try {
      setConfig(await api<Config>("config", { key, value }));
      await refresh();
      notify("Settings saved");
    } catch (e) {
      fail(e);
    }
  }
  useEffect(() => {
    void refresh();
    function visible() {
      if (!document.hidden) void refresh();
    }
    document.addEventListener("visibilitychange", visible);
    return () => document.removeEventListener("visibilitychange", visible);
  }, []);
  useEffect(() => {
    if (DEMO) return;
    const id = window.setInterval(
      () => {
        if (!document.hidden) void refresh(false);
      },
      live.quiet ? 15000 : Number(config?.interval || 5) * 1000,
    );
    return () => window.clearInterval(id);
  }, [live.quiet, config?.interval]);
  useEffect(() => {
    if (
      (view.page === 5 ||
        overlay?.type === "metric" ||
        view.full?.type === "metric") &&
      !document.hidden
    )
      api<Metric[]>("history").then(setHistory).catch(fail);
  }, [view.page, version, overlay?.type, view.full?.type]);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open({ type: "palette" });
      } else if (e.key === "Escape" && overlay) {
        e.preventDefault();
        close();
      } else if (e.key === "Escape" && view.full) {
        back();
      } else if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        back();
      } else if (e.altKey && e.key.toLowerCase() === "u") {
        e.preventDefault();
        go(10);
      } else if (e.altKey && /^[0-9]$/.test(e.key)) {
        e.preventDefault();
        go((Number(e.key) + 9) % 10);
      } else if (
        !overlay &&
        e.key === "/" &&
        !(e.target as HTMLElement).closest("input,textarea,select")
      ) {
        e.preventDefault();
        document.querySelector<HTMLInputElement>(".toolbar input")?.focus();
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  });
  const tasks = ops.filter(
    (o) => !["unknown", "completed", "failed", "interrupted"].includes(o.state),
  );
  const agents = live.processes
    .filter((p) => p.agent && p.agent !== "Terminal")
    .sort((a, b) => b.ram - a.ram);
  const reserved = live.queue.filter((q) =>
    ["queued", "active"].includes(q.state),
  );
  const external =
    live.pool?.interference ??
    live.processes.filter((p) => /^(godot.*|blender)\.exe$/i.test(p.name));
  const stale =
    !live.history.length ||
    now() - live.history[0].at >
      Math.max(65, Number(config?.interval || 5) * 2);
  const match = (...values: unknown[]) =>
    values.join(" ").toLowerCase().includes(view.q.trim().toLowerCase());
  return {
    projects,
    ops,
    servers,
    config,
    live,
    agents,
    tasks,
    reserved,
    external,
    stale,
    view,
    overlay,
    history,
    notice,
    error,
    loading,
    version,
    compare,
    setCompare,
    canBack: stack.current.length > 0,
    open,
    close,
    go,
    back,
    change,
    refresh,
    save,
    fail,
    notify,
    match,
  };
}
export const Desk = createContext<ReturnType<typeof useController> | null>(
  null,
);
export function useDesk() {
  return useContext(Desk)!;
}
export { useController };
