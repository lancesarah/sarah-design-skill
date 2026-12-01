"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Icon, type IconName } from "../icons";
import { OverlayMenu } from "./OverlayMenu";
import { Menu } from "./Menu";

export type ActionMenuItem = { id: string; label: ReactNode; icon?: IconName; selected?: boolean; onSelect: () => void };

export function ActionMenu({ label, trigger, items, align = "start", className }: {
  label: string;
  trigger: ReactNode;
  items: readonly ActionMenuItem[];
  align?: "start" | "end";
  className?: string;
}) {
  const marker = useId();
  const anchor = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  function close() {
    setOpen(false);
    anchor.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      const target = event.target;
      if (target instanceof Element && !anchor.current?.contains(target) && !target.closest(`[data-menu="${marker}"]`)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [marker, open]);

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
    if (!buttons.length) return;
    event.preventDefault();
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1
      : event.key === "ArrowDown" ? (index + 1) % buttons.length
      : index <= 0 ? buttons.length - 1 : index - 1;
    buttons[next].focus();
  }

  return (
    <span className="sds drop">
      <button className={["trigger", className].filter(Boolean).join(" ")} type="button"
        ref={anchor} aria-label={label} aria-haspopup="menu" aria-expanded={open}
        onClick={() => setOpen(current => !current)} onKeyDown={event => {
          if (event.key === "ArrowDown") { event.preventDefault(); setOpen(true); }
          if (open && event.key === "Escape") onKeyDown(event);
        }}>
        {trigger}
      </button>
      <OverlayMenu open={open} anchorRef={anchor} marker={marker} align={align} label={label} initialFocus="button" onKeyDown={onKeyDown}>
          {items.map(item => (
            <button key={item.id} type="button" className="menu-item"
              role={item.selected === undefined ? "menuitem" : "menuitemradio"} aria-checked={item.selected}
              onClick={() => { close(); item.onSelect(); }}>
              {item.icon ? <Icon name={item.icon} size={18} /> : null}{item.label}
              {item.selected !== undefined ? <Icon name="check" size={14} className="check" /> : null}
            </button>
          ))}
      </OverlayMenu>
    </span>
  );
}

export function RoomPicker({ rooms, value, onChange, label = "Choose room", unassignedLabel }: {
  rooms: readonly { id: string; number: string; description?: string }[];
  value?: string | null;
  onChange: (id: string | null) => void;
  label?: string;
  unassignedLabel?: string;
}) {
  return <Menu searchable value={value ?? ""} placeholder={label} triggerLabel={label} searchLabel="Search rooms"
    placeholderIcon="bed"
    groups={[{ id: "rooms", items: [
      ...(unassignedLabel ? [{ value: "", label: unassignedLabel }] : []),
      ...rooms.map(room => ({
        value: room.id, label: room.number,
        keywords: room.description ? [room.description] : undefined,
        icon: "bed" as const, description: room.description,
        triggerContent: <><Icon name="bed" size={14} />{room.number}</>,
      })),
    ] }]} onValueChange={id => onChange(id || null)} />;
}
