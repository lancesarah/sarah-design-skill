"use client";

// The period control: ONE trigger (calendar glyph + the current period) that
// opens one popover. Left, a short list of presets as her menu options; a
// preset applies at once and closes. Right, her calendar (cal-*) for a
// custom range: two months, the ends as filled caps in --action, the days
// between in her pick tint, and a preview of the span while the end is being
// chosen. The footer exists only while a custom range is being picked: the
// range as text, then Cancel and Apply. Arrows move by day and week, Enter
// picks, Escape closes. On a phone the presets sit above one month.
// Dates are local YYYY-MM-DD strings.
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Button } from "./Button";
import { Icon } from "../icons";
import { OverlayMenu } from "./OverlayMenu";

export type DateRangeValue = { from: string; to: string };

const pad = (n: number) => String(n).padStart(2, "0");
export const toYmd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromYmd = (ymd: string) => {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (ymd: string, days: number) => {
  const d = fromYmd(ymd);
  d.setDate(d.getDate() + days);
  return toYmd(d);
};
const monthStart = (ymd: string) => {
  const d = fromYmd(ymd);
  return new Date(d.getFullYear(), d.getMonth(), 1);
};

// A phone (the CSS breakpoint in the stylesheet) shows one month, the later
// of the pair. Only that month is rendered, so every focusable day is drawn.
const NARROW_QUERY = "(max-width: 640px)";
const narrowList = () =>
  typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(NARROW_QUERY) : null;
const subscribeNarrow = (onChange: () => void) => {
  const list = narrowList();
  list?.addEventListener("change", onChange);
  return () => list?.removeEventListener("change", onChange);
};
const isNarrow = () => narrowList()?.matches ?? false;

/** "Jun 3 - Jun 9", or one date for a one-day range, in the given locale (plain ASCII, Gavin's rule). */
export function formatDateRange(range: DateRangeValue, locale?: string) {
  const fmt = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" });
  const from = fmt.format(fromYmd(range.from));
  return range.from === range.to ? from : `${from} - ${fmt.format(fromYmd(range.to))}`;
}

/** One preset in the list: a name the page owns, such as "Last 7 days". */
export type DatePreset = { id: string; label: string };

type Draft = { from?: string; to?: string };

function Month({
  first,
  locale,
  draft,
  hover,
  today,
  max,
  focusDay,
  onPick,
  onHover,
}: {
  first: Date;
  locale?: string;
  draft: Draft;
  hover: string | null;
  today: string;
  max?: string;
  focusDay: string;
  onPick: (ymd: string) => void;
  onHover: (ymd: string | null) => void;
}) {
  const title = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(first);
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  const long = new Intl.DateTimeFormat(locale, { dateStyle: "long" });
  const lead = first.getDay();
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();

  // While only the start is set, the hovered day previews the end.
  const end = draft.to ?? (draft.from && hover && hover >= draft.from ? hover : draft.from);
  const previewing = !!draft.from && !draft.to && !!hover && hover > draft.from;

  return (
    <div className="date-range-month">
      <div className="cal-week" aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i}>{weekday.format(new Date(2000, 0, 2 + i))}</span>
        ))}
      </div>
      <div className="cal-grid" role="group" aria-label={title}>
        {Array.from({ length: lead }, (_, i) => (
          <span key={`lead-${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const ymd = toYmd(new Date(first.getFullYear(), first.getMonth(), i + 1));
          const isStart = ymd === draft.from;
          const isEnd = !!end && ymd === end && end !== draft.from;
          const inside = !!draft.from && !!end && ymd > draft.from && ymd < end;
          const disabled = !!max && ymd > max;
          return (
            <button
              key={ymd}
              type="button"
              data-ymd={ymd}
              className={[
                "cal-day",
                isStart ? "is-range-start" : "",
                isEnd ? "is-range-end" : "",
                inside ? "is-in-range" : "",
                previewing && (inside || isEnd) ? "is-preview" : "",
                ymd === today ? "is-today" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-pressed={!!draft.from && ymd >= draft.from && ymd <= (draft.to ?? draft.from)}
              aria-label={long.format(fromYmd(ymd))}
              tabIndex={ymd === focusDay ? 0 : -1}
              disabled={disabled}
              onClick={() => onPick(ymd)}
              onMouseEnter={() => onHover(ymd)}
              onFocus={() => onHover(ymd)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const DEFAULT_LABELS = {
  hintStart: "Pick a start day", hintEnd: "Pick an end day", label: "Date range",
  presets: "Presets", previous: "Previous month", next: "Next month",
  cancel: "Cancel", apply: "Apply",
};

export type DateRangePickerProps = {
  /** The applied custom range, if the applied period is custom. */
  value: DateRangeValue | null;
  onApply: (range: DateRangeValue) => void;
  /** What the trigger says: the current period, in her date format. */
  triggerLabel: ReactNode;
  /** The presets, left of the calendar. Picking one calls onPreset and closes. */
  presets?: DatePreset[];
  /** The applied preset's id, checked in the list. Null when custom is applied. */
  presetId?: string | null;
  onPreset?: (id: string) => void;
  /** No day after this one (default: today). Pass null for no limit. */
  max?: string | null;
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
};

export function DateRangePicker({
  value,
  onApply,
  triggerLabel,
  presets = [],
  presetId = null,
  onPreset,
  max,
  locale,
  labels,
}: DateRangePickerProps) {
  const copy = { ...DEFAULT_LABELS, ...labels };
  const today = toYmd(new Date());
  const limit = max === null ? undefined : (max ?? today);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>({});
  const [hover, setHover] = useState<string | null>(null);
  const [month, setMonth] = useState(() => new Date());
  const [focusDay, setFocusDay] = useState(today);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const calRef = useRef<HTMLDivElement>(null);
  // An arrow key moved focusDay: focus follows it even when the day that had
  // focus left with its month (a phone shows one month, so a page turn
  // replaces the focused day).
  const arrowedRef = useRef(false);
  const marker = useId();
  // The overlay only renders once opened, so the server value never draws.
  const narrow = useSyncExternalStore(subscribeNarrow, isNarrow, () => false);

  const openPicker = () => {
    // Every open starts from what is applied, not an abandoned draft, and
    // ends the pair of months on the applied end (or this month).
    const custom = value && !presetId && (!limit || value.to <= limit) ? value : null;
    setDraft(custom ? { from: custom.from, to: custom.to } : {});
    setHover(null);
    arrowedRef.current = false;
    const end = fromYmd(custom ? custom.to : limit && limit < today ? limit : today);
    setMonth(new Date(end.getFullYear(), end.getMonth() - 1, 1));
    // Start on the range's first day, or the first shown day when the range
    // begins before the months on screen (a phone shows only the later one).
    const shownStart = toYmd(new Date(end.getFullYear(), end.getMonth() - (narrow ? 0 : 1), 1));
    setFocusDay(custom ? (custom.from < shownStart ? shownStart : custom.from) : toYmd(end));
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    anchorRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (anchorRef.current?.contains(target) || target?.closest?.(`[data-menu="${marker}"]`)) return;
      setOpen(false);
    };
    // Escape also works after Shift+Tab moves focus outside the picker.
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      setOpen(false);
      anchorRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, marker]);

  // Keyboard focus follows focusDay once the calendar has focus.
  useEffect(() => {
    if (!open) return;
    const cal = calRef.current;
    const day = cal?.querySelector<HTMLElement>(`[data-ymd="${focusDay}"]`);
    const arrowed = arrowedRef.current;
    arrowedRef.current = false;
    if (day && (arrowed || cal?.contains(document.activeElement))) day.focus({ preventScroll: true });
  }, [focusDay, open, month]);

  const pick = (ymd: string) => {
    setDraft((d) => {
      if (!d.from || d.to) return { from: ymd };
      return ymd < d.from ? { from: ymd, to: d.from } : { from: d.from, to: ymd };
    });
    setFocusDay(ymd);
  };

  const months = useMemo(() => {
    const later = new Date(month.getFullYear(), month.getMonth() + 1, 1);
    return narrow ? [later] : [month, later];
  }, [month, narrow]);
  const firstShown = toYmd(months[0]);
  const lastMonth = months[months.length - 1];
  const lastShown = toYmd(new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 0));
  const canNext = !limit || lastShown < limit;
  const picked = draft.from ? { from: draft.from, to: draft.to ?? draft.from } : null;
  // The focusable day: the tracked one when it is on screen, else each month's first.
  const visibleFocus = focusDay >= firstShown && focusDay <= lastShown ? focusDay : null;

  const onGridKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (!target.dataset.ymd || (target instanceof HTMLButtonElement && target.disabled)) return;
    const step = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } as Record<string, number>)[event.key];
    if (step) {
      event.preventDefault();
      let next = addDays(target.dataset.ymd, step);
      if (limit && next > limit) next = limit;
      // Moving past the shown months turns the page.
      if (next < firstShown) setMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1));
      if (next > lastShown) setMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1));
      // Only a real move: at the limit the clamp leaves focusDay as it is, the
      // focus effect does not run, and a set flag would outlive the picker.
      if (next !== focusDay) arrowedRef.current = true;
      setFocusDay(next);
      setHover(next);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(target.dataset.ymd);
    }
  };

  const hint = !draft.from || draft.to ? copy.hintStart : copy.hintEnd;
  const fmtTitle = (d: Date) => new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(d);

  return (
    <span className="sds drop">
      <button
        ref={anchorRef}
        type="button"
        className="sds trigger period-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? close() : openPicker())}
      >
        <span className="pair">
          <Icon name="calendar" size={14} />
          <span>{triggerLabel}</span>
        </span>
        <Icon name="chevron" size={14} />
      </button>
      <OverlayMenu
        open={open}
        anchorRef={anchorRef}
        marker={marker}
        role="dialog"
        label={copy.label}
        align="end"
        className="menu-wide"
        initialFocus={presets.some((preset) => preset.id === presetId) ? "[data-overlay-option][aria-pressed='true']" : "[data-ymd][tabindex='0']:not(:disabled)"}
      >
        <div className="date-range">
          {presets.length > 0 ? (
            <div className="date-range-presets" role="group" aria-label={copy.presets} onKeyDown={(event) => {
              if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
              const options = Array.from(event.currentTarget.querySelectorAll("button"));
              const at = options.indexOf(event.target as HTMLButtonElement);
              if (at < 0) return;
              event.preventDefault();
              options[(at + (event.key === "ArrowDown" ? 1 : options.length - 1)) % options.length].focus();
            }}>
              {presets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="menu-item"
                  // Toggle buttons in a group: the picker is a dialog, not a menu.
                  aria-pressed={preset.id === presetId}
                  data-overlay-option=""
                  onClick={() => {
                    onPreset?.(preset.id);
                    close();
                  }}
                >
                  <span>{preset.label}</span>
                  <Icon name="check" size={14} className="check" />
                </button>
              ))}
            </div>
          ) : null}

          <div
            className="date-range-calendar"
            ref={calRef}
            onKeyDown={onGridKey}
            onMouseLeave={() => setHover(null)}
          >
            <div className="cal-head">
              <button
                type="button"
                className="cal-nav"
                data-cal-prev=""
                aria-label={copy.previous}
                onClick={() => setMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
              >
                <Icon name="chevron" size={14} />
              </button>
              <span className="date-range-titles">
                {months.map((first) => (
                  <span key={toYmd(first)} className="cal-title">
                    {fmtTitle(first)}
                  </span>
                ))}
              </span>
              <button
                type="button"
                className="cal-nav"
                data-cal-next=""
                aria-label={copy.next}
                disabled={!canNext}
                onClick={() => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
              >
                <Icon name="chevron" size={14} />
              </button>
            </div>
            <p className="date-range-hint" aria-live="polite">
              {hint}
            </p>
            <div className="date-range-months">
              {months.map((first, index) => (
                <Month
                  key={toYmd(first)}
                  first={first}
                  locale={locale}
                  draft={draft}
                  hover={hover}
                  today={today}
                  max={limit}
                  focusDay={visibleFocus ?? (index === 0 ? firstShown : "")}
                  onPick={pick}
                  onHover={setHover}
                />
              ))}
            </div>
            {picked ? (
              <div className="date-range-foot">
                <span className="date-range-summary">{formatDateRange(picked, locale)}</span>
                <span className="date-range-actions">
                  <Button variant="secondary" onClick={close}>
                    {copy.cancel}
                  </Button>
                  <Button
                    onClick={() => {
                      onApply(picked);
                      close();
                    }}
                  >
                    <Icon name="check" size={14} />
                    {copy.apply}
                  </Button>
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </OverlayMenu>
    </span>
  );
}

/** Ranges for common presets, ending today (local). A page maps them to its own period values. */
export function presetRange(
  kind: "last_7" | "last_14" | "last_30" | "this_month" | "last_month",
  today = toYmd(new Date()),
): DateRangeValue {
  if (kind === "this_month") return { from: toYmd(monthStart(today)), to: today };
  if (kind === "last_month") {
    const first = monthStart(today);
    const prevEnd = new Date(first.getFullYear(), first.getMonth(), 0);
    return { from: toYmd(new Date(prevEnd.getFullYear(), prevEnd.getMonth(), 1)), to: toYmd(prevEnd) };
  }
  const days = kind === "last_7" ? 7 : kind === "last_14" ? 14 : 30;
  return { from: addDays(today, -(days - 1)), to: today };
}

export type PeriodSelection = { presetId: string } | { range: DateRangeValue };

export function PeriodControl({ selection, onChange, emptyLabel, ...props }: Omit<
  DateRangePickerProps, "value" | "onApply" | "presetId" | "onPreset" | "triggerLabel"
> & {
  selection: PeriodSelection | null;
  onChange: (selection: PeriodSelection) => void;
  emptyLabel?: string;
}) {
  const range = selection && "range" in selection ? selection.range : null;
  const presetId = selection && "presetId" in selection ? selection.presetId : null;
  const label = range
    ? formatDateRange(range, props.locale)
    : props.presets?.find(preset => preset.id === presetId)?.label ?? emptyLabel ?? "Date range";
  return <DateRangePicker {...props} value={range} presetId={presetId} triggerLabel={label}
    onApply={next => onChange({ range: next })} onPreset={id => onChange({ presetId: id })} />;
}
