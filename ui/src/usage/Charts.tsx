import { useState } from "react";
import { day, fmt, label, pct, type Row } from "./store";
import { ArrowUpRight, CalendarDays } from "lucide-react";

type Chart = {
  metric?: string;
  rows: Row[];
  pick: (name: string) => void;
  exact: boolean;
};
const stamp = (date: string) => +new Date(date + "T12:00:00") / 1000;
const shortDate = (date: string) =>
  new Date(stamp(date) * 1000).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
  });
const layers = ["Uncached input", "Cache read", "Cache write", "Output"];
const colors = [
  "var(--u-slate)",
  "var(--u-sea)",
  "var(--u-sand)",
  "var(--u-red)",
];
const parts = (x: Row) => [
  Math.max(0, +x.input - (+x.read || 0) - (+x.write || 0)),
  +x.read || 0,
  +x.write || 0,
  +x.output || 0,
];
export function Mix({ row }: { row: Row }) {
  return (
    <span
      className="u-mix"
      title={layers
        .map((k, i) => k + " " + fmt(parts(row)[i], true))
        .join(" / ")}
    >
      {parts(row).map((v, i) => (
        <i key={i} style={{ flex: v, background: colors[i] }} />
      ))}
    </span>
  );
}
export function Trace({ rows, pick, exact, metric }: Chart) {
  const [focus, set] = useState<number | null>(null);
  const list = rows
    .filter((r) => r.tokens != null)
    .slice(0, 60)
    .reverse();
  const peak = Math.max(1, ...list.map((r) => Number(r.tokens) || 0));
  const unit = Math.pow(10, Math.floor(Math.log10(peak)) - 1),
    scale = Math.ceil(peak / unit / 2) * unit * 2;
  const x = (i: number) => ((i + 0.5) * 900) / Math.max(1, list.length),
    y = (n: number) => 180 - (180 * n) / scale;
  const current = focus == null ? null : list[focus];
  const missing =
    !!metric ||
    list.some(
      (r) =>
        r.input == null ||
        r.output == null ||
        r.read == null ||
        r.write == null ||
        parts(r).reduce((a, b) => a + b, 0) !== Number(r.tokens),
    );
  const series = missing ? [metric || "Normalized total"] : layers;
  if (!list.length)
    return (
      <section className="u-trace">
        <div className="u-title">
          <strong>Token flow</strong>
        </div>
        <p className="u-note">
          No reported values for {metric || "normalized tokens"}.
        </p>
      </section>
    );
  const bins = list.map((r) => (missing ? [+r.tokens || 0] : parts(r)));
  const height = (i: number, j: number) =>
    y(bins[i].slice(0, j).reduce((a, b) => a + b, 0));
  const gaps = list.some(
    (r, i) => i && stamp(r.name) - stamp(list[i - 1].name) > 90000,
  );
  return (
    <section className="u-trace">
      <div className="u-title">
        <strong>Token flow</strong>
        <small>{list.length} observed days</small>
        <div className="u-legend">
          {series.map((v, i) => (
            <span key={v}>
              <i style={{ background: colors[i] }} />
              {v}
            </span>
          ))}
        </div>
      </div>
      <div className="u-track">
        <div className="u-y">
          {[1, 0.75, 0.5, 0.25, 0].map((n) => (
            <span key={n}>{fmt(scale * n)}</span>
          ))}
        </div>
        <div className="u-plot" onMouseLeave={() => set(null)}>
          <svg
            viewBox="0 0 900 180"
            preserveAspectRatio="none"
            role="img"
            aria-label={
              "Daily tokens. Peak " + fmt(peak, true) + ". Select a day below."
            }
          >
            {[0, 45, 90, 135, 180].map((v) => (
              <path
                key={v}
                d={"M0 " + v + "H900"}
                stroke="var(--axis)"
                strokeDasharray="3 3"
              />
            ))}
            {gaps || list.length === 1
              ? bins.map((_, i) =>
                  series.map((s, j) => (
                    <rect
                      key={s + i}
                      x={x(i) - 260 / list.length}
                      width={520 / list.length}
                      y={height(i, j + 1)}
                      height={Math.max(0, height(i, j) - height(i, j + 1))}
                      fill={colors[j]}
                    />
                  )),
                )
              : series.map((k, j) => {
                  const line = bins.map(
                    (_, i) => x(i) + "," + height(i, j + 1),
                  );
                  const below = bins
                    .map((_, i) => x(i) + "," + height(i, j))
                    .reverse();
                  return (
                    <g key={k}>
                      <polygon
                        points={line.concat(below).join(" ")}
                        fill={colors[j]}
                        opacity=".84"
                      />
                      <polyline
                        points={line.join(" ")}
                        stroke={colors[j]}
                        strokeWidth="1.6"
                        fill="none"
                        vectorEffect="non-scaling-stroke"
                      />
                    </g>
                  );
                })}
            {current && (
              <line
                x1={x(focus!)}
                x2={x(focus!)}
                y1="0"
                y2="180"
                stroke="var(--white)"
                strokeDasharray="4 2"
              />
            )}
          </svg>
          {list.map((r, i) => (
            <button
              className="u-hit"
              key={r.name}
              style={{
                left: (i * 100) / list.length + "%",
                width: 100 / list.length + "%",
              }}
              onFocus={() => set(i)}
              onBlur={() => set(null)}
              onMouseEnter={() => set(i)}
              onClick={() => pick(r.name)}
              aria-label={r.name + " · " + fmt(r.tokens, true) + " tokens"}
            />
          ))}
          {current && (
            <div
              className="u-tip"
              style={{
                left: Math.min(71, Math.max(0, x(focus!) / 9 - 12)) + "%",
              }}
            >
              {shortDate(current.name)} · {fmt(current.tokens, true)}
              <br />
              Cache read {pct(current.read, current.input)}
            </div>
          )}
        </div>
        <div className="u-axis">
          {list
            .filter(
              (r, i) =>
                i % Math.ceil(list.length / 6) === 0 || i === list.length - 1,
            )
            .map((v) => (
              <span key={v.name}>{shortDate(v.name)}</span>
            ))}
        </div>
      </div>
      <div className="u-footer">
        {gaps ? "Gaps excluded" : "Daily totals"} ·{" "}
        {metric ||
          (missing ? "Incomplete breakdown" : "Input includes cached tokens")}
        <b>Peak {fmt(Math.max(...list.map((r) => Number(r.tokens))), exact)}</b>
      </div>
    </section>
  );
}
export function Rank({
  rows,
  pick,
  exact,
  name,
  title,
  metric,
}: { name: string; title?: string } & Chart) {
  const top = Math.max(1, ...rows.map((x) => Number(x.tokens)));
  return (
    <section className="u-rank" data-exact={exact}>
      <div className="u-title">
        <strong>{title || "Top " + label(name).toLowerCase() + "s"}</strong>
        <small title={metric || "Tokens"}>{metric || "Tokens"}</small>
      </div>
      {rows.slice(0, 5).map((x, i) => (
        <button
          key={x.name}
          onClick={() => pick(x.name)}
          title={x.name + " · " + fmt(x.tokens, true)}
        >
          <span>{x.name}</span>
          <i>
            <b
              style={{
                width: (100 * Number(x.tokens)) / top + "%",
                background: i ? "var(--u-steel)" : "var(--u-red)",
              }}
            />
          </i>
          <code>{fmt(x.tokens, exact)}</code>
          <ArrowUpRight />
        </button>
      ))}
      {!rows.length && <p className="u-note">No attributed usage.</p>}
    </section>
  );
}
export function Heat({
  rows,
  pick,
  metric,
}: {
  metric?: string;
  rows: Row[];
  pick: (day: number, h: number) => void;
}) {
  const max = Math.max(1, ...rows.map((r) => Number(r.tokens)));
  const lookup = new Map(rows.map((r) => [r.name, r.tokens]));
  return (
    <section className="u-heat">
      <div className="u-title">
        <strong>Hourly intensity</strong>
        <small>Local time · {metric || "tokens"}</small>
      </div>
      <div className="u-gridheat">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => (
          <div key={d}>
            <span>{d}</span>
            {Array.from({ length: 24 }, (_, h) => {
              const v = lookup.get(
                  ((i + 1) % 7) + " " + String(h).padStart(2, "0"),
                ),
                title = d + " " + h + ":00 · " + fmt(v, true);
              return (
                <button
                  key={h}
                  title={title}
                  aria-label={title}
                  onClick={() => pick((i + 1) % 7, h)}
                  disabled={v == null}
                  style={{
                    background: v
                      ? "color-mix(in srgb,var(--u-red) " +
                        (14 + (86 * Number(v)) / max) +
                        "%,var(--surface))"
                      : undefined,
                  }}
                />
              );
            })}
          </div>
        ))}
        <div className="u-hours">
          <span />
          {Array.from({ length: 6 }, (_, i) => (
            <b key={i}>{String(i * 4).padStart(2, "0")}</b>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Calendar({ rows, pick, exact, metric }: Chart) {
  const lookup = new Map(rows.map((r) => [r.name, r.tokens])),
    years = Array.from(new Set(rows.map((r) => +r.name.slice(0, 4))));
  const max = Math.max(1, ...rows.map((r) => Number(r.tokens)));
  return (
    <>
      {years.map((year) => {
        const d = new Date(year, 0, 1, 12),
          cells = [];
        for (let k = 0; k < d.getDay(); k++) cells.push(<i key={k} />);
        while (d.getFullYear() === year) {
          const name = day(+d / 1000),
            v = lookup.get(name),
            text =
              name +
              " · " +
              (v == null ? "No observation" : fmt(v, exact) + " tokens");
          cells.push(
            <button
              key={name}
              disabled={v == null}
              aria-label={text}
              title={text}
              onClick={() => pick(name)}
              style={{
                background: v
                  ? "color-mix(in srgb,var(--u-red) " +
                    (12 + (88 * Number(v)) / max) +
                    "%,var(--surface))"
                  : undefined,
              }}
            />,
          );
          d.setDate(d.getDate() + 1);
        }
        return (
          <section key={year}>
            <div className="u-title">
              <CalendarDays />
              <strong>{year}</strong>
              <small>
                Daily {metric || "tokens"} · peak{" "}
                {fmt(
                  rows.some((r) => r.tokens != null)
                    ? Math.max(...rows.map((r) => Number(r.tokens)))
                    : null,
                  exact,
                )}
              </small>
            </div>
            <div className="u-scroll">
              <div className="u-year">
                <div>
                  {"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec"
                    .split(" ")
                    .map((m) => (
                      <b key={m}>{m}</b>
                    ))}
                </div>
                <div>{cells}</div>
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
