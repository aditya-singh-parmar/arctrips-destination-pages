import type { ReactNode } from "react";
import { ButtonLink } from "./Button";
import { cx, type Level } from "../cx";
import { Heading } from "../Heading";

export type Ground = "paper" | "sunken" | "mist" | "navy" | "deep";

const GROUND: Record<Ground, string> = {
  paper: "bg-paper",
  /* A quiet neutral band between two paper sections. */
  sunken: "bg-neutral-50",
  /* A cool band for planning content (directories, seasons, the map). */
  mist: "bg-azure-100",
  /* The footer. */
  navy: "on-dark bg-navy text-paper",
  /* The stay band. */
  deep: "on-dark bg-azure-deep text-paper",
};

/** The content column: 1200px with the fluid gutter. */
export function Wrap({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("mx-auto w-full max-w-wrap px-gutter", className)}>{children}</div>;
}

/** A page section: a ground, the section rhythm, the wrap. `id` makes it a section-tab target. */
export function Section({ id, ground = "paper", label, className, children, flush }: { id?: string; ground?: Ground; label?: string; className?: string; children: ReactNode; flush?: "top" | "bottom" }) {
  return (
    <section id={id} aria-label={label} className={cx(GROUND[ground], "py-section", flush === "top" && "pt-0", flush === "bottom" && "pb-0", className)}>
      <Wrap>{children}</Wrap>
    </section>
  );
}

/**
 * A section's heading and lede, and an optional action. Centered (Hermelie's sections) or start-aligned with the
 * action at the right. The lede is body size, so a section of cards stays within three type styles.
 */
export function SectionHeader({ heading, lede, level = 2, align = "center", action, tone = "ink" }: { heading: string; lede?: string; level?: Level; align?: "center" | "start"; action?: { label: string; href: string }; tone?: "ink" | "paper" }) {
  const paper = tone === "paper";
  return (
    <header className={cx("flex flex-col gap-3", align === "center" ? "mx-auto max-w-3xl items-center text-center" : action && "md:flex-row md:items-end md:justify-between md:gap-12")}>
      <div className={cx("flex flex-col gap-3", align === "center" && "items-center")}>
        <Heading level={level} className={cx("text-heading", paper && "text-paper")}>{heading}</Heading>
        {lede ? <p className={cx("max-w-lede text-body", paper ? "text-azure-200" : "text-neutral-600")}>{lede}</p> : null}
      </div>
      {action && align === "start" ? (
        <ButtonLink href={action.href} icon="arrow" variant={paper ? "inverseOutline" : "secondary"} className="self-start md:self-auto">
          {action.label}
        </ButtonLink>
      ) : null}
    </header>
  );
}

/** Heading, content, and the closing button Hermelie puts under a list ("View all destinations"). */
export function Block({ id, heading, lede, ground, more, align = "center", children, level = 2 }: { id?: string; heading: string; lede?: string; ground?: Ground; more?: { label: string; href: string }; align?: "center" | "start"; children: ReactNode; level?: Level }) {
  return (
    <Section id={id} ground={ground}>
      <div className="flex flex-col gap-10 md:gap-12">
        <SectionHeader heading={heading} lede={lede} level={level} align={align} action={align === "start" ? more : undefined} />
        {children}
        {more && align === "center" ? (
          <div className="flex justify-center">
            <ButtonLink href={more.href} icon="arrow">
              {more.label}
            </ButtonLink>
          </div>
        ) : null}
      </div>
    </Section>
  );
}

/** A responsive grid of cards or tiles. Columns step up at md and lg. */
export function Grid({ cols = 3, children, className }: { cols?: 2 | 3 | 4; children: ReactNode; className?: string }) {
  const c = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "grid-cols-2 lg:grid-cols-4" }[cols];
  return <ul className={cx("grid gap-x-6 gap-y-10 md:gap-x-8 md:gap-y-12", cols === 4 ? "" : "grid-cols-1", c, className)}>{children}</ul>;
}
