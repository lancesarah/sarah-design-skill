import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DateRangePicker } from "./DateRangePicker";
import { DataTable } from "./DataTable";
import { Menu } from "./Menu";
import { Composer } from "./People";

afterEach(() => vi.restoreAllMocks());

function mockAnchor() {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(40, 40, 130, 32));
}

it("applies dates only when confirmed and discards a canceled draft", () => {
  mockAnchor();
  const apply = vi.fn();
  render(<DateRangePicker value={{ from: "2026-11-09", to: "2026-11-27" }}
    locale="en-US" triggerLabel="Reporting dates" max={null} onApply={apply} />);
  const trigger = screen.getByRole("button", { name: "Reporting dates" });
  fireEvent.click(trigger);
  const calendar = screen.getByRole("dialog", { name: "Date range" });
  fireEvent.click(within(calendar).getByRole("button", { name: "November 8, 2026" }));
  fireEvent.click(within(calendar).getByRole("button", { name: "November 7, 2026" }));
  expect(apply).not.toHaveBeenCalled();
  fireEvent.click(within(calendar).getByRole("button", { name: "Cancel" }));
  expect(trigger).toHaveFocus();

  fireEvent.click(trigger);
  expect(screen.getByRole("button", { name: "November 9, 2026" })).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(screen.getByRole("button", { name: "November 8, 2026" }));
  fireEvent.click(screen.getByRole("button", { name: "November 7, 2026" }));
  fireEvent.click(screen.getByRole("button", { name: "Apply" }));
  expect(apply).toHaveBeenCalledWith({ from: "2026-11-07", to: "2026-11-08" });
});

it("retains matching group headings when searching keywords and selects with Enter", () => {
  mockAnchor();
  const select = vi.fn();
  render(<Menu searchable triggerLabel="Scope" onValueChange={select} groups={[
    { id: "brands", label: "Brands", items: [{ value: "park", label: "Parkside" }] },
    { id: "properties", label: "Properties", items: [
      { value: "north", label: "Harbor House", count: 2, keywords: ["North Coast"] },
    ] },
  ]} />);
  fireEvent.click(screen.getByRole("button", { name: "Scope" }));
  const search = screen.getByRole("searchbox");
  fireEvent.change(search, { target: { value: "North Coast" } });
  expect(screen.getByText("Properties")).toBeVisible();
  expect(screen.queryByText("Brands")).not.toBeInTheDocument();
  fireEvent.keyDown(search, { key: "Enter" });
  expect(select).toHaveBeenCalledWith("north");
  expect(screen.getByRole("button", { name: "Scope" })).toHaveFocus();
});

it("distinguishes fetching from an empty result and keeps the ordinary inset", () => {
  const columns = [{ id: "name", title: "Property", pin: true, render: (row: { id: string }) => row.id }];
  const { rerender } = render(<DataTable tableLabel="Labor" rows={[]} columns={columns} loading empty="No reports found" />);
  expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
  expect(screen.queryByText("No reports found")).not.toBeInTheDocument();
  expect(screen.getByRole("columnheader")).toHaveStyle({ paddingInline: "12px" });
  rerender(<DataTable tableLabel="Labor" rows={[]} columns={columns} empty="No reports found" />);
  expect(screen.getByText("No reports found")).toBeVisible();
});

it("sends the controlled draft and ignores submission while pending", () => {
  const send = vi.fn();
  const { rerender } = render(<Composer value=" Room 412 is ready " onValueChange={vi.fn()} onSend={send} placeholder="Message" />);
  fireEvent.submit(screen.getByRole("textbox").closest("form")!);
  expect(send).toHaveBeenCalledExactlyOnceWith("Room 412 is ready");
  rerender(<Composer value="Room 412 is ready" onValueChange={vi.fn()} onSend={send} placeholder="Message" pending />);
  expect(screen.getByRole("button", { name: "Sending" })).toBeDisabled();
  fireEvent.submit(screen.getByRole("textbox").closest("form")!);
  expect(send).toHaveBeenCalledTimes(1);
});
