"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { Icon } from "../icons";
import { Button } from "./Button";
import { Urgency } from "./Feedback";
import { IconButton } from "./IconButton";
import { TooltipTarget } from "./TooltipTarget";
import { WidgetNote } from "./Widget";

export function InlineRetry({ message, onRetry, label = "Retry" }: {
  message: ReactNode;
  onRetry?: () => void;
  label?: string;
}) {
  return (
    <div className="sds inline-retry">
      <span role="status">{message}</span>
      {onRetry ? <Button variant="tertiary" onClick={onRetry}>{label}</Button> : null}
    </div>
  );
}

export function MetricDelta({ direction, children, label, baseline = label, attention = false }: {
  direction: "up" | "down" | "flat" | "unavailable";
  children?: ReactNode;
  label: string;
  baseline?: string;
  /** The metric owner decides whether this change needs attention. */
  attention?: boolean;
}) {
  const moving = direction === "up" || direction === "down";
  const value = children ?? (direction === "flat" ? "-" : "–");
  if (attention) return (
    <TooltipTarget label={baseline} focusable>
      <span role="img" aria-label={label}><Urgency level="high" label="">{value}</Urgency></span>
    </TooltipTarget>
  );
  return (
    <WidgetNote>
      <TooltipTarget label={baseline} focusable>
        <span className="sds metric-delta" data-direction={direction} role="img" aria-label={label}>
          {moving ? <Icon name="up" size={12} /> : null}
          {value}
        </span>
      </TooltipTarget>
    </WidgetNote>
  );
}

export function WidgetSkeleton({ label = "Loading", layout = "figure" }: {
  label?: string;
  layout?: "figure" | "stats";
}) {
  return (
    <div className="sds widget-skeleton" role="status" aria-label={label} aria-busy="true" data-layout={layout}>
      {Array.from({ length: layout === "stats" ? 3 : 1 }, (_, index) => (
        <span key={index} className="widget-skeleton-group" aria-hidden="true">
          <span className="sheet-skeleton widget-skeleton-value" />
          <span className="sheet-skeleton is-note widget-skeleton-caption" />
        </span>
      ))}
    </div>
  );
}

export function ValueBar({ value, max, label }: { value: number; max: number; label: string }) {
  const share = max > 0 && Number.isFinite(value) && Number.isFinite(max) ? Math.max(0, Math.min(1, value / max)) : 0;
  return (
    <div className="sds value-bar" role="img" aria-label={label}>
      <div className="value-bar-fill" style={{ width: `${share * 100}%` }} />
    </div>
  );
}

export function LegendKey({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span className="sds series-key">
      <span className="series-dot" aria-hidden="true" style={{ backgroundColor: color }} />
      {children}
    </span>
  );
}

export type ChartTooltipRow = { id: string; name?: ReactNode; value: ReactNode; color?: string };

export function ChartTooltip({ label, value, rows, id, popover }: {
  label: ReactNode;
  value?: ReactNode;
  rows?: readonly ChartTooltipRow[];
  id?: string;
  popover?: "manual";
}) {
  return (
    <span className={["sds", popover ? "tip readings-tip" : "chart-series-tip"].join(" ")} role="tooltip" id={id} popover={popover}>
      <span className="readings-tip-when">{label}</span>
      {rows ? rows.map(row => (
        <span key={row.id} className="chart-series-tip-row">
          {row.color ? <LegendKey color={row.color}>{row.name}</LegendKey> : row.name}
          <strong>{row.value}</strong>
        </span>
      )) : <strong>{value}</strong>}
    </span>
  );
}

export type DonutSegment = { id: string; label: string; value: number; color: string };
const SIZE = 200;
const CENTER = SIZE / 2;
const RADIUS = CENTER - 6;

function point(fraction: number) {
  const angle = 2 * Math.PI * fraction - Math.PI / 2;
  return `${CENTER + RADIUS * Math.cos(angle)} ${CENTER + RADIUS * Math.sin(angle)}`;
}

