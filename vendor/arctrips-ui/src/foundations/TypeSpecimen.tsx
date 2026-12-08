import { typeTokens, type TypeTier } from "./tokens";

export type TypeSpecimenProps = {
  tier: TypeTier;
  /** Defaults to a line of real ArcTrips copy for the tier. */
  sample?: string;
};

const defaultSample: Record<TypeTier, string> = {
  statement: "Better Trips. No Guesswork.",
  display: "Stays, charters and tours on the west coast",
  section: "Where the rainforest meets the Pacific",
  hero: "Confirm and pay",
  "title-lg": "Grey Whale Zodiac Expedition",
  title: "Timber cabin above Big Beach",
  subtitle: "On the water today",
  panel: "Timber cabin above Big Beach",
  lede: "Book a cabin in Ucluelet or a morning on the water off Tofino, with real prices and real dates.",
  body: "The cabin sits a five minute walk from Big Beach, with a covered porch and a wood stove.",
  control: "Request to book",
  "control-sm": "4.9 (128) reviews",
};

/** One utility per tier, plus the colour and weight the tier is used with. */
const sampleClass: Record<TypeTier, string> = {
  statement: "text-statement text-neutral-900",
  display: "text-display text-neutral-900",
  section: "text-section text-neutral-900",
  hero: "text-hero text-neutral-900",
  "title-lg": "text-title-lg font-bold text-neutral-900",
  title: "text-title font-medium text-neutral-900",
  subtitle: "text-subtitle font-semibold text-neutral-900",
  panel: "text-panel text-neutral-900",
  lede: "text-lede text-neutral-600",
  body: "text-body text-neutral-900",
  control: "text-control font-medium text-neutral-900",
  "control-sm": "text-control-sm text-neutral-600",
};

const utility: Record<TypeTier, string> = {
  statement: "text-statement",
  display: "text-display",
  section: "text-section",
  hero: "text-hero",
  "title-lg": "text-title-lg",
  title: "text-title",
  subtitle: "text-subtitle",
  panel: "text-panel",
  lede: "text-lede",
  body: "text-body",
  control: "text-control",
  "control-sm": "text-control-sm",
};

/** Where a tier sets no weight of its own, the element chooses one. Copied from DESIGN.md. */
const weightWhenUnset: Record<TypeTier, string> = {
  statement: "300",
  display: "800",
  section: "800",
  hero: "700",
  "title-lg": "700",
  title: "500 (card title) or 600 (price, form section head)",
  subtitle: "600",
  panel: "700",
  lede: "400",
  body: "400",
  control: "500 (buttons, labels, tabs, badges) or 400 (inputs, meta)",
  "control-sm": "400",
};

/** The use of each tier, copied from the type table in DESIGN.md. */
const use: Record<TypeTier, string> = {
  statement: "The one opening statement on a cover or guideline page. Never a heading.",
  display: "The one h1 of a landing or marketing page, in ink.",
  section: "Landing and listing section headings, h2, in ink.",
  hero: "The h1 of a product page: results, checkout, trips, bookings, host pages. 30px, weight 700.",
  "title-lg": "The h1 naming a listing on its own page, and large subheads, weight 700.",
  title: "Card titles (500), prices (600, azure) and form section heads (600).",
  subtitle: "Host and dashboard section heads, weight 600.",
  panel: "Card and panel headings, h3, in ink.",
  lede: "The line under a page heading, in neutral-600, at most 672px wide (768px under a 768px header).",
  body: "Running copy in ink. The default for the page. Set at weight 500 it is the large control text (CTA and hero buttons, 17px).",
  control: "Buttons, tabs, labels, badges, meta lines, table cells and inputs from 768px. 14px on a 20px line, weight 500 for controls and 400 for meta.",
  "control-sm": "Toast body and the smallest captions. 13px.",
};

/**
 * One type tier with its utility, size, weight, line height and tracking, all
 * read from globals.css, above a sample set in that tier. Server component.
 */
export default function TypeSpecimen({ tier, sample }: TypeSpecimenProps) {
  const token = typeTokens[tier];
  const meta = [
    { key: "size", value: token.size },
    { key: "weight", value: token.fontWeight ?? weightWhenUnset[tier] },
    { key: "line height", value: token.lineHeight },
    { key: "tracking", value: token.letterSpacing },
  ];
  return (
    <div className="flex w-full min-w-0 flex-col gap-3 border-t border-neutral-150 pt-6 first:border-t-0 first:pt-0">
      <div className="flex min-w-0 flex-col gap-1">
        <ul className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-control-sm text-neutral-600">
          <li className="font-medium text-neutral-900">{utility[tier]}</li>
          {meta.map((m) => (
            <li key={m.key} className="min-w-0 break-words">
              {m.key} {m.value}
            </li>
          ))}
        </ul>
        <p className="text-control-sm text-neutral-600">{use[tier]}</p>
      </div>
      <p className={["min-w-0", sampleClass[tier]].join(" ")}>{sample ?? defaultSample[tier]}</p>
    </div>
  );
}
