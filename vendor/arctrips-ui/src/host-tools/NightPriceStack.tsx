import type { ReactNode } from "react";
import { PriceTag } from "../booking-and-checkout";
import { formatDateLong, formatMoney } from "../lib/format";
import { ruleToneMark } from "./calendarTones";
import type { NightPriceEffect, NightPriceLayer } from "./calendarTypes";

export type NightPriceStackProps = {
  listingName: string;
  /** ISO date of the night. Written through formatDateLong. */
  date: string;
  /** The listing's default price, in whole CAD dollars. Label defaults to "Default price". */
  base: { label?: string; amount: number };
  /** The rule sets that touch this night, in the order they apply. */
  layers: NightPriceLayer[];
  /** The price the guest pays. Label defaults to "Price tonight". */
  total: { label?: string; amount: number };
  /** Plain facts under the total, for example "Minimum stay" and "2 nights". */
  meta?: { label: string; value: string }[];
  /** One line at the foot, for example "Select the night to change or remove". */
  hint?: ReactNode;
  /** No ring, lift or padding, for a section inside a sheet. Default false: the floating surface for a popover. */
  flat?: boolean;
  /** Set when the stack is the content of a popover that already supplies its own id for the name. */
  id?: string;
};

function effectText(effect: NightPriceEffect): string {
  switch (effect.kind) {
    case "none":
      return "No price change";
    case "percent":
      return `${effect.pct > 0 ? "+" : ""}${effect.pct}%`;
    case "fixed":
    case "override":
      return formatMoney(effect.amount);
  }
}

const row = "flex items-baseline justify-between gap-4 border-b border-neutral-150 py-2 text-control tabular-nums first:pt-0";

/**
 * The explanation of one night's price: the default price, each rule set that
 * touches the night with what it does, and the price tonight. A description
 * list named by its header. Server component, non-interactive.
 */
export default function NightPriceStack({ listingName, date, base, layers, total, meta, hint, flat = false, id }: NightPriceStackProps) {
  const nameId = `${id ?? "night-price"}-name`;
  return (
    <div id={id} role="group" aria-labelledby={nameId} className={flat ? "w-full" : "w-72 max-w-full rounded-card bg-paper p-4 shadow-lift ring-1 ring-neutral-900/10"}>
      <header className="flex flex-col pb-3">
        <p id={nameId} className="truncate text-control font-semibold text-neutral-900">
          {listingName}
        </p>
        <p className="text-control text-neutral-600">{formatDateLong(date)}</p>
      </header>
      <dl className="flex flex-col">
        <div className={row}>
          <dt className="min-w-0 text-neutral-800">{base.label ?? "Default price"}</dt>
          <dd className="shrink-0 text-neutral-800">{formatMoney(base.amount)}</dd>
        </div>
        {layers.map((layer) => {
          const none = layer.effect.kind === "none";
          return (
            <div key={layer.id} className={row}>
              <dt className="flex min-w-0 items-center gap-2 text-neutral-800">
                <span aria-hidden="true" className={`size-3 shrink-0 rounded-control border ${ruleToneMark[layer.tone]}`} />
                <span className={layer.replaced ? "min-w-0 text-neutral-600 line-through" : "min-w-0"}>{layer.name}</span>
              </dt>
              <dd className={["shrink-0", none ? "text-neutral-600" : "text-neutral-800", layer.replaced ? "text-neutral-600 line-through" : ""].join(" ")}>
                {layer.replaced ? <span className="sr-only">replaced, </span> : null}
                {effectText(layer.effect)}
              </dd>
            </div>
          );
        })}
        <div className="flex items-baseline justify-between gap-4 pt-3 text-control">
          <dt className="font-semibold text-neutral-900">{total.label ?? "Price tonight"}</dt>
          <dd>
            <PriceTag amount={total.amount} size="summary" />
          </dd>
        </div>
      </dl>
      {meta?.length ? (
        <dl className="flex flex-col gap-1 pt-3 text-control text-neutral-600">
          {meta.map((item) => (
            <div key={item.label} className="flex justify-between gap-4">
              <dt>{item.label}</dt>
              <dd className="tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {hint ? <p className="pt-3 text-control text-neutral-600">{hint}</p> : null}
    </div>
  );
}
