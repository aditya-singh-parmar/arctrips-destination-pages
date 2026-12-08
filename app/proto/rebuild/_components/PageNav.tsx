import { Breadcrumbs, Tabs, type BreadcrumbItem } from "@arctrips/ui/navigation";
import type { PageTab } from "../_lib/nav";
import SectionTabs from "./SectionTabs";

type Props = {
  trail: BreadcrumbItem[];
  /** Page tabs: each is its own URL. */
  tabs?: PageTab[];
  current?: string;
  /** In-page sections, for the province and region pages. */
  sections?: { id: string; label: string }[];
  label: string;
};

/* Lines 2 and 3 of the navigation, generated (docs/rebuild.md section 5). Each option under review renders here;
   proto.css shows the picked one. */

const wrap = "mx-auto max-w-wrap px-4 md:px-8";
const stuck = "sticky top-header-bar z-30 border-b border-neutral-150 bg-paper/95 backdrop-blur-sm";

function TabRow({ tabs, current, sections, label }: Omit<Props, "trail">) {
  if (tabs && tabs.length > 1) return <Tabs label={label} variant="underline" hairline={false} fit="hug" value={current} tabs={tabs.map((t) => ({ id: t.id, label: t.label, href: t.href }))} />;
  if (sections && sections.length) return <SectionTabs label={label} sections={sections} />;
  return null;
}

export default function PageNav(props: Props) {
  const row = TabRow(props);
  /* A trail of one names only the page the reader is on, which the h1 already says: no breadcrumb then. */
  const crumbs = props.trail.length > 1 ? <Breadcrumbs items={props.trail} /> : null;
  /* B: the town header already carries the town's own tabs, so the page does not repeat them. */
  const townTabs = props.tabs?.some((t) => t.id === "things-to-do");
  const bRow = townTabs ? null : row;
  return (
    <>
      {/* Now: breadcrumb, then tabs, both sticky. */}
      <div className="nav-v" data-v="current">
        {crumbs || row ? (
          <div className={stuck}>
            <div className={`${wrap} flex flex-col`}>
              {crumbs}
              {row}
            </div>
          </div>
        ) : null}
      </div>
      {/* A: breadcrumb and tabs on one sticky row; below 768px the breadcrumb is the parent link. */}
      <div className="nav-v" data-v="a">
        {crumbs || row ? (
          <div className={stuck}>
            <div className={`${wrap} flex items-stretch gap-6`}>
              {crumbs ? <div className="flex shrink-0 items-center">{crumbs}</div> : null}
              {crumbs && row ? <span aria-hidden className="my-3 hidden w-px shrink-0 bg-neutral-150 md:block" /> : null}
              {row ? <div className="min-w-0 flex-1">{row}</div> : null}
            </div>
          </div>
        ) : null}
      </div>
      {/* B: nothing sticky under the header; the breadcrumb and any sub tabs scroll with the page. */}
      <div className="nav-v" data-v="b">
        {crumbs || bRow ? (
          <div className="border-b border-neutral-150">
            <div className={`${wrap} flex flex-col`}>
              {crumbs}
              {bRow}
            </div>
          </div>
        ) : null}
      </div>
      {/* C: the breadcrumb scrolls away; the tabs stick under the header. */}
      <div className="nav-v" data-v="c">
        {crumbs ? (
          <div className={row ? "" : "border-b border-neutral-150"}>
            <div className={wrap}>{crumbs}</div>
          </div>
        ) : null}
        {row ? (
          <div className={stuck}>
            <div className={wrap}>{row}</div>
          </div>
        ) : null}
      </div>
    </>
  );
}
