import { layoutTokens } from "./tokens";

/** The ten allowed steps, on the 4pt scale: step n is n times 4px, and px is 1px. */
const steps = [
  { step: "px", px: 1, bar: "w-px" },
  { step: "1", px: 4, bar: "w-1" },
  { step: "2", px: 8, bar: "w-2" },
  { step: "3", px: 12, bar: "w-3" },
  { step: "4", px: 16, bar: "w-4" },
  { step: "6", px: 24, bar: "w-6" },
  { step: "8", px: 32, bar: "w-8" },
  { step: "12", px: 48, bar: "w-12" },
  { step: "16", px: 64, bar: "w-16" },
  { step: "24", px: 96, bar: "w-24" },
] as const;

const named = [
  { name: "page padding", utility: "px-4 md:px-8", value: "16px, then 32px from 768px" },
  { name: "section", utility: "py-section", value: layoutTokens.section },
  { name: "tap", utility: "size-tap", value: layoutTokens.tap },
  { name: "sidebar", utility: "w-sidebar", value: layoutTokens.sidebar },
  { name: "wrap", utility: "max-w-wrap", value: `${layoutTokens.wrap}, padding included` },
  { name: "reading column", utility: "max-w-3xl", value: "768px, long-form pages and page headers" },
  { name: "lead", utility: "max-w-2xl", value: "672px, the lead under a page heading" },
  { name: "control height", utility: "h-6 h-8 h-11 h-14", value: "24, 32, 44 and 56px: xs, sm, md and lg buttons" },
  { name: "search control", utility: "size-12", value: "48px, the round search submit" },
] as const;

const headCell = "px-4 py-3 text-control-sm font-bold text-neutral-900";
const stepCell = "px-4 py-3 text-control-sm font-semibold tabular-nums text-neutral-900";
const monoCell = "px-4 py-3 font-mono text-control-sm text-neutral-700";
const valueCell = "px-4 py-3 text-control-sm tabular-nums text-neutral-700";
const barCell = "hidden px-4 py-3 md:table-cell";

/**
 * The spacing steps drawn as bars, then the named layout tokens. The bar sits
 * under the value on a phone and in its own column from md, so the table never
 * needs a sideways scroll to show it. It has no frame of its own: put it in a
 * frame with no padding. Server component.
 */
export default function SpacingScale() {
  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      <div role="region" tabIndex={0} aria-label="Spacing scale" className="relative min-w-0 overflow-x-auto rounded-card">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Spacing steps and named layout tokens</caption>
          <thead className="bg-neutral-50">
            <tr>
              <th scope="col" className={headCell}>Step</th>
              <th scope="col" className={headCell}>Utility</th>
              <th scope="col" className={headCell}>Value</th>
              <th scope="col" className={`${headCell} hidden md:table-cell`}>Bar</th>
            </tr>
          </thead>
          <tbody>
            {steps.map((s) => (
              <tr key={s.step} className="border-t border-neutral-150">
                <th scope="row" className={`${stepCell} text-left`}>{s.step}</th>
                <td className={monoCell}>{`p-${s.step}`}</td>
                <td className={valueCell}>
                  {`${s.px}px`}
                  <span aria-hidden="true" className={`mt-2 block h-3 rounded-full bg-azure-200 md:hidden ${s.bar}`} />
                </td>
                <td className={barCell}>
                  <span aria-hidden="true" className={`block h-3 rounded-full bg-azure-200 ${s.bar}`} />
                </td>
              </tr>
            ))}
          </tbody>
          <tbody className="border-t border-neutral-200">
            {named.map((n) => (
              <tr key={n.name} className="border-t border-neutral-150 first:border-t-0">
                <th scope="row" className={`${stepCell} text-left`}>{n.name}</th>
                <td className={monoCell}>{n.utility}</td>
                <td className={valueCell}>{n.value}</td>
                <td className={barCell} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="px-4 pb-4 text-control-sm text-neutral-600">Padding, margin and gap take only the steps above. Control heights and widths are sized by the control table, not by a step.</p>
    </div>
  );
}
