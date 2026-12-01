"use client";

import type { ReactNode } from "react";
import { Chip } from "./Chip";

export type AppliedFilter = { id: string; name: string; value: string; onRemove: () => void };

export function FilterRow({ search, picker, applied = [], actions, layout = "sheet" }: {
  search: ReactNode;
  picker?: ReactNode;
  applied?: readonly AppliedFilter[];
  actions?: ReactNode;
  layout?: "sheet" | "notes";
}) {
  return (
    <div className="sds filter-row shared-filter-row" data-layout={layout}>
      <div className="shared-filter-controls">{search}{picker}</div>
      {applied.length ? (
        <div className="shared-filter-applied">
          {applied.map(({ id, name, value, onRemove }) => (
            <Chip key={id} filter={{ name, value }} glyph="close" aria-label={`Remove ${name}: ${value}`} onClick={onRemove} />
          ))}
        </div>
      ) : null}
      {actions ? <div className="shared-filter-actions">{actions}</div> : null}
    </div>
  );
}
