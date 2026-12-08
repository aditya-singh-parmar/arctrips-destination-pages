import { radiusTokens } from "./tokens";

type Radius = "choice" | "control" | "card" | "full";

export type RadiusScaleProps = {
  /** Outlines one radius in azure. */
  highlight?: Radius;
};

const rows: readonly { id: Radius; utility: string; boxClass: string; use: string }[] = [
  { id: "choice", utility: "rounded-choice", boxClass: "rounded-choice", use: "Checkboxes and multi-select choice boxes only, so a checkbox never reads as a radio." },
  { id: "control", utility: "rounded-control", boxClass: "rounded-control", use: "Tab triggers, side nav items, callouts, thumbnails, menu items and the focus ring on a link." },
  { id: "card", utility: "rounded-card", boxClass: "rounded-card", use: "Cards, inputs, selects, textareas, tab lists, toggle groups, alerts, toasts, photographs, panels and dialogs." },
  { id: "full", utility: "rounded-full", boxClass: "rounded-full", use: "Buttons, badges, pills, radios, switches, avatars, filter chips and the search bar." },
];

/** The four radii on sample boxes, with value and use. The grid answers to its own frame. Server component. */
export default function RadiusScale({ highlight }: RadiusScaleProps) {
  return (
    <div className="@container w-full min-w-0">
      <ul className="grid grid-cols-1 gap-6 @md:grid-cols-2 @3xl:grid-cols-4">
        {rows.map((r) => (
          <li key={r.id} className="flex min-w-0 flex-col gap-3">
            <span
              aria-hidden="true"
              className={["block h-24 w-full border bg-neutral-50", r.boxClass, highlight === r.id ? "border-azure-600" : "border-neutral-200"].join(" ")}
            />
            <div className="flex min-w-0 flex-col gap-1">
              <p className="font-mono text-control-sm font-medium break-words text-neutral-900">{r.utility}</p>
              <p className="text-control-sm tabular-nums text-neutral-700">{radiusTokens[r.id]}</p>
              <p className="text-control-sm text-neutral-600">{r.use}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
