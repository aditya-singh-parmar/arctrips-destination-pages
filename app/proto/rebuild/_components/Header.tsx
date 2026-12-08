"use client";

import { usePathname } from "next/navigation";
import type { RegionMenu } from "../_lib/navdata";
import PanelHeader from "./nav/PanelHeader";
import { sectionOf } from "./nav/shared";

/* Line 1 of the navigation (D-29). */
export default function Header({ regions }: { regions: RegionMenu[] }) {
  const path = usePathname() ?? "";
  return <PanelHeader regions={regions} path={path} active={sectionOf(path)} />;
}
