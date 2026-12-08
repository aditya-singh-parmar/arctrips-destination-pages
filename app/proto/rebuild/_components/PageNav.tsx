import { Breadcrumb, TabNav, type Crumb } from "../../../../ds/components/Navigation";
import { SectionTabs } from "../../../../ds/components/SectionTabs";
import type { PageTab } from "../_lib/nav";

type Props = {
  trail: Crumb[];
  /** Page tabs: each is its own URL. */
  tabs?: PageTab[];
  current?: string;
  /** In-page sections, for pages whose sections are tabs. */
  sections?: { id: string; label: string }[];
  label: string;
};

/* Lines 2 and 3 of the navigation (D-29): the breadcrumb scrolls away, the tabs stick under the header. */
export default function PageNav({ trail, tabs, current, sections, label }: Props) {
  /* A trail of one names only the page the reader is on, which the h1 already says: no breadcrumb then. */
  const crumbs = trail.length > 1;
  const row = tabs && tabs.length > 1 ? "tabs" : sections && sections.length ? "sections" : null;
  return (
    <>
      {crumbs ? (
        <div className={row ? "" : "border-b border-neutral-150"}>
          <div className="mx-auto max-w-wrap px-gutter py-3">
            <Breadcrumb items={trail} />
          </div>
        </div>
      ) : null}
      {row === "tabs" ? <TabNav label={label} tabs={tabs!} current={current} /> : null}
      {row === "sections" ? <SectionTabs label={label} tabs={[{ id: "main", label: "Overview" }, ...sections!]} /> : null}
    </>
  );
}
