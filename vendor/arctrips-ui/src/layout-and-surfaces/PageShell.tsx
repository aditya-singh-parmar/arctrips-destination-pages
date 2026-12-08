import type { ElementType, ReactNode } from "react";
import Container from "./Container";

export type PageShellProps = {
  children: ReactNode;
  /** The site header, outside the content column. */
  header?: ReactNode;
  /** The site footer, outside the content column. */
  footer?: ReactNode;
  /** The hero h1 of the page, set as a Whale page header (hero h1, then `lede`, then `actions`, in a 768px column; typed here rather than imported, because a wave 1 category does not import another). */
  title?: string;
  lede?: string;
  actions?: ReactNode;
  /** The id of the h1, for aria-labelledby on the main region. */
  titleId?: string;
  /** `wrap` is the 1200px column. `measure` is the 768px reading column. */
  width?: "wrap" | "measure";
  /** The id skip links point at. Whale uses "content". */
  mainId?: string;
  /** `div` drops the main landmark and the h1, for a specimen inside a page that has its own. */
  as?: "main" | "div";
};

/**
 * The page frame every product route uses: a header, one main region, a footer.
 * The main region pads 32px above on a phone and 48px from 768px, spaces its
 * children 48px apart and takes focus for a skip link. Server component.
 */
export default function PageShell({ children, header, footer, title, lede, actions, titleId, width = "wrap", mainId = "content", as = "main" }: PageShellProps) {
  const Main: ElementType = as;
  const Title: ElementType = as === "main" ? "h1" : "p";
  return (
    <>
      {header}
      <Main id={mainId} tabIndex={-1} aria-labelledby={as === "main" && title ? titleId : undefined} className="outline-none">
        <Container width={width} className="flex flex-col gap-12 py-8 md:py-12">
          {title ? (
            <header className="flex max-w-3xl flex-col gap-8">
              <div className="flex flex-col gap-3">
                <Title id={titleId} className="text-hero text-neutral-900">
                  {title}
                </Title>
                {lede ? <p className="max-w-3xl text-lede text-neutral-600">{lede}</p> : null}
              </div>
              {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
            </header>
          ) : null}
          {children}
        </Container>
      </Main>
      {footer}
    </>
  );
}
