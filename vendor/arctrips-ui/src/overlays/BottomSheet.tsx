"use client";

import { X } from "lucide-react";
import { useId, type ReactNode } from "react";
import { IconButton } from "../buttons-and-links";
import { useModal } from "./useModal";

export type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** For example a ghost "Clear all" and a primary "Show 12 stays" in a ButtonGroup with stack="never" and align="between". Drawn as a full-bleed band. */
  footer?: ReactNode;
  /** The footer children share one row at equal width, for two buttons that each take half. Default false. */
  footerFill?: boolean;
  /** A muted count after the title, for example 4 for the reviews in a filter. */
  count?: number | string;
};

export default function BottomSheet({ open, onClose, title, children, footer, footerFill = false, count }: BottomSheetProps) {
  const titleId = useId();
  const modal = useModal({ open, onClose });

  return (
    <dialog
      ref={modal.ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onCancel={modal.onCancel}
      onClose={modal.onNativeClose}
      onPointerDown={modal.onPointerDown}
      onClick={modal.onClick}
      className={[
        "mt-auto mb-0 max-h-screen w-full max-w-none overflow-hidden rounded-t-card bg-paper p-0 text-neutral-800 shadow-raise ring-1 ring-neutral-900/10 open:flex open:flex-col backdrop:bg-neutral-900/10 backdrop:backdrop-blur-xs",
        "md:m-auto md:max-w-lg md:rounded-card",
        "transition duration-200 ease-arc starting:open:translate-y-full md:starting:open:translate-y-0 md:starting:open:scale-95 md:starting:open:opacity-0",
      ].join(" ")}
    >
      <div aria-hidden="true" className="mx-auto mt-3 h-1 w-12 shrink-0 rounded-full bg-neutral-300 md:hidden" />
      <header className="flex items-start justify-between gap-2 py-2 pr-2 pl-4">
        <h2 id={titleId} className={`py-2 text-panel-title text-heading ${count === undefined ? "" : "flex items-baseline gap-2"}`}>
          {title}
          {count === undefined ? null : <span className="text-hint">{count}</span>}
        </h2>
        <IconButton icon={X} label="Close" size="md" onClick={onClose} />
      </header>
      <div className="relative min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
      {footer ? <footer className={`border-t border-neutral-150 bg-footer-ground/50 p-4 ${footerFill ? "flex gap-2 *:min-w-0 *:flex-1" : ""}`}>{footer}</footer> : null}
    </dialog>
  );
}
