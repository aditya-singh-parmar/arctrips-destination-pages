"use client";

import { X } from "lucide-react";
import { useId, type ReactNode } from "react";
import { IconButton } from "../buttons-and-links";
import { useModal } from "./useModal";

export type DrawerSide = "right" | "left";

export type DrawerProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** One supporting line under the title. */
  description?: string;
  side?: DrawerSide;
  children: ReactNode;
  footer?: ReactNode;
  /** Draws a hairline under the header and above the footer. Default false. */
  divided?: boolean;
  /** `wide` is 400px, the width of a side panel in the host app. Default is 384px. Both stay at 75% of the screen on a phone. */
  size?: "default" | "wide";
  /** A muted count after the title, for example 4 for the rules in a set. */
  count?: number | string;
};

const widthClass = { default: "max-w-sm", wide: "max-w-100" } as const;

const sideClass: Record<DrawerSide, string> = {
  right: "ml-auto mr-0 border-l starting:open:translate-x-full",
  left: "mr-auto ml-0 border-r starting:open:-translate-x-full",
};

export default function Drawer({ open, onClose, title, description, side = "right", children, footer, divided = false, size = "default", count }: DrawerProps) {
  const titleId = useId();
  const descId = useId();
  const modal = useModal({ open, onClose });

  return (
    <dialog
      ref={modal.ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onCancel={modal.onCancel}
      onClose={modal.onNativeClose}
      onPointerDown={modal.onPointerDown}
      onClick={modal.onClick}
      className={[
        "my-0 h-full max-h-none w-3/4 border-neutral-150 bg-paper p-0 text-neutral-800 shadow-raise open:flex open:flex-col backdrop:bg-neutral-900/10 backdrop:backdrop-blur-xs",
        "transition duration-200 ease-arc",
        sideClass[side],
        widthClass[size],
      ].join(" ")}
    >
      <header className={`flex items-start justify-between gap-2 py-2 pr-2 pl-4 ${divided ? "border-b border-neutral-150" : ""}`}>
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id={titleId} className={`${description ? "pt-2" : "py-2"} text-panel-title text-heading ${count === undefined ? "" : "flex items-baseline gap-2"}`}>
            {title}
            {count === undefined ? null : <span className="text-hint">{count}</span>}
          </h2>
          {description ? (
            <p id={descId} className="pb-2 text-control text-neutral-600">
              {description}
            </p>
          ) : null}
        </div>
        <IconButton icon={X} label="Close" size="md" onClick={onClose} />
      </header>
      <div className="relative min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
      {footer ? <footer className={`p-4 ${divided ? "border-t border-neutral-150" : ""}`}>{footer}</footer> : null}
    </dialog>
  );
}
