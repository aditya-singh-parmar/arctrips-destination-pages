import { Breadcrumbs, Tabs, type BreadcrumbItem } from "@arctrips/ui/navigation";
import type { PageTab } from "../_lib/nav";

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
  if (sections && sections.length)
    return <Tabs label={label} variant="underline" hairline={false} fit="hug" value="overview" tabs={[{ id: "overview", label: "Overview", href: "#main" }, ...sections.map((s) => ({ id: s.id, label: s.label, href: `#${s.id}` }))]} />;
  return null;
}

export default function PageNav(props: Props) {
  const { trail } = props;
  const row = TabRow(props);
  /* B: the town header already carries the town's own tabs, so the page does not repeat them. */
  const townTabs = props.tabs?.some((t) => t.id === "things-to-do");
  return (
    <>
      {/* Now: breadcrumb, then tabs, both sticky. */}
      <div className="nav-v" data-v="current">
        <div className={stuck}>
          <div className={`${wrap} flex flex-col`}>
            <Breadcrumbs items={trail} />
            {row}
          </div>
        </div>
      </div>
      {/* A: breadcrumb and tabs on one sticky row; below 768px the breadcrumb is the parent link. */}
      <div className="nav-v" data-v="a">
        <div className={stuck}>
          <div className={`${wrap} flex items-stretch gap-6`}>
            <div className="flex shrink-0 items-center">
              <Breadcrumbs items={trail} />
            </div>
            {row ? (
              <>
                <span aria-hidden className="my-3 hidden w-px shrink-0 bg-neutral-150 md:block" />
                <div className="min-w-0 flex-1">{row}</div>
              </>
            ) : null}
          </div>
        </div>
      </div>
      {/* B: nothing sticky under the header; the breadcrumb and any sub tabs scroll with the page. */}
      <div className="nav-v" data-v="b">
        <div className="border-b border-neutral-150">
          <div className={`${wrap} flex flex-col`}>
            <Breadcrumbs items={trail} />
            {townTabs ? null : row}
          </div>
        </div>
      </div>
      {/* C: the breadcrumb scrolls away; the tabs stick under the header. */}
      <div className="nav-v" data-v="c">
        <div className={row ? "" : "border-b border-neutral-150"}>
          <div className={wrap}>
            <Breadcrumbs items={trail} />
          </div>
        </div>
        {row ? (
          <div className={stuck}>
            <div className={wrap}>{row}</div>
          </div>
        ) : null}
      </div>
    </>
  );
}
