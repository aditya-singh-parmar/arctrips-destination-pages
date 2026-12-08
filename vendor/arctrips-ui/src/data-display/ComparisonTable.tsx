"use client";

import { Check, ChevronDown, ChevronUp, Eye, Minus, type LucideIcon } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState, type ElementType } from "react";
import { Button, SegmentedControl } from "../buttons-and-links";

/** What a column can do on a row: `yes`, `view` (view only) or `no`. Every mark is an icon and a word, never colour alone. */
export type ComparisonMark = "yes" | "view" | "no";

export type ComparisonColumn = {
  id: string;
  /** The column head, for example "Full access". */
  name: string;
  /** One line under the name, for example "Runs bookings and the calendar". Hidden below 480px. */
  summary?: string;
  /** A sentence about the column, shown under the picker below 480px, where only one column fits. */
  line?: string;
};

export type ComparisonRow = {
  id: string;
  /** The capability, for example "Accept and decline requests". */
  label: string;
  /** One mark per column id. */
  values: Record<string, ComparisonMark>;
};

export type ComparisonGroup = {
  id: string;
  /** The area, for example "Bookings". Its row is the disclosure button. */
  title: string;
  rows: ComparisonRow[];
};

export type ComparisonTableProps = {
  /** The accessible name of the table, for example "What each role can do". */
  label: string;
  columns: ComparisonColumn[];
  groups: ComparisonGroup[];
  /** The highlighted column id, or "both" for none. Controlled with `onValueChange`. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** A temporary highlight that does not change `value`, for example the role of the person the pointer is on. Pass null to clear it. */
  preview?: string | null;
  /** Shows the segmented control: "Compare both" and one option per column. Below 480px "Compare both" drops out and one column shows. */
  picker?: boolean;
  /** The accessible name of the picker. Default "Highlight a column". */
  pickerLabel?: string;
  /** The first picker option. Default "Compare both". */
  bothLabel?: string;
  /** A heading in the place of the picker, for example "Compare the roles". */
  title?: string;
  headingLevel?: 2 | 3 | 4;
  /** Show only this column: no head, the compact width. For one person's role. */
  only?: string;
  /** `compact` makes the value columns 136px instead of 176px, for a dialog. Default `page`, or `compact` with `only`. */
  density?: "page" | "compact";
  /** Which areas start open: `differing` opens the areas where the columns do not agree, `none` keeps every area closed. Default `differing`. */
  defaultOpen?: "differing" | "all" | "none";
  /** The screen reader name of the first column. Default "Capability". */
  capabilityLabel?: string;
  /** `dialog` keeps both columns down to 416px of width (26rem) instead of 480px, for a dialog panel that is narrower than the page. Default `page`. */
  fit?: "page" | "dialog";
};

const markMeta: Record<ComparisonMark, { icon: LucideIcon; word: string; ink: string; iconInk: string }> = {
  yes: { icon: Check, word: "Yes", ink: "text-navy", iconInk: "text-ocean-700" },
  view: { icon: Eye, word: "View only", ink: "text-neutral-800", iconInk: "text-neutral-700" },
  no: { icon: Minus, word: "No", ink: "text-neutral-600", iconInk: "text-neutral-500" },
};

