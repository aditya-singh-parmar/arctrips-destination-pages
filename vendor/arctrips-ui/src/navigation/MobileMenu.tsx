"use client";

import { Menu } from "lucide-react";
import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { IconButton } from "../buttons-and-links";
import { Divider } from "../layout-and-surfaces";
import { Drawer, type DrawerSide } from "../overlays";
import SideNav from "./SideNav";
import type { NavGroup, NavItem } from "./nav-utils";

export type MobileMenuProps = {
  groups: NavGroup[];
  /** The path of the current page. The panel closes when it changes. */
  activeHref: string;
  /** Below the links, for example account links or a primary Button. */
  footer?: ReactNode;
  /** The panel title and the trigger's context. Default "Menu". */
  label?: string;
  /** Tools the bar hides on a phone, for example Search, Messages and Notifications. Listed first, in a group named toolsLabel. */
  tools?: NavItem[];
  /** The name of the tools group. Default "Tools". */
  toolsLabel?: string;
  /** The edge the panel slides in from. The guest site uses right, the host portal left. Default "right". */
  side?: DrawerSide;
  /** `outline` is the bordered 44px button (default). `ghost` has no border and no ground, for a header where the button sits left of the logo, as in the host app. */
  trigger?: "outline" | "ghost";
};

/**
 * The menu trigger and side panel for narrow screens, holding the same groups
 * as SideNav. A 44px outline trigger opens a sheet 75% wide, up to 384px. Use
 * it in SiteHeader's mobileMenu slot. Client component.
 */
export default function MobileMenu({ groups, activeHref, footer, label = "Menu", tools, toolsLabel = "Tools", side = "right", trigger = "outline" }: MobileMenuProps) {
  const panelId = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  // The panel is open for one page only: a new activeHref closes it without an effect.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === activeHref;
  const allGroups: NavGroup[] = tools && tools.length > 0 ? [{ label: toolsLabel, items: tools }, ...groups] : groups;

  // IconButton has no expanded or controls props, so the trigger gets them here.
  useEffect(() => {
    const button = triggerRef.current?.querySelector("button");
    if (!button) return;
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-controls", panelId);
  }, [open, panelId]);

  function onPanelClick(event: MouseEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("a")) setOpenAt(null);
  }

  return (
    <>
      <span ref={triggerRef} className="inline-flex">
        <IconButton icon={Menu} label="Open menu" variant={trigger} size="md" onClick={() => setOpenAt(activeHref)} />
      </span>
      <Drawer open={open} onClose={() => setOpenAt(null)} title={label} side={side}>
        <div id={panelId} onClick={onPanelClick} className="flex flex-col gap-6">
          <SideNav groups={allGroups} activeHref={activeHref} frame="plain" sticky={false} label={label} size="lg" />
          {footer ? (
            <>
              <Divider />
              {footer}
            </>
          ) : null}
        </div>
      </Drawer>
    </>
  );
}