export function ProportionDonut({ segments, label, caption, empty, locale }: {
  segments: readonly DonutSegment[];
  label: string;
  caption?: ReactNode;
  empty?: ReactNode;
  locale?: string;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const visible = segments.filter(segment => Number.isFinite(segment.value) && segment.value > 0);
  const total = visible.reduce((sum, segment) => sum + segment.value, 0);
  if (!total || !Number.isFinite(total)) return <div className="sds proportion-donut-empty">{empty ?? "Nothing to show"}</div>;
  const active = visible.find(segment => segment.id === activeId);
  const percent = new Intl.NumberFormat(locale, { style: "percent" });
  const count = new Intl.NumberFormat(locale);
  // Give extra percentage points to the largest remainders so the key sums to 100%.
  const shares = visible.map(segment => segment.value / total * 100);
  const points = shares.map(Math.floor);
  const remaining = 100 - points.reduce((sum, value) => sum + value, 0);
  const remainders = shares.map((share, index) => ({ index, remainder: share - points[index] }))
    .sort((a, b) => b.remainder - a.remainder);
  remainders.slice(0, remaining).forEach(({ index }) => { points[index] += 1; });
  let start = 0;
  const arcs = visible.map(segment => {
    const end = Math.min(start + segment.value / total, 1);
    const path = `M${CENTER} ${CENTER} L${point(start)} A${RADIUS} ${RADIUS} 0 ${end - start > .5 ? 1 : 0} 1 ${point(end)} Z`;
    start = end;
    return { segment, path };
  });
  const sliceProps = (segment: DonutSegment) => ({
    fill: segment.color,
    "data-active": segment.id === active?.id || undefined,
    "data-dimmed": Boolean(active && segment.id !== active.id) || undefined,
    onPointerEnter: () => setActiveId(segment.id),
  });
  return (
    <div className="sds proportion-donut">
      <div className="proportion-donut-figure">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={label} onPointerLeave={() => setActiveId(null)}>
          {arcs.map(({ segment, path }) => visible.length === 1
            ? <circle key={segment.id} cx={CENTER} cy={CENTER} r={RADIUS} {...sliceProps(segment)} />
            : <path key={segment.id} d={path} {...sliceProps(segment)} />)}
          <circle className="proportion-donut-center" cx={CENTER} cy={CENTER} r={RADIUS * .62} onPointerEnter={() => setActiveId(null)} />
        </svg>
        <div className="proportion-donut-caption">
          <strong>{count.format(active?.value ?? total)}</strong>
          <span>{active?.label ?? caption}</span>
        </div>
      </div>
      <ul className="proportion-donut-key" aria-label={label}>
        {visible.map((segment, index) => (
          <li key={segment.id}>
            <button type="button" data-dimmed={Boolean(active && segment.id !== active.id) || undefined}
              onFocus={() => setActiveId(segment.id)} onBlur={() => setActiveId(null)}
              onPointerEnter={() => setActiveId(segment.id)} onPointerLeave={() => setActiveId(null)}
              onClick={() => setActiveId(segment.id)}>
              <LegendKey color={segment.color}>{segment.label}</LegendKey>
              <span>{percent.format(points[index] / 100)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MapFrame({ children, legend, selection, empty, className }: {
  children: ReactNode;
  legend?: ReactNode;
  selection?: ReactNode;
  empty?: ReactNode;
  className?: string;
}) {
  return <div className={["sds", "map-shell", className].filter(Boolean).join(" ")}>
    <div className="map-frame">{children}</div>
    {legend}{selection}
    {empty ? <div className="map-empty-layer"><div className="map-overlay">{empty}</div></div> : null}
  </div>;
}

export function MapLegend({ title, items }: {
  title: ReactNode;
  items: readonly { id: string; label: ReactNode; color: string }[];
}) {
  return <div className="sds map-overlay map-legend">
    <div className="map-legend-title">{title}</div>
    {items.map(item => <LegendKey key={item.id} color={item.color}>{item.label}</LegendKey>)}
  </div>;
}

export function MapPin({ color, label, selected, onSelect }: {
  color: string; label: string; selected?: boolean; onSelect?: () => void;
}) {
  const style = { "--map-pin-color": color } as CSSProperties;
  return onSelect
    ? <button type="button" className="sds map-pin" style={style} aria-label={label} aria-pressed={selected} onClick={onSelect} />
    : <span role="img" aria-label={label} className="sds map-pin" style={style} data-selected={selected || undefined} />;
}

export function MapSelection({ title, children, onClose, closeLabel = "Close selected location" }: {
  title: ReactNode; children?: ReactNode; onClose?: () => void; closeLabel?: string;
}) {
  return <div className="sds map-overlay map-selected">
    <div className="map-selected-heading"><span>{title}</span>
      {onClose ? <IconButton icon="close" size={14} aria-label={closeLabel} onClick={onClose} /> : null}
    </div>
    {children}
  </div>;
}
