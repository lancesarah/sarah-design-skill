"use client";

import { useRef, useState } from "react";
import {
  ActionMenu, Avatar, BoardRoomRow, Button, ChartTooltip, Chip, Composer, ConversationRow, DataTable,
  DetailPanel, EditText, Empty, FactRow, FilterPicker, FilterRow, Icon, InlineRetry,
  LancePanel, LeaderboardRow, LegendKey, MapFrame, MapLegend, MapPin, MapSelection, Menu,
  MetricDelta, PeriodControl, Podium, ProportionDonut, RoomPicker, ScheduleFields, SearchField, Sidebar,
  SidebarDrawer, SourceCitation, SourcePreview, ValueBar, Widget, WidgetList, WidgetSkeleton,
  type DataSort, type PeriodSelection,
} from "@lance-live/sds";
import { DocPage, Example } from "./docs-example";

const colors = { action: "var(--action)", strong: "var(--black-50)", quiet: "var(--black-25)" };
const rooms = [{ id: "412", number: "412", description: "King" }, { id: "417", number: "417", description: "Double" }];

function FiltersDemo({ notes = false }: { notes?: boolean }) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>(["Open"]);
  return <FilterRow layout={notes ? "notes" : "sheet"}
    search={<SearchField placeholder="Search records" value={search} onValueChange={setSearch} />}
    picker={<FilterPicker compact={!notes} searchOptions clearGroup sections={[{
      options: ["Open", "In progress", "Completed"].map(value => ({ value, label: value })), selected, onSelectedChange: setSelected,
    }]} />}
    applied={selected.map(value => ({ id: value, name: "Status", value, onRemove: () => setSelected(current => current.filter(item => item !== value)) }))}
    actions={selected.length ? <Button variant="secondary" onClick={() => setSelected([])}><Icon name="close" />Clear filters</Button> : null} />;
}

function PeriodDemo() {
  const [selection, setSelection] = useState<PeriodSelection>({ presetId: "last_7" });
  return <PeriodControl selection={selection} onChange={setSelection} presets={[
    { id: "last_7", label: "Last 7 days" }, { id: "last_14", label: "Last 14 days" }, { id: "this_month", label: "This month" },
  ]} />;
}

const registerRows = [
  { id: "harbor", name: "Harbor House", hours: 184, status: "On track" },
  { id: "parkside", name: "Parkside Hotel", hours: 161, status: "Review" },
  { id: "pier", name: "North Pier Hotel", hours: null, status: "No report" },
];

function RegisterDemo() {
  const [state, setState] = useState<"ready" | "loading" | "empty">("ready");
  const [selected, setSelected] = useState("harbor");
  const [sort, setSort] = useState<DataSort>({ columnId: "hours", direction: "desc" });
  return <div className="shared-example-stack">
    <div className="shared-example-controls">
      <Button variant="secondary" aria-pressed={state === "ready"} onClick={() => setState("ready")}>Rows</Button>
      <Button variant="secondary" aria-pressed={state === "loading"} onClick={() => setState("loading")}>Loading</Button>
      <Button variant="secondary" aria-pressed={state === "empty"} onClick={() => setState("empty")}>No matches</Button>
    </div>
    <div className="shared-example-register">
      <DataTable tableLabel="Labor register" loading={state === "loading"} rows={state === "ready" ? registerRows : []}
        selectedId={selected} onRowClick={row => setSelected(row.id)} isRowClickable={row => row.hours !== null}
        sort={sort} onSortChange={setSort} total={12} empty={<Empty icon="search" title="No matches" variant="plain"
          action={<Button variant="secondary" onClick={() => setState("ready")}>Clear filters</Button>} />}
        columns={[
          { id: "property", title: "Property", pin: true, ink: "strong", minWidth: 194, render: row => row.name },
          { id: "hours", title: "Hours", align: "end", minWidth: 120, sortable: true, sortValue: row => row.hours, render: row => row.hours ?? "–" },
          { id: "status", title: "Status", minWidth: 175, render: row => row.status },
        ]} />
    </div>
  </div>;
}

