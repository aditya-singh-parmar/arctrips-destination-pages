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

/* Lines 2 and 3 of the navigation, generated (docs/rebuild.md section 5). Sticky under the 64px header. */
export default function PageNav({ trail, tabs, current, sections, label }: Props) {
  return (
    <div className="sticky top-header-bar z-30 border-b border-neutral-150 bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-wrap flex-col px-4 md:px-8">
        <Breadcrumbs items={trail} />
        {tabs && tabs.length > 1 ? (
          <Tabs label={label} variant="underline" hairline={false} fit="hug" value={current} tabs={tabs.map((t) => ({ id: t.id, label: t.label, href: t.href }))} />
        ) : null}
        {sections && sections.length ? (
          <Tabs
            label={label}
            variant="underline"
            hairline={false}
            fit="hug"
            value="overview"
            tabs={[{ id: "overview", label: "Overview", href: "#main" }, ...sections.map((s) => ({ id: s.id, label: s.label, href: `#${s.id}` }))]}
          />
        ) : null}
      </div>
    </div>
  );
}