function MarkCell({ mark }: { mark: ComparisonMark }) {
  const { icon: Icon, word, ink, iconInk } = markMeta[mark];
  return (
    <span className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap ${ink}`}>
      <Icon size={16} strokeWidth={2} aria-hidden="true" className={`mr-px shrink-0 ${iconInk}`} />
      <span className="ml-px">{word}</span>
    </span>
  );
}

/** "All", "None", "View only" or "2 of 3": what one column can do in a group, in a few characters. */
export function summariseGroup(group: ComparisonGroup, columnId: string): string {
  const marks = group.rows.map((row) => row.values[columnId]);
  const yes = marks.filter((m) => m === "yes").length;
  if (yes === marks.length) return "All";
  if (yes === 0) return marks.includes("view") ? "View only" : "None";
  return `${yes} of ${marks.length}`;
}

const cell = "border-t border-neutral-150 px-4 py-3 align-middle text-control text-neutral-800 transition-colors duration-150 ease-arc @max-compare:px-3";
const areaButton =
  "flex min-h-tap w-full cursor-pointer items-center gap-2 px-4 py-2 text-left text-control font-semibold text-heading outline-none transition-colors duration-150 ease-arc hover:bg-neutral-100 active:bg-neutral-150 focus-visible:inset-ring-2 focus-visible:inset-ring-azure-600 focus-visible:ring-4 focus-visible:ring-azure-200 focus-visible:ring-inset @max-compare:px-3";

/**
 * Watches the layout width of the component, so the picker and the columns can follow it. Static HTML hides the extra columns with a
 * container query until this runs. The layout width ignores transforms: a dialog opens scaled to 95 percent, and a drawn width would read narrow.
 */
function useNarrow(limit: number) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    setNarrow(node.offsetWidth < limit);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const box = entries[0]?.contentBoxSize?.[0];
      setNarrow((box ? box.inlineSize : node.getBoundingClientRect().width) < limit);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [limit]);
  return [ref, narrow] as const;
}

/**
 * Columns side by side, rows grouped by area. Each area is a disclosure button that, when closed, says in a few words what each column
 * can do there. One column can be highlighted with a tint (the others fade), and below 480px of width the table shows one column, picked
 * with the control above it. Client component.
 */
export default function ComparisonTable({
  label,
  columns,
  groups,
  value: valueProp,
  defaultValue,
  onValueChange,
  preview = null,
  picker = false,
  pickerLabel = "Highlight a column",
  bothLabel = "Compare both",
  title,
  headingLevel = 3,
  only,
  density,
  defaultOpen = "differing",
  capabilityLabel = "Capability",
  fit = "page",
}: ComparisonTableProps) {
  const uid = useId();
  const dialogFit = fit === "dialog";
  const [measureRef, narrow] = useNarrow(dialogFit ? 416 : 480);
  /** The same classes with the container query of a dialog: see the list at the end of the file. */
  const t = (classes: string) => (dialogFit ? classes.replaceAll("@max-compare:", "@max-compare-dialog:") : classes);
  const cols = only ? columns.filter((c) => c.id === only) : columns;
  const compact = (density ?? (only ? "compact" : "page")) === "compact";
  const [inner, setInner] = useState(defaultValue ?? "both");
  const value = valueProp ?? inner;
  const differs = (g: ComparisonGroup) => g.rows.some((r) => cols.some((c) => r.values[c.id] !== r.values[cols[0].id]));
  const [open, setOpen] = useState<string[]>(() => groups.filter((g) => defaultOpen === "all" || (defaultOpen === "differing" && cols.length > 1 && differs(g))).map((g) => g.id));
  const Heading: ElementType = `h${headingLevel}`;

  const single = cols.length === 1;
  const narrowId = single ? cols[0].id : value === "both" || !cols.some((c) => c.id === value) ? cols[0].id : value;
  const shown = narrow && !single ? cols.filter((c) => c.id === narrowId) : cols;
  const lit = single ? null : preview ?? (value === "both" ? null : value);
  const widthClass = compact ? "w-34" : "w-44";

  function choose(next: string) {
    setInner(next);
    onValueChange?.(next);
  }
  const allOpen = groups.every((g) => open.includes(g.id));
  const toggleAll = () => setOpen(allOpen ? [] : groups.map((g) => g.id));
  const toggle = (id: string) => setOpen((all) => (all.includes(id) ? all.filter((x) => x !== id) : [...all, id]));

  const options = [...(narrow ? [] : [{ value: "both", label: bothLabel }]), ...cols.map((c) => ({ value: c.id, label: c.name }))];
  const pickerValue = narrow && value === "both" ? narrowId : value;

  /** The per column classes: the tint on the lit column, and the container query that hides the others on a narrow container before scripts run. */
  const colClass = (id: string, area: boolean) =>
    [widthClass, t("@max-compare:w-34"), id === lit ? "bg-azure-100" : area ? "bg-neutral-50" : "", !single && id !== narrowId ? t("@max-compare:hidden") : ""].filter(Boolean).join(" ");
  const dim = (id: string) => (lit && id !== lit ? "block opacity-60" : "block");

  return (
    <div ref={measureRef} className="@container min-w-0">
      <div className="flex min-w-0 flex-col gap-3">
        <div className={t("flex flex-wrap items-center justify-between gap-x-4 gap-y-2 @max-compare:contents")}>
          {picker ? (
            <div className={t("min-w-0 @max-compare:order-1 @max-compare:w-full")}>
              <SegmentedControl appearance="track" label={pickerLabel} options={options} value={pickerValue} onChange={choose} fullWidth={narrow} />
            </div>
          ) : title ? (
            <Heading className="text-control font-semibold text-heading">{title}</Heading>
          ) : (
            <span />
          )}
          <div className={t("@max-compare:order-3 @max-compare:self-end")}>
            <Button variant="link" size="control" iconStart={allOpen ? ChevronUp : ChevronDown} onClick={toggleAll}>
              {allOpen ? "Collapse all" : "Expand all"}
            </Button>
          </div>
        </div>
        {picker
          ? cols.map((c) =>
              c.line ? (
                <p key={c.id} className={t(`hidden text-control text-neutral-600 ${c.id === narrowId ? "@max-compare:order-2 @max-compare:block" : ""}`)}>
                  {c.line}
                </p>
              ) : null,
            )
          : null}
        <div className={t("overflow-hidden rounded-card bg-paper ring-1 ring-neutral-900/10 @max-compare:order-4")}>
          <table aria-label={label} className="w-full table-fixed border-collapse text-left">
            {single ? null : (
              <thead>
                <tr>
                  <th scope="col" className={t("px-4 pt-4 pb-3 @max-compare:px-3")}>
                    <span className="sr-only">{capabilityLabel}</span>
                  </th>
                  {shown.map((c) => (
                    <th key={c.id} scope="col" className={t(`px-4 pt-4 pb-3 text-left align-bottom text-control font-semibold text-heading transition-colors duration-150 ease-arc @max-compare:px-3 ${colClass(c.id, false)}`)}>
                      <span className={dim(c.id)}>{c.name}</span>
                      {c.summary ? <span className={t(`${dim(c.id)} font-normal text-neutral-600 @max-compare:hidden`)}>{c.summary}</span> : null}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            {groups.map((g) => {
              const isOpen = open.includes(g.id);
              const ids = g.rows.map((r) => `${uid}-${r.id}`).join(" ");
              return (
                <tbody key={g.id}>
                  <tr>
                    <th scope="rowgroup" className="border-t border-neutral-150 bg-neutral-50 p-0 text-left">
                      <button type="button" aria-expanded={isOpen} aria-controls={ids} onClick={() => toggle(g.id)} className={t(areaButton)}>
                        <ChevronDown size={16} strokeWidth={2} aria-hidden="true" className={`shrink-0 text-neutral-600 transition-transform duration-150 ease-arc ${isOpen ? "rotate-180" : ""}`} />
                        {g.title}
                      </button>
                    </th>
                    {shown.map((c) => (
                      <td key={c.id} className={t(`border-t border-neutral-150 px-4 py-2 align-middle text-control font-semibold text-neutral-700 transition-colors duration-150 ease-arc @max-compare:px-3 ${colClass(c.id, true)}`)}>
                        <span className={`${dim(c.id)} ${isOpen ? "invisible" : ""}`}>{summariseGroup(g, c.id)}</span>
                      </td>
                    ))}
                  </tr>
                  {g.rows.map((r) => (
                    <tr key={r.id} id={`${uid}-${r.id}`} hidden={!isOpen}>
                      <th scope="row" className={t(`${cell} text-left font-normal`)}>
                        <span className="block pl-6">{r.label}</span>
                      </th>
                      {shown.map((c) => (
                        <td key={c.id} className={t(`${cell} ${colClass(c.id, false)}`)}>
                          <span className={dim(c.id)}>
                            <MarkCell mark={r.values[c.id]} />
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              );
            })}
          </table>
        </div>
      </div>
    </div>
  );
}

/*
 * Tailwind reads class names from the source text, so the dialog fit classes are written out here in full:
 * @max-compare-dialog:px-3 @max-compare-dialog:contents @max-compare-dialog:order-1 @max-compare-dialog:order-2
 * @max-compare-dialog:order-3 @max-compare-dialog:order-4 @max-compare-dialog:w-full @max-compare-dialog:self-end
 * @max-compare-dialog:block @max-compare-dialog:hidden @max-compare-dialog:w-34
 */