function NavigationDemo() {
  const [portfolio, setPortfolio] = useState("Harbor Hotels");
  const [open, setOpen] = useState(false);
  return <div className="shared-example-controls">
    <ActionMenu label="Switch portfolio" trigger={<span className="pair"><Icon name="building" />{portfolio}<Icon name="chevron" /></span>}
      items={["Harbor Hotels", "Parkside Group"].map(name => ({ id: name, label: name, selected: name === portfolio, onSelect: () => setPortfolio(name) }))} />
    <ActionMenu label="Account" trigger={<span className="pair"><Avatar size="mini" initials="SM" />Sarah<Icon name="chevron" /></span>}
      items={[{ id: "profile", label: "Profile", icon: "user", onSelect: () => setOpen(true) }]} />
    <Button variant="secondary" onClick={() => setOpen(true)}><Icon name="sidebar" />Open navigation</Button>
    <SidebarDrawer open={open} onClose={() => setOpen(false)}>
      <Sidebar collapsed={false} fixed={[{ label: "Home", icon: "home", current: true }, { label: "Boards", icon: "board" }]} />
    </SidebarDrawer>
  </div>;
}

function PickerDemo() {
  const [scope, setScope] = useState("all");
  const [room, setRoom] = useState<string | null>("412");
  return <div className="shared-example-controls">
    <Menu searchable placeholder="Scope" placeholderIcon={null} value={scope} onValueChange={setScope}
      groups={[
        { id: "all", items: [{ value: "all", label: "All properties", count: 3 }] },
        { id: "regions", label: "Regions", items: [{ value: "north", label: "North Coast", count: 2 }] },
        { id: "properties", label: "Properties", items: [{ value: "harbor", label: "Harbor House", keywords: ["North Coast"] }] },
      ]} />
    <RoomPicker value={room} rooms={rooms} onChange={setRoom} unassignedLabel="Unassigned" />
  </div>;
}

function RecordsDemo() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("Morning handoff");
  return <div className="shared-example-controls">
    <EditText><input className="line" aria-label="Record title" value={text} onChange={event => setText(event.target.value)} /></EditText>
    <Button variant="secondary" onClick={() => setOpen(true)}><Icon name="panel" />Open details</Button>
    {open ? <DetailPanel label="Record details" placement="viewport" showMore={false} onClose={() => setOpen(false)}>
      <FactRow label="Title">{text}</FactRow><FactRow label="Room">412</FactRow>
    </DetailPanel> : null}
  </div>;
}

function ScheduleDemo() {
  const [weekday, setWeekday] = useState("mon");
  const [time, setTime] = useState("09:00");
  const [end, setEnd] = useState("17:00");
  return <ScheduleFields weekday={weekday} onWeekdayChange={setWeekday}
    weekdays={[{ value: "mon", label: "Monday" }, { value: "fri", label: "Friday" }]}
    time={time} timeLabel="From" onTimeChange={setTime} endTime={end} onEndTimeChange={setEnd} />;
}

function RetryDemo() {
  const [retried, setRetried] = useState(false);
  return <InlineRetry message={retried ? "Recipients loaded." : "Couldn’t load recipients."}
    onRetry={retried ? undefined : () => setRetried(true)} />;
}

function MapDemo() {
  const [selection, setSelection] = useState(false);
  return <MapFrame className="shared-example-map"
    legend={<MapLegend title="Properties" items={[{ id: "active", label: "Active", color: colors.action }]} />}
    selection={selection ? <MapSelection title="Harbor House" onClose={() => setSelection(false)}>North Coast</MapSelection> : null}>
    <div className="shared-example-map-canvas" aria-label="Example map canvas">
      <MapPin color={colors.action} label="Harbor House" selected={selection} onSelect={() => setSelection(current => !current)} />
    </div>
  </MapFrame>;
}

const leaders = [
  { id: "1", name: "Sofia Martinez", initials: "SM", score: "70 rooms" },
  { id: "2", name: "Maria Garcia", initials: "MG", score: "56 rooms" },
  { id: "3", name: "Ana Lopez", initials: "AL", score: "53 rooms" },
];

