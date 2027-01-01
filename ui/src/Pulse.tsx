import { memo, useState } from "react";
import {
  Cpu,
  MemoryStick,
  Microchip,
  HardDrive,
  Activity,
  CircuitBoard,
} from "lucide-react";
import { bytes, cpu, Metric, time } from "./data";
import { Field, useDesk } from "./useDesk";
import { clock, Head, Empty } from "./components";
export const fields: Field[] = ["cpu", "ram", "gpu", "vram", "disk", "self"];
export const labels = {
  cpu: "CPU",
  ram: "RAM",
  gpu: "GPU",
  vram: "VRAM",
  disk: "Disk",
  self: "Clinical",
};
const icons = [Cpu, MemoryStick, Microchip, CircuitBoard, HardDrive, Activity];
export const value = (k: Field, n?: number | null) =>
  n == null
    ? "—"
    : k === "cpu"
      ? cpu(Math.round(n))
      : k === "gpu"
        ? Math.round(n) + "%"
        : bytes(n) + (k === "disk" ? "/s" : "");
export const statistics = (h: Metric[], k: Field) => {
  const points = h.map((x) => x[k]).filter((x): x is number => x != null);
  return {
    peak: points.length ? Math.max(...points) : null,
    average: points.length
      ? points.reduce((a, b) => a + b, 0) / points.length
      : null,
    count: points.length,
  };
};
export const Trace = memo(function Trace({
  h,
  k,
  large = false,
}: {
  h: Metric[];
  k: Field;
  large?: boolean;
}) {
  const [idx, set] = useState<number | null>(null);
  const { peak, average, count } = statistics(h, k);
  if (peak == null) return <span className="absent">No reading</span>;
  const high =
    k === "cpu"
      ? 1000
      : k === "gpu"
        ? 100
        : k === "ram"
          ? h[0].total
          : Math.max(peak * 1.12, 1);
  const w = large ? 800 : 230,
    H = large ? 150 : 48;
  const range = Math.max(1, h[0].at - h[h.length - 1].at);
  const x = (i: number) => w - (w * (h[0].at - h[i].at)) / range;
  const y = (i: number) =>
    H - 2 - (H - 5) * Math.min(1, Number(h[i][k]) / high);
  const step = Math.max(1, Math.floor(h.length / (large ? 800 : 180)));
  const groups: number[][] = [];
  const gap = (range / Math.max(1, h.length - 1)) * step * 3;
  let line: number[] = [];
  for (let i = 0; i < h.length; i += step) {
    if (h[i][k] == null || (i > 0 && h[i - step].at - h[i].at > gap)) {
      if (line.length) groups.push(line);
      line = [];
    }
    if (h[i][k] != null) line.push(i);
  }
  if (line.length) groups.push(line);
  const tip = idx == null ? null : h[idx];
  return (
    <span
      className={"trace " + k + (large ? " big" : "")}
      role="img"
      tabIndex={large ? 0 : undefined}
      aria-label={
        labels[k] +
        ", " +
        count +
        " samples, peak " +
        value(k, peak) +
        ", mean " +
        value(k, average)
      }
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const t = h[0].at - (1 - (e.clientX - r.left) / r.width) * range;
        let best = 0;
        h.forEach((m, i) => {
          if (Math.abs(m.at - t) < Math.abs(h[best].at - t)) best = i;
        });
        set(best);
      }}
      onMouseLeave={() => set(null)}
      onBlur={() => set(null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          set(
            Math.max(
              0,
              Math.min(
                h.length - 1,
                (idx ?? 0) + (e.key === "ArrowLeft" ? 1 : -1),
              ),
            ),
          );
        }
      }}
    >
      <svg viewBox={"0 0 " + w + " " + H} preserveAspectRatio="none">
        {[0.25, 0.5, 0.75, 1].map((a) => (
          <path
            key={a}
            d={"M0 " + H * a + "H" + w}
            stroke="currentColor"
            strokeDasharray="2 4"
            opacity=".18"
          />
        ))}
        {groups.map((g, j) => {
          const points = g
            .map((i) => x(i).toFixed(1) + "," + y(i).toFixed(1))
            .join(" ");
          return (
            <g key={j}>
              <polygon
                points={
                  x(g[0]) +
                  "," +
                  H +
                  " " +
                  points +
                  " " +
                  x(g[g.length - 1]) +
                  "," +
                  H
                }
                fill="currentColor"
                opacity=".085"
              />
              <polyline
                points={points}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.55"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
              />
              <circle cx={x(g[0])} cy={y(g[0])} r="2" fill="currentColor" />
            </g>
          );
        })}
        {tip && idx != null && (
          <line x1={x(idx)} x2={x(idx)} y1="0" y2={H} stroke="currentColor" />
        )}
      </svg>
      {tip && (
        <span className="tip">
          {clock(tip.at)} · {value(k, tip[k])}
        </span>
      )}
      {large && (
        <small className="between">
          <span>{time(h[h.length - 1].at)}</span>
          <span>0 – {value(k, high)}</span>
          <span>{time(h[0].at)}</span>
        </small>
      )}
    </span>
  );
});
import { duration } from "./components";
export function Pulse() {
  const { live, open, stale, go } = useDesk(),
    h = live.history,
    m = h[0];
  return (
    <section className="pulse">
      <Head
        name="System vitals"
        action={() => go(5)}
        meta={m ? clock(h.at(-1)!.at) + " — " + clock(m.at) : "No history"}
      >
        <small>
          {stale
            ? "Missing or stale sample"
            : m?.count +
              " processes" +
              (m?.uptime != null
                ? " · Uptime " + duration(m.uptime)
                : " · Uptime —")}
        </small>
      </Head>
      {!m ? (
        <Empty>Windows telemetry unavailable.</Empty>
      ) : (
        <div className="meters">
          {fields.map((k, i) => {
            const Icon = icons[i];
            const v =
              k === "self" && m.self == null
                ? live.processes
                    .filter((p) => p.name.toLowerCase() === "clinical.exe")
                    .reduce((n, p) => n + p.ram, 0) || null
                : m[k];
            return (
              <button
                key={k}
                onClick={() => open({ type: "metric", value: k })}
                data-key={"meter" + k}
              >
                <span className="between">
                  <span className="inline">
                    <Icon />
                    {labels[k]}
                  </span>
                  <small>
                    {k === "ram"
                      ? bytes(m.total)
                      : k === "self"
                        ? "RAM"
                        : k === "disk"
                          ? "I/O"
                          : k === "vram"
                            ? "Dedicated"
                            : k === "gpu"
                              ? "Top engine"
                              : "Total"}
                  </small>
                </span>
                <strong>{value(k, v)}</strong>
                <Trace h={h} k={k} />
                <span className="limits">
                  <span>Avg {value(k, statistics(h, k).average)}</span>
                  <span>Max {value(k, statistics(h, k).peak)}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
