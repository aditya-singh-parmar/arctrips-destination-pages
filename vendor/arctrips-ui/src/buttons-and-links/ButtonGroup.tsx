import type { ReactNode } from "react";

type Gap = "md" | "sm" | "xs";

export type ButtonGroupProps = {
  children: ReactNode;
  align?: "start" | "center" | "end" | "between";
  /** `mobile` stacks full width below 640px. `never` keeps one wrapping row. */
  stack?: "mobile" | "never";
  /** Match the gap to the buttons: md is 16px for 44px and 56px buttons, sm is 12px for 32px toolbar buttons, xs is 8px for toggle items. */
  gap?: Gap;
  /** Names the group for assistive tech. */
  label?: string;
};

const stackedAlign = {
  start: "sm:justify-start",
  center: "sm:justify-center",
  end: "sm:justify-end",
  between: "sm:justify-between",
} as const;

const rowAlign = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
} as const;

const gapClass: Record<Gap, string> = { md: "gap-4", sm: "gap-3", xs: "gap-2" };

export default function ButtonGroup({ children, align = "start", stack = "mobile", gap = "md", label }: ButtonGroupProps) {
  const classes =
    stack === "mobile"
      ? ["flex flex-col sm:flex-row sm:flex-wrap sm:items-center *:w-full sm:*:w-auto", gapClass[gap], stackedAlign[align]].join(" ")
      : ["flex flex-wrap items-center", gapClass[gap], rowAlign[align]].join(" ");
  return (
    <div role={label ? "group" : undefined} aria-label={label} className={classes}>
      {children}
    </div>
  );
}