function BoardRoomDemo() {
  const [opened, setOpened] = useState(false);
  return <div className="shared-example-stack">
    <ul className="board-rooms"><BoardRoomRow readOnly
      number={<button type="button" className="board-room-number board-room-link" onClick={() => setOpened(current => !current)}>412</button>}
      roomType="King" service={<span className="board-chip">C/O</span>} fact="11:00AM" /></ul>
    {opened ? <FactRow label="Room">412</FactRow> : null}
  </div>;
}

function ConversationsDemo() {
  const [current, setCurrent] = useState("front");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState("");
  const [pending, setPending] = useState(false);
  const [attachment, setAttachment] = useState<File | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  return <div className="shared-example-stack">
    <div role="listbox" aria-label="Conversations">
      <ConversationRow identity={<Avatar initials="FD" />} name="Front desk" preview="Could you send the room list?"
        time="9:40AM" unread selected={current === "front"} onSelect={() => setCurrent("front")} />
      <ConversationRow identity={<Avatar initials="HK" />} name="Housekeeping" preview="Room 412 is ready."
        time="9:11AM" selected={current === "crew"} onSelect={() => setCurrent("crew")} />
    </div>
    <input type="file" ref={fileInput} hidden onChange={event => {
      setAttachment(event.currentTarget.files?.item(0) ?? null);
      event.currentTarget.value = "";
    }} />
    <Composer kind="message" placeholder="Write a message" fill value={message} onValueChange={setMessage} pending={pending}
      onAdd={() => fileInput.current?.click()}
      attachments={attachment ? <Chip glyph="close" aria-label={`Remove ${attachment.name}`} disabled={pending}
        onClick={() => setAttachment(null)}>{attachment.name}</Chip> : null}
      onSend={text => {
        setPending(true);
        window.setTimeout(() => {
          setSent(text);
          setMessage("");
          setAttachment(null);
          setPending(false);
        }, 350);
      }}
    />
    {sent ? <p role="status">{sent}</p> : null}
  </div>;
}

function CitationDemo() {
  const [open, setOpen] = useState(false);
  return <LancePanel title="Portfolio analyst" actions={null} composer={<Composer placeholder="Ask a follow-up" />}>
    <div className="shared-example-stack shared-example-citation">
      <p>Harbor House received 18 calls. <SourceCitation open={open} controls="calls-source" onClick={() => setOpen(!open)}>calls-001</SourceCitation></p>
      {open ? <SourcePreview title="Source · 1 row" id="calls-source" onClose={() => setOpen(false)}>
        <DataTable tableLabel="Call counts" rows={[{ id: "harbor", name: "Harbor House", calls: 18 }]}
           columns={[{ id: "name", title: "Hotel", render: row => row.name }, { id: "calls", title: "Calls", align: "end", render: row => row.calls }]} />
      </SourcePreview> : null}
    </div>
  </LancePanel>;
}

