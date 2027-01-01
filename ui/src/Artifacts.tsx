import { useEffect, useRef, useState, memo } from "react";
import {
  Check,
  Image,
  Film,
  FileText,
  FolderOpen,
  Columns2,
  Box,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";
import { api, Asset, basename, bytes, time, DEMO } from "./data";
import { useDesk } from "./useDesk";
import {
  CopyButton,
  Empty,
  Facts,
  Head,
  Table,
  Tabs,
  Tools,
} from "./components";

type Media = { src?: string; text?: string };
const cache = new Map<string, string>(),
  waiting: Array<() => void> = [];
let workers = 0;
async function thumbnail(a: Asset, alive: () => boolean) {
  const key = a.path + "@" + a.changed;
  if (cache.has(key)) {
    const hit = cache.get(key)!;
    cache.delete(key);
    cache.set(key, hit);
    return hit;
  }
  if (workers >= 2) await new Promise<void>((done) => waiting.push(done));
  workers++;
  try {
    if (!alive()) return "";
    const { src } = await api<Media>("preview", { path: a.path });
    if (!src || !alive()) return "";
    const img = document.createElement("img");
    img.src = src;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = 440;
    c.height = 248;
    const scale = Math.max(c.width / img.width, c.height / img.height);
    c.getContext("2d")!.drawImage(
      img,
      (c.width - img.width * scale) / 2,
      (c.height - img.height * scale) / 2,
      img.width * scale,
      img.height * scale,
    );
    const url = c.toDataURL("image/webp", 0.82);
    if (cache.size >= 60) cache.delete(cache.keys().next().value!);
    cache.set(key, url);
    return url;
  } finally {
    workers--;
    waiting.shift()?.();
  }
}
function artIcon(a: Asset) {
  return a.kind === "Video"
    ? Film
    : a.kind === "Image"
      ? Image
      : a.kind === "Blender"
        ? Box
        : FileText;
}
const Thumb = memo(
  function Thumb({ a }: { a: Asset }) {
    const ref = useRef<HTMLSpanElement>(null),
      [src, set] = useState("");
    useEffect(() => {
      set("");
      if (a.kind !== "Image") return;
      let alive = true;
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            io.disconnect();
            thumbnail(a, () => alive)
              .then((s) => {
                if (alive) set(s);
              })
              .catch(() => {});
          }
        },
        { rootMargin: "100px" },
      );
      io.observe(ref.current!);
      return () => {
        alive = false;
        io.disconnect();
      };
    }, [a.path, a.changed]);
    const Icon = artIcon(a);
    return (
      <span ref={ref} className="thumb">
        {src ? (
          <img src={src} alt="" />
        ) : (
          <>
            <Icon />
            <small>{a.kind}</small>
          </>
        )}
      </span>
    );
  },
  (a, b) => a.a.path === b.a.path && a.a.changed === b.a.changed,
);
function Tile({ a, pick = false }: { a: Asset; pick?: boolean }) {
  const { open, compare, setCompare } = useDesk(),
    chosen = compare.some((x) => x.path === a.path);
  return (
    <div className="tile">
      <button
        title={a.path}
        data-key={a.path}
        onClick={() => open({ type: "asset", value: a })}
      >
        <Thumb a={a} />
        <b>{basename(a.path)}</b>
        <small>
          {basename(a.project)} · {time(a.changed)}
        </small>
      </button>
      {pick && a.kind === "Image" && (
        <button
          aria-label={"Compare " + basename(a.path)}
          aria-pressed={chosen}
          className="pick"
          onClick={() =>
            setCompare(
              chosen
                ? compare.filter((x) => x.path !== a.path)
                : [...compare.slice(-1), a],
            )
          }
        >
          {chosen ? <Check /> : <Columns2 />}
        </button>
      )}
    </div>
  );
}
function useCatalog(params: Record<string, string>) {
  const { version } = useDesk(),
    [items, set] = useState<Asset[]>([]),
    [error, fail] = useState(""),
    [loading, busy] = useState(true);
  const key = JSON.stringify(params);
  useEffect(() => {
    let active = true;
    const request = new AbortController();
    const id = setTimeout(
      () => {
        if (!document.hidden) {
          busy(true);
          api<Asset[]>("catalog", params, request.signal)
            .then((a) => {
              if (active) {
                set(a);
                fail("");
              }
            })
            .catch((e) => {
              if (active) fail(e.message);
            })
            .finally(() => {
              if (active) busy(false);
            });
        }
      },
      params.term ? 240 : 0,
    );
    return () => {
      active = false;
      request.abort();
      clearTimeout(id);
    };
  }, [key, version]);
  return { items, error, loading };
}
export function Deliveries() {
  const { go } = useDesk();
  const { items, error, loading } = useCatalog({ limit: "6" });
  return (
    <section>
      <Head
        name="Recent deliveries"
        action={() => go(7)}
        meta="By modification date"
      />
      {items.length ? (
        <div className="tiles recent">
          {items.map((a) => (
            <Tile key={a.path} a={a} />
          ))}
        </div>
      ) : (
        <Empty>
          {error || (loading ? "Loading the index…" : "No artifacts indexed.")}
        </Empty>
      )}
    </section>
  );
}
function Compare() {
  const { compare, setCompare, fail } = useDesk(),
    [imgs, set] = useState<string[]>([]),
    [pos, move] = useState(50),
    [mode, choose] = useState("slider");
  useEffect(() => {
    let active = true;
    set([]);
    Promise.all(compare.map((a) => api<Media>("preview", { path: a.path })))
      .then((ms) => {
        if (active) set(ms.map((m) => m.src || ""));
      })
      .catch((e) => {
        if (active) {
          fail(e);
          setCompare([]);
        }
      });
    return () => {
      active = false;
    };
  }, [compare]);
  return (
    <section>
      <Head name="Compare A/B">
        <Tabs
          items={{ slider: "Slider", pair: "Side by side" }}
          value={mode}
          onChange={choose}
        />
        <button onClick={() => setCompare([])}>Clear</button>
      </Head>
      <div className={"compare " + mode}>
        {imgs.map((s, i) => (
          <img
            key={i}
            alt={basename(compare[i].path)}
            src={s}
            style={
              mode === "slider" && i === 1
                ? { clipPath: "inset(0 0 0 " + pos + "%)" }
                : {}
            }
          />
        ))}
        {mode === "slider" && (
          <>
            <div style={{ left: pos + "%" }} />
            <input
              aria-label="Slider A/B"
              type="range"
              min="0"
              max="100"
              value={pos}
              onChange={(e) => move(+e.target.value)}
            />
          </>
        )}
      </div>
      <p className="note between">
        {compare.map((a, i) => (
          <span key={i}>
            {i ? "B" : "A"} · {basename(a.path)}
          </span>
        ))}
      </p>
    </section>
  );
}
export function Artifacts() {
  const { view, change, projects, ops, compare, open, setCompare } = useDesk();
  const { items, error, loading } = useCatalog({
    term: view.q,
    extension: view.extension || "",
    minBytes: view.minBytes || "",
    since: view.since ? String(Date.parse(view.since) / 1000) : "",
    until: view.until ? String(Date.parse(view.until) / 1000 + 86399) : "",
    kind: view.filter,
    order: view.order,
    project: view.project,
    op: view.op,
    offset: String(view.offset),
    limit: "49",
  });
  const rows = items.slice(0, 48);
  const groups = new Map<string, Asset[]>();
  for (const a of rows) {
    const group = view.order === "project" ? a.project : "";
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group)!.push(a);
  }
  return (
    <>
      <Tools
        filters={[
          "Gallery",
          "Document",
          "Executable",
          "Image",
          "Video",
          "Blender",
          "Report",
        ]}
      >
        <select
          aria-label="Project"
          value={view.project}
          onChange={(e) => change({ project: e.target.value, op: "" })}
        >
          <option value="">Projects</option>
          {projects.map((p) => (
            <option key={p.path} value={p.path}>
              {p.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Operation"
          value={view.op}
          onChange={(e) => change({ op: e.target.value })}
        >
          <option value="">Operation / folder</option>
          {ops
            .filter((o) => !view.project || view.project === o.project)
            .map((o) => (
              <option key={o.id}>{o.id}</option>
            ))}
        </select>
        <select
          aria-label="Sort"
          value={view.order}
          onChange={(e) => change({ order: e.target.value })}
        >
          <option value="">Newest</option>
          <option value="old">Oldest</option>
          <option value="size">Largest</option>
          <option value="kind">Type</option>
          <option value="project">By project</option>
        </select>
        <Tabs
          items={{ grid: "Grid", list: "List" }}
          value={view.mode || "grid"}
          onChange={(mode) => change({ mode })}
        />
      </Tools>
      <details className="search-options">
        <summary>Path, date and size filters</summary>
        <div className="toolbar">
          <label>
            Extension
            <input
              value={view.extension || ""}
              placeholder="png"
              onChange={(e) =>
                change({ extension: e.target.value.replace(/^\./, "") })
              }
            />
          </label>
          <label>
            Minimum bytes
            <input
              type="number"
              min="0"
              value={view.minBytes || ""}
              onChange={(e) => change({ minBytes: e.target.value })}
            />
          </label>
          <label>
            From (UTC)
            <input
              type="date"
              lang="en-US"
              value={view.since || ""}
              onChange={(e) => change({ since: e.target.value })}
            />
          </label>
          <label>
            Through (UTC)
            <input
              type="date"
              lang="en-US"
              value={view.until || ""}
              onChange={(e) => change({ until: e.target.value })}
            />
          </label>
          <button
            onClick={() =>
              change({ extension: "", minBytes: "", since: "", until: "" })
            }
          >
            Clear filters
          </button>
        </div>
      </details>
      {compare.length === 2 ? (
        <Compare />
      ) : compare.length === 1 ? (
        <button onClick={() => setCompare([])}>
          A · {basename(compare[0].path)} — Select a second image or clear
        </button>
      ) : null}
      <section>
        <Head
          name="Library"
          meta={
            loading
              ? "Loading…"
              : !rows.length
                ? "No results"
                : view.offset + 1 + "–" + (view.offset + rows.length)
          }
        >
          <button
            aria-label="Previous page"
            disabled={!view.offset}
            onClick={() => change({ offset: view.offset - 48 })}
          >
            <ChevronLeft />
          </button>
          <button
            aria-label="Next page"
            disabled={items.length <= 48}
            onClick={() => change({ offset: view.offset + 48 })}
          >
            <ChevronRight />
          </button>
        </Head>
        {view.op && !DEMO && (
          <p className="note">
            Showing the operation's project. Folder associations are inferred.
          </p>
        )}
        {error ? (
          <Empty>{error}</Empty>
        ) : !rows.length ? (
          <Empty>
            {loading ? "Searching…" : "No files match these filters."}
          </Empty>
        ) : view.mode === "list" ? (
          <Table
            head={["Name", "Project", "Type", "Size", "Modified", "Path"]}
            keys={rows.map((a) => a.path)}
            rows={rows.map((a) => [
              basename(a.path),
              basename(a.project),
              a.kind,
              bytes(a.bytes ?? null),
              time(a.changed),
              a.path,
            ])}
            open={(i) => open({ type: "asset", value: rows[i] })}
          />
        ) : (
          Array.from(groups, ([group, assets]) => (
            <div key={group}>
              {group && (
                <Head
                  name={basename(group)}
                  meta={assets.length + " on this page"}
                />
              )}
              <div className="tiles">
                {assets.map((a) => (
                  <Tile a={a} key={a.path} pick />
                ))}
              </div>
            </div>
          ))
        )}
      </section>
    </>
  );
}
export function AssetDetail({ a }: { a: Asset }) {
  const { projects, ops, fail, open } = useDesk(),
    [preview, set] = useState<Media>(),
    [err, error] = useState("");
  const declared = ops.find(
    (o) =>
      o.id === a.op ||
      (o.project === a.project &&
        o.last?.delivery &&
        [o.last.delivery, o.project + "\\" + o.last.delivery].some(
          (p) => p.replaceAll("/", "\\").toLowerCase() === a.path.toLowerCase(),
        )),
  );
  const op =
    declared ||
    ops.find(
      (o) =>
        o.project === a.project &&
        o.origin.includes("\\") &&
        a.path.startsWith(
          a.project + "\\" + o.origin.slice(0, o.origin.lastIndexOf("\\") + 1),
        ),
    );
  const project = projects.find((x) => x.path === a.project);
  useEffect(() => {
    set(undefined);
    error("");
    let active = true;
    if (["Image", "Video", "Document", "Report"].includes(a.kind))
      api<Media>("preview", { path: a.path })
        .then((m) => {
          if (active) set(m);
        })
        .catch((e) => {
          if (active) error(e.message);
        });
    return () => {
      active = false;
    };
  }, [a.path]);
  return (
    <>
      {preview?.src &&
        (preview.src.startsWith("data:video/") ? (
          <video controls preload="metadata" src={preview.src} />
        ) : (
          <img className="preview" src={preview.src} alt={basename(a.path)} />
        ))}
      {preview?.text && <pre>{preview.text}</pre>}
      {err && <p>{err}</p>}
      <Facts
        rows={{
          File: a.path,
          Type: a.kind,
          Project: basename(a.project),
          Operation: op?.id
            ? op.id + (declared ? " · reported" : " · inferred")
            : "—",
          Size: bytes(a.bytes ?? null),
          Modified: time(a.changed),
          Branch: project?.git.branch,
          Commit: a.sha,
          Approval: a.approval || declared?.last?.approval || "Unreported",
        }}
      />
      <div className="actions">
        <CopyButton value={a.path} label="Path" />
        {!DEMO && (
          <button onClick={() => api("folder", { path: a.path }).catch(fail)}>
            <FolderOpen />
            Show in folder
          </button>
        )}
        {op && (
          <button onClick={() => open({ type: "op", value: op })}>
            Operation <ArrowUpRight />
          </button>
        )}
      </div>
      <p className="note">
        HTML, programs and scripts stay inactive. Open files manually from their
        folder.
      </p>
    </>
  );
}
