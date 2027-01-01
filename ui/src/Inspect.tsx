import { useEffect, useRef, useState, FormEvent, ReactNode } from "react";
import { ArrowUpRight, Expand, X, Search, Plus } from "lucide-react";
import { Target, titles, useDesk } from "./useDesk";
import { Badge, CopyButton, Empty, Facts, Head } from "./components";
import { api, Operation, states, time, basename, DEMO } from "./data";
import { ProjectDetail } from "./Explorer";
import { LeaseDetail, MetricDetail, ProcessDetail } from "./Resources";
import { labels } from "./Pulse";
import { SessionDetail, ConflictDetail } from "./Sessions";
import { AssetDetail } from "./Artifacts";
export function nameOf(x: Target) {
  switch (x.type) {
    case "session":
      return x.value.session;
    case "conflict":
      return x.value.kind;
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
  if (!data) return <Empty>Loading history…</Empty>;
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
        <CopyButton value={compact} label="Copy handoff" />
        <CopyButton value={JSON.stringify(data, null, 2)} label="JSON" />
      </div>
      <Facts
        rows={{
          Objective: l?.objective,
          Milestone: l?.milestone,
          "Next action": l?.next,
          Pending: l?.pending,
          Blockers: l?.blockers,
          Dependencies: l?.dependencies,
          Decisions: l?.decisions,
          Tests: l?.tests,
          Evidence: l?.evidence,
          Documents: l?.docs,
          Delivery: l?.delivery,
          Approval: l?.approval,
        }}
      />
      <h3>Identity and context</h3>
      <Facts
        rows={{
          Source:
            o.origin === "report"
              ? "Agent report"
              : o.origin === "import"
                ? "Imported"
                : o.origin + " · Inferred ID",
          Agent: o.owner,
          Model: l?.model,
          Effort: l?.effort,
          Session: l?.session,
          "Reported PID": l?.pid,
          "Reported usage": l?.usage ? JSON.stringify(l.usage) : null,
          Worktree: data.project,
          Branch: data.branch,
          Commit: data.sha,
          Start: time(o.started || 0),
          Updated: time(o.updated),
        }}
      />
      <div className="actions">
        {p && (
          <button onClick={() => open({ type: "project", value: p })}>
            Inspect project
          </button>
        )}
        <button onClick={() => go(7, { op: o.id })}>Related artifacts</button>
      </div>
      <details>
        <summary>Relevant files in the index</summary>
        <pre>{data.files?.join("\n") || "No files reported."}</pre>
      </details>
      <h3>Checkpoints and events</h3>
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
                <summary>Report details</summary>
                <pre>{JSON.stringify(e.details, null, 2)}</pre>
              </details>
            )}
          </div>
        ))
      ) : (
        <Empty>No recorded checkpoints.</Empty>
      )}
    </>
  );
}
export function Inspector({ target: x }: { target: Target }) {
  switch (x.type) {
    case "session":
      return <SessionDetail initial={x.value} />;
    case "conflict":
      return <ConflictDetail c={x.value} />;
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
            Client: x.value.client,
            Scope: x.value.scope,
            Executable: x.value.command,
            Transport: x.value.transport,
            Diagnostics: x.value.status,
            Connection: "Unverified",
            Latency: "Unavailable",
          }}
        />
      );
  }
}
function Palette() {
  const { ops, projects, open, go, live } = useDesk(),
    [term, set] = useState(""),
    [pos, move] = useState(0);
  const items = [
    ...titles.map((title, i) => ({ title, run: () => go(i) })),
    { title: "New operation", run: () => open({ type: "report" }) },
    { title: "Reserve resource", run: () => open({ type: "reserve" }) },
    ...(live.sessions || []).map((s) => ({
      title: s.provider + " · " + s.session,
      run: () => open({ type: "session", value: s }),
    })),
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
          aria-label="Search"
          placeholder="Action, session, project or operation"
          value={term}
          onChange={(e) => {
            set(e.target.value);
            move(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              items[pos]?.run();
            }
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
      {!items.length && <Empty>No results.</Empty>}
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
      notify(lease ? "Request recorded" : "Checkpoint saved");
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
            Resource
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
            Expiration in seconds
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
            Cooperative exclusivity. Wait for an active lease before starting.
            Other processes can interfere.
          </p>
        </>
      ) : (
        <>
          <div className="pair">
            <label>
              Operation ID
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
              Project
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
              Agent
              <input
                required
                name="agent"
                defaultValue={op?.owner || "local"}
              />
            </label>
            <label>
              State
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
              ["objective", "Objective"],
              ["milestone", "Latest milestone"],
              ["next", "Next action"],
              ["pending", "Pending"],
              ["tests", "Tests"],
              ["blockers", "Blockers"],
            ] as const
          ).map(([k, t]) => (
            <label key={k}>
              {t}
              <input name={k} defaultValue={op?.last?.[k] || ""} />
            </label>
          ))}
          <details>
            <summary>Evidence and session</summary>
            {(
              [
                ["decisions", "Decisions"],
                ["dependencies", "Dependencies"],
                ["docs", "Documents"],
                ["evidence", "Evidence"],
                ["delivery", "Delivery"],
                ["approval", "Approval"],
                ["session", "Session"],
                ["model", "Model"],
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
        Confirm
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
      aria-label={target ? nameOf(target) : palette ? "Commands" : "Form"}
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
                  ? "Reserve resource"
                  : x.type === "report" && x.value
                    ? "New checkpoint"
                    : "New operation"
            }
          >
            {target && (
              <button onClick={() => go(view.page, { ...view, full: target })}>
                <Expand />
                Expand
              </button>
            )}
            <button aria-label="Close" onClick={close}>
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