export function ComponentExamples({ page }: { page: string }) {
  if (page === "shared-navigation") return <DocPage title="Navigation patterns" description="Workspace switching, narrow navigation, and grouped options.">
    <Example id="workspace-and-drawer" title="Workspace and account" code={'<ActionMenu label="Switch portfolio" trigger={trigger} items={items} />'}><NavigationDemo /></Example>
    <Example id="grouped-options" title="Scope and room pickers" code={'<Menu searchable groups={groups} value={scope} onValueChange={setScope} />\n<RoomPicker rooms={rooms} value={room} onChange={setRoom} />'}><PickerDemo /></Example>
  </DocPage>;
  if (page === "register-controls") return <DocPage title="Register controls" description="Search, periods, and table options.">
    <Example id="sheet-filters" title="Sheet filter row" code={'<FilterRow search={search} picker={picker} applied={filters} actions={actions} />'}><FiltersDemo /></Example>
    <Example id="notes-filters" title="Notes filter row" code={'<FilterRow layout="notes" search={search} picker={picker} applied={filters} />'}><FiltersDemo notes /></Example>
    <Example id="report-period" title="Reporting period" code={'<PeriodControl selection={period} onChange={setPeriod} presets={presets} />'}><PeriodDemo /></Example>
    <Example id="register-variants" title="Pinned column and table states" code={'<DataTable loading={pending} isRowClickable={canOpen} columns={columns} rows={rows} />'}><RegisterDemo /></Example>
  </DocPage>;
  if (page === "shared-records") return <DocPage title="Records and scheduling" description="Inline editing, fixed details, day and time controls, and recovery.">
    <Example id="inline-record" title="Inline edit and viewport detail panel" code={'<EditText><LineField {...fields} /></EditText>\n<DetailPanel label="Details" placement="viewport" onClose={close}>{facts}</DetailPanel>'}><RecordsDemo /></Example>
    <Example id="schedule-fields" title="Day and time" code={'<ScheduleFields time={start} onTimeChange={setStart} endTime={end} onEndTimeChange={setEnd} />'}><ScheduleDemo /></Example>
    <Example id="inline-retry" title="Inline retry" code={'<InlineRetry message="Couldn’t load recipients." onRetry={loadRecipients} />'}><RetryDemo /></Example>
  </DocPage>;
  if (page === "shared-reporting") return <DocPage title="Reporting components" description="Metric comparisons, loading placeholders, chart details, and map overlays.">
    <Example id="metrics" title="Metric delta and widget loading" code={'<MetricDelta direction="down" label="7 minutes lower">-7m</MetricDelta>\n<WidgetSkeleton layout="stats" />'}>
      <Widget title="Checkout time" action={<MetricDelta direction="down" label="7 minutes lower">-7m</MetricDelta>}><WidgetSkeleton layout="stats" /></Widget>
    </Example>
    <Example id="value-and-tooltip" title="Value bar, series key, and chart tooltip" code={'<ValueBar value={18} max={24} label="18 of 24 rooms" />\n<ChartTooltip label="November 24" rows={rows} />'}>
      <div className="shared-example-stack"><LegendKey color={colors.action}>Rooms completed</LegendKey>
        <ValueBar value={18} max={24} label="18 of 24 rooms" />
        <ChartTooltip label="November 24" rows={[{ id: "clean", name: "Clean", value: 18, color: colors.action }, { id: "open", name: "Open", value: 6, color: colors.strong }]} />
      </div>
    </Example>
    <Example id="room-donut" title="Room completion donut" code={'<ProportionDonut label="Room completion" segments={segments} caption="rooms" />'}>
      <DonutExample />
    </Example>
    <Example id="shared-map" title="Map pin and selected location" code={'<MapFrame legend={legend} selection={selection}>{mapCanvas}</MapFrame>'}><MapDemo /></Example>
  </DocPage>;
  if (page === "operations-patterns") return <DocPage title="Operations patterns" description="Room and leaderboard rows, conversations, and assistant sources.">
    <Example id="board-room-row" title="Board room row" code={'<BoardRoomRow readOnly number={number} roomType="King" service={service} fact={time} />'}><BoardRoomDemo /></Example>
    <Example id="leaderboard" title="Leaderboard" code={'<Podium top={leaders} />\n<LeaderboardRow place={4} title="Carmen" meta="53 rooms" />'}>
      <Widget title="Housekeeper leaderboard" icon="bed"><Podium top={leaders} /><WidgetList><LeaderboardRow place={4} title="Carmen Hernandez" meta="53 rooms" /></WidgetList></Widget>
    </Example>
    <Example id="conversation-composer" title="Conversation and send" code={'<ConversationRow identity={identity} name="Front desk" preview={preview} selected={selected} />\n<Composer value={draft} onValueChange={setDraft} onSend={send} pending={sending} />'}><ConversationsDemo /></Example>
    <Example id="assistant-citation" title="Assistant source" code={'<LancePanel title="Portfolio analyst"><SourceCitation open={open} onClick={toggle} />{source}</LancePanel>'}><CitationDemo /></Example>
  </DocPage>;
  return null;
}

function DonutExample() {
  return <ProportionDonut label="Room completion" caption="rooms" segments={[
    { id: "clean", label: "Clean", value: 18, color: colors.action },
    { id: "open", label: "Open", value: 5, color: colors.strong },
    { id: "dnd", label: "Do not disturb", value: 1, color: colors.quiet },
  ]} />;
}
