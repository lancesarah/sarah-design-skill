"use client";

import { useEffect, useRef, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { Icon } from "../icons";
import { Avatar } from "./People";
import { IconButton } from "./IconButton";
import { Menu, type MenuItem } from "./Menu";
import { TimePicker, type TimePickerProps } from "./TimePicker";
import { WidgetRow } from "./Widget";

export function EditText({ children, fill = false }: { children: ReactNode; fill?: boolean }) {
  return (
    <span className={fill ? "sds edit-text is-fill" : "sds edit-text"}>
      {children}
      <Icon name="edit" size={14} className="edit-text-mark" />
    </span>
  );
}

export function SidebarDrawer({ open, onClose, label = "Workspace", children }: {
  open: boolean; onClose: () => void; label?: string; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} className="sds sidebar-drawer" aria-label={label}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="sidebar-drawer-content">
        <IconButton icon="close" size={16} aria-label="Close navigation" className="sidebar-drawer-close" onClick={onClose} />
        {children}
      </div>
    </dialog>
  );
}

export function ScheduleFields({ weekday, weekdays, onWeekdayChange, weekdayLabel = "Day", time, timeLabel = "Time", onTimeChange, endTime, endLabel = "To", onEndTimeChange, disabled, invalid, describedBy, step }: {
  weekday?: string;
  weekdays?: readonly MenuItem[];
  onWeekdayChange?: (value: string) => void;
  weekdayLabel?: string;
  time: string;
  timeLabel?: string;
  onTimeChange: (value: string) => void;
  endTime?: string;
  endLabel?: string;
  onEndTimeChange?: (value: string) => void;
} & Pick<TimePickerProps, "disabled" | "invalid" | "describedBy" | "step">) {
  const timeProps = { disabled, invalid, describedBy, step };
  return (
    <div className="sds schedule-fields">
      {weekdays?.length ? <div className="schedule-field">
        <span>{weekdayLabel}</span>
        <Menu items={weekdays} value={weekday} onValueChange={onWeekdayChange} triggerLabel={weekdayLabel}
          placeholder={weekdayLabel} placeholderIcon={null} disabled={disabled} />
      </div> : null}
      <div className="schedule-field"><span>{timeLabel}</span>
        <TimePicker label={timeLabel} value={time} onValueChange={onTimeChange} {...timeProps} />
      </div>
      {endTime !== undefined && onEndTimeChange ? (
        <div className="schedule-field"><span>{endLabel}</span>
          <TimePicker label={endLabel} value={endTime} onValueChange={onEndTimeChange} {...timeProps} />
        </div>
      ) : null}
    </div>
  );
}

export function Rank({ place }: { place: number }) {
  return <span className="sds home-rank" aria-label={`Rank ${place}`}>{place}</span>;
}

export type PodiumEntry = { id: string; name: string; initials?: string; photo?: string; score: ReactNode };
const PLACES = ["1st", "2nd", "3rd"];

export function Podium({ top }: { top: readonly PodiumEntry[] }) {
  return (
    <ol className="sds home-podium">
      {top.slice(0, 3).map((person, index) => (
        <li key={person.id} className={`home-podium-place is-${index + 1}`}>
          <Avatar photo={person.photo} initials={person.initials} size={index === 0 ? "lg" : "md"} />
          <span className="home-podium-name">{person.name}</span>
          <span className="home-podium-score">{person.score}</span>
          <span className="home-podium-step" aria-label={`${PLACES[index]} place`}>{PLACES[index]}</span>
        </li>
      ))}
    </ol>
  );
}

export function LeaderboardRow({ place, title, meta, subtitle, as, href }: {
  place: number; title: ReactNode; meta: ReactNode; subtitle?: ReactNode; as?: ElementType; href?: string;
}) {
  return <WidgetRow as={as ?? (href ? "a" : "div")} href={href} lead={<Rank place={place} />}
    title={title} subtitle={subtitle} subtitleTone="muted" meta={meta} />;
}

export function BoardRoomRow({ selection, number, roomType, service, indicators, fact, flags, readOnly, className, ...props }: {
  selection?: ReactNode;
  number: ReactNode;
  roomType: ReactNode;
  service?: ReactNode;
  indicators?: ReactNode;
  fact?: ReactNode;
  flags?: ReactNode;
  readOnly?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, "children">) {
  return (
    <li>
      <div className={["sds", "board-room", className].filter(Boolean).join(" ")} data-readonly={readOnly || undefined} {...props}>
        <span className="board-room-lead">{readOnly ? null : selection}</span>
        {number}
        <span className="board-room-type">{roomType}</span>
        <span className="board-room-service">{service}</span>
        <span className="board-room-trail">{indicators}{fact}</span>
        <span className="board-room-flags">{flags}</span>
      </div>
    </li>
  );
}

export function ConversationRow({ identity, name, context, preview, time, unread, selected, onSelect, className, content, end }: {
  identity: ReactNode;
  name: ReactNode;
  context?: ReactNode;
  preview?: ReactNode;
  time?: string;
  unread?: boolean;
  selected?: boolean;
  onSelect?: () => void;
  className?: string;
  content?: ReactNode;
  end?: ReactNode;
}) {
  return (
    <button type="button" role="option" aria-selected={selected ?? false} onClick={onSelect}
      className={["sds", "notice-row", unread ? "is-unread" : "", className].filter(Boolean).join(" ")}>
      {identity}
      {content ?? <span className="notice-copy">
        {context ? <span className="notice-sub">{context}</span> : null}
        <span className="notice-title">{name}</span>
        {preview ? <span className="notice-sub">{preview}</span> : null}
      </span>}
      {end ?? <span className="notice-end">
        <span className="notice-dot" aria-hidden="true" />
        {time ? <span className="notice-time">{time}</span> : null}
      </span>}
    </button>
  );
}

export function SourceCitation({ children, open, onClick, controls }: {
  children: ReactNode; open: boolean; onClick: () => void; controls?: string;
}) {
  return <button className="sds source-citation" type="button" aria-expanded={open} aria-controls={controls} onClick={onClick}>{children}</button>;
}

export function SourcePreview({ id, title, children, onClose, closeLabel = "Hide source" }: {
  id?: string; title: string; children: ReactNode; onClose?: () => void; closeLabel?: string;
}) {
  return <section className="sds source-preview" id={id} aria-label={title}>
    <header className="source-preview-bar"><span>{title}</span>
      {onClose ? <IconButton icon="close" variant="quiet" size={14} aria-label={closeLabel} onClick={onClose} /> : null}
    </header>
    {children}
  </section>;
}
