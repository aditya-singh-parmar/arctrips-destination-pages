import { Breadcrumb, type Crumb } from "../../../ds/components/Navigation";

/** Where the page sits: British Columbia / Vancouver Island / Tofino. A trail of one repeats the h1, so it is left out. */
export function Crumbs({ items }: { items: Crumb[] }) {
  return items.length > 1 ? (
    <div className="mx-auto w-full max-w-wrap px-gutter pt-3.5">
      <Breadcrumb items={items} />
    </div>
  ) : null;
}
