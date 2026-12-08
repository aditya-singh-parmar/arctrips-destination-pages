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

/* Lines 2 and 3 of the navigation (D-29): the breadcrumb scrolls away, the tabs stick under the header. */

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
  return (
    <>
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
    </>
  );
}
