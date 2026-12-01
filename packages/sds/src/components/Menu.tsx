"use client";

import { Fragment, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Icon, type IconName } from "../icons";
import { OverlayMenu } from "./OverlayMenu";

export type MenuItem = {
  value: string;
  label: string;
  /** Shared row content for choices such as a Person. The label still drives search. */
  content?: ReactNode;
  /** Optional content for the selected value in the trigger. */
  triggerContent?: ReactNode;
  /** Secondary text shown after the label in the trigger and options. */
  suffix?: string;
  /** Optional heading and divider before this option. */
  section?: string;
  dividerBefore?: boolean;
  icon?: IconName;
  danger?: boolean;
  description?: string;
  state?: "hover";
  keywords?: readonly string[];
  count?: number;
};

export type MenuGroup = { id: string; label?: string; items: readonly MenuItem[] };

export type MenuProps = {
  items?: readonly MenuItem[];
  groups?: readonly MenuGroup[];
  searchLabel?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /** Set to null for a plain selection. Individual options can still specify an icon. */
  placeholderIcon?: IconName | null;
  searchable?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  triggerLabel?: string;
  invalid?: boolean;
  disabled?: boolean;
  triggerState?: "hover";
  className?: string;
};

export function Menu({
  items = [],
  groups,
  searchLabel = "Search options",
  value,
  onValueChange,
  placeholder = "Anytime",
  placeholderIcon = "clock",
  searchable = false,
  open,
  onOpenChange,
  triggerLabel,
  invalid,
  disabled,
  triggerState,
  className,
}: MenuProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [query, setQuery] = useState("");
  const anchorRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const shown = open ?? internalOpen;
  const listId = useId();
  const selected = (groups?.flatMap(group => group.items) ?? items).find(item => item.value === value);
  const triggerIcon = selected?.icon ?? placeholderIcon;
  const needle = query.trim().toLowerCase();
  const visible = (groups ?? [{ id: "default", items }]).map(group => ({
    ...group,
    items: group.items.filter(item => [item.label, ...(item.keywords ?? [])].some(text => text.toLowerCase().includes(needle))),
  })).filter(group => group.items.length);

  const onMenuKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End", "Enter", "Escape"].includes(event.key)) return;
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button"));
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      if (open === undefined) setInternalOpen(false);
      onOpenChange?.(false);
      anchorRef.current?.focus();
      return;
    }
    if (!buttons.length) return;
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    if (event.key === "Enter") {
      if (event.target === searchRef.current) {
        event.preventDefault();
        buttons[0].click();
      }
      return;
    }
    if (event.target === searchRef.current && (event.key === "Home" || event.key === "End")) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1
      : event.key === "ArrowDown" ? (index + 1) % buttons.length
      : index <= 0 ? buttons.length - 1 : index - 1;
    buttons[next].focus();
  };

  useEffect(() => {
    if (!shown || (open !== undefined && !onOpenChange)) return;
    const close = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest?.(`[data-menu="${listId}"]`)) {
        if (open === undefined) setInternalOpen(false);
        onOpenChange?.(false);
      }
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [shown, open, listId, onOpenChange]);

  return (
    <div className={["sds", "drop", className].filter(Boolean).join(" ")} data-menu={listId}>
      <button
        ref={anchorRef}
        className={["trigger", triggerState === "hover" || shown ? "is-hover" : ""].filter(Boolean).join(" ")}
        type="button"
        aria-expanded={shown}
        aria-haspopup="menu"
        aria-label={triggerLabel}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => {
          if (!shown && groups) setQuery("");
          if (open === undefined) setInternalOpen((next) => !next);
          onOpenChange?.(!shown);
        }}
        onKeyDown={groups ? event => {
          if (event.key !== "ArrowDown" || shown) return;
          event.preventDefault();
          setQuery("");
          if (open === undefined) setInternalOpen(true);
          onOpenChange?.(true);
        } : undefined}
      >
        <span className="pair">
          {selected?.triggerContent ?? <>
            {triggerIcon ? <Icon name={triggerIcon} size={14} /> : null}
            <span className={selected ? undefined : "dim"}>{selected?.label ?? placeholder}{selected?.suffix ? <span className="menu-label-suffix"> · {selected.suffix}</span> : null}</span>
          </>}
        </span>
        <Icon name="chevron" size={14} />
      </button>
      <OverlayMenu open={shown} anchorRef={anchorRef} marker={listId}
        initialFocus={groups ? searchable ? "input[type=search]" : "[role=menuitemradio]" : undefined}
        onKeyDown={groups ? onMenuKey : undefined}>
        {searchable ? (
          <>
            <label className="menu-search">
              <Icon name="search" size={18} />
              <input
                ref={searchRef}
                type="search"
                value={query}
                placeholder="Search..."
                aria-label={searchLabel}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <span className="menu-rule" />
          </>
        ) : null}
        {visible.map((group, groupIndex) => (
          <Fragment key={group.id}>
            {groupIndex ? <span className="menu-rule" role="separator" /> : null}
            {group.label ? <span className="menu-section-title">{group.label}</span> : null}
            {group.items.map((item, index) => (
          <Fragment key={item.value}>
            {item.dividerBefore || (item.danger && index > 0 && !group.items[index - 1]?.danger) ? <span className="menu-rule" role="separator" /> : null}
            {item.section ? <span className="menu-section-title">{item.section}</span> : null}
            <button
              className={["menu-item", item.danger ? "danger" : "", item.state === "hover" ? "is-hover" : ""].filter(Boolean).join(" ")}
              type="button"
              role={item.danger ? "menuitem" : "menuitemradio"}
              aria-checked={item.danger ? undefined : item.value === value}
              onClick={() => {
                onValueChange?.(item.value);
                if (open === undefined) setInternalOpen(false);
                onOpenChange?.(false);
                if (groups) anchorRef.current?.focus();
              }}
            >
              {!item.content && item.icon ? <Icon name={item.icon} size={18} /> : null}
              {item.content ?? (item.description ? (
                <span className="mode-copy">
                  <b>{item.label}</b>
                  <span>{item.description}</span>
                </span>
              ) : (
                <span>{item.label}{item.suffix ? <span className="menu-label-suffix"> · {item.suffix}</span> : null}</span>
              ))}
              {item.count == null ? null : <span className="menu-option-count">{item.count}</span>}
              {item.danger ? null : <Icon name="check" size={14} className="check" />}
            </button>
          </Fragment>
            ))}
          </Fragment>
        ))}
      </OverlayMenu>
    </div>
  );
}
