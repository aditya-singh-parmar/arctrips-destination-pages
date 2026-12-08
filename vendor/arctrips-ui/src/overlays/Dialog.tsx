"use client";

import { X } from "lucide-react";
import { useId, useRef, type ReactNode } from "react";
import { IconButton } from "../buttons-and-links";
import { focusableIn } from "./trigger";
import { useModal } from "./useModal";

/** sm 384px, md 512px (480px in the host scope), wide 520px, form 560px, lg 672px (580px in the host scope), reader 680px, xl the 1200px wrap. */
export type DialogSize = "sm" | "md" | "wide" | "form" | "lg" | "reader" | "xl";

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
  /** A full-bleed band at the bottom of the panel. Normally a ButtonGroup with align="end". */
  footer?: ReactNode;
  size?: DialogSize;
  /** `alertdialog` is for ConfirmDialog: a message that needs an answer. */
  role?: "dialog" | "alertdialog";
  /** False while a task runs: Escape, the backdrop and the close button do nothing. */
  dismissible?: boolean;
  /** Picks the element that takes focus on open. Defaults to the first focusable element in the body, then the close button. `"panel"` opens with the panel itself focused and no control highlighted, for a dialog that reads before it asks. */
  initialFocus?: ((panel: HTMLElement) => HTMLElement | null) | "panel";
  /** A muted count after the title, for example 12 for the people in a thread. */
  count?: number | string;
  /** `paper` draws the close button on a paper ground with 6px sides, as the host message dialogs do. Default `ghost`. */
  closeVariant?: "ghost" | "paper";
  /** Below 640px the dialog becomes a bottom sheet: full width, flat bottom edge, a grab handle, and it slides up from the bottom. From 640px it is the centred dialog it always was. Default false. */
  mobileSheet?: boolean;
  /** Something before the title, for example the Avatar of the person the dialog is about. It sits left of the title and the description, 16px away, and is centred on them. Decorative: the title already names it. */
  leading?: ReactNode;
};

/** The dialog box is the panel plus a 16px gutter on each side, so the panel itself is 384, 512 and 672px. form is a 560px panel with 24px padding, for a short form. xl is the 1200px wrap, for a gallery. */
const sizeClass: Record<DialogSize, string> = {
  sm: "max-w-104",
  md: "max-w-dialog-md",
  wide: "max-w-dialog-wide",
  form: "max-w-148",
  lg: "max-w-dialog-lg",
  reader: "max-w-dialog-reader",
  xl: "max-w-308",
};

/** sm is a 16px panel with 16px gaps. The rest are 24px panels with 24px gaps. */
const panelClass: Record<DialogSize, string> = {
  sm: "gap-4 p-4",
  md: "gap-6 p-6",
  wide: "gap-6 p-6",
  form: "gap-6 p-6",
  lg: "gap-6 p-6",
  reader: "gap-6 p-6",
  xl: "gap-6 p-6",
};

/** The footer padding reads --spacing-dialog-footer: 16px, 24px in the host scope. The sm panel keeps 16px. */
const footerPad: Record<DialogSize, string> = {
  sm: "p-4",
  md: "p-dialog-footer",
  wide: "p-dialog-footer",
  form: "p-dialog-footer",
  lg: "p-dialog-footer",
  reader: "p-dialog-footer",
  xl: "p-dialog-footer",
};

const footerBleed: Record<DialogSize, string> = {
  sm: "-mx-4 -mb-4",
  md: "-mx-6 -mb-6",
  wide: "-mx-6 -mb-6",
  form: "-mx-6 -mb-6",
  lg: "-mx-6 -mb-6",
  reader: "-mx-6 -mb-6",
  xl: "-mx-6 -mb-6",
};

const closeClass: Record<DialogSize, string> = {
  sm: "top-2 right-2",
  md: "top-dialog-close right-dialog-close",
  wide: "top-dialog-close right-dialog-close",
  form: "top-dialog-close right-dialog-close",
  lg: "top-dialog-close right-dialog-close",
  reader: "top-dialog-close right-dialog-close",
  xl: "top-dialog-close right-dialog-close",
};

export default function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  role = "dialog",
  dismissible = true,
  initialFocus,
  count,
  closeVariant = "ghost",
  mobileSheet = false,
  leading,
}: DialogProps) {
  const titleId = useId();
  const descId = useId();
  const body = useRef<HTMLDivElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);

  const modal = useModal({
    open,
    onClose,
    dismissible,
    initialFocus: (root) => {
      if (initialFocus === "panel") return panel.current;
      if (initialFocus) return initialFocus(root);
      return focusableIn(body.current)[0] ?? null;
    },
  });

  return (
    <dialog
      ref={modal.ref}
      role="none"
      onCancel={modal.onCancel}
      onClose={modal.onNativeClose}
      onPointerDown={modal.onPointerDown}
      onClick={modal.onClick}
      className={[
        "m-auto max-h-screen w-full overflow-visible bg-transparent p-4 open:flex open:flex-col backdrop:bg-neutral-900/10 backdrop:backdrop-blur-xs",
        "transition duration-100 ease-arc starting:open:scale-95 starting:open:opacity-0",
        sizeClass[size],
        mobileSheet ? "max-sm:mt-auto max-sm:mb-0 max-sm:max-w-none max-sm:p-0 max-sm:starting:open:translate-y-full max-sm:starting:open:scale-100 max-sm:starting:open:opacity-100" : "",
      ].join(" ")}
    >
      <div
        ref={panel}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={initialFocus === "panel" ? -1 : undefined}
        className={`relative flex min-h-0 flex-col overflow-hidden rounded-card bg-paper text-neutral-800 shadow-raise ring-1 ring-neutral-900/10 focus:outline-none ${panelClass[size]} ${mobileSheet ? "max-sm:rounded-b-none" : ""}`}
      >
        {mobileSheet ? <div aria-hidden="true" className="absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-neutral-200 sm:hidden" /> : null}
        <header className={["flex pr-12", leading ? "items-center gap-4" : `flex-col gap-1 ${description ? "" : "-mt-2 min-h-tap justify-center"}`].join(" ")}>
          {leading ? <span className="inline-flex shrink-0">{leading}</span> : null}
          <div className={leading ? "flex min-w-0 flex-col gap-1" : "contents"}>
            <h2 id={titleId} className={count === undefined ? "text-dialog-title text-heading" : "flex items-baseline gap-2 text-dialog-title text-heading"}>
              {title}
              {count === undefined ? null : <span className="text-hint">{count}</span>}
            </h2>
            {description ? (
              <p id={descId} className="text-control text-neutral-600">
                {description}
              </p>
            ) : null}
          </div>
        </header>
        <div className={`absolute ${closeClass[size]}`}>
          <IconButton icon={X} label="Close" variant={closeVariant} size="md" onClick={onClose} disabled={!dismissible} />
        </div>
        {children ? (
          <div ref={body} className="relative -m-1 min-h-0 flex-1 overflow-y-auto p-1">
            {children}
          </div>
        ) : null}
        {footer ? <footer className={`border-t border-footer-line bg-footer-ground/50 ${footerPad[size]} ${footerBleed[size]}`}>{footer}</footer> : null}
      </div>
    </dialog>
  );
}
