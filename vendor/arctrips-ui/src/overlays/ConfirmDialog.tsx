"use client";

import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { Button, ButtonGroup } from "../buttons-and-links";
import Dialog, { type DialogSize } from "./Dialog";

export type ConfirmDialogProps = {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
  body: string;
  /** An explicit verb, never "OK" or "Yes". */
  confirmLabel: string;
  cancelLabel: string;
  tone?: "default" | "destructive";
  /** The confirm button shows its spinner, cancel is disabled and Escape is ignored. */
  loading?: boolean;
  /** Says what failed and that nothing changed. Drawn as an alert with a red border. */
  error?: string;
  /** Between the question and the buttons, for example a reason field. */
  children?: ReactNode;
  /** The panel width, as Dialog. Default `sm`. A confirmation that holds a field takes `wide`. */
  size?: DialogSize;
};

/** The safe choice, cancel, is the first button in the footer. */
function focusCancel(panel: HTMLElement): HTMLElement | null {
  return panel.querySelector<HTMLElement>("footer button");
}

export default function ConfirmDialog({
  open,
  onCancel,
  onConfirm,
  title,
  body,
  confirmLabel,
  cancelLabel,
  tone = "default",
  loading = false,
  error,
  children,
  size = "sm",
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      description={body}
      size={size}
      role="alertdialog"
      dismissible={!loading}
      initialFocus={focusCancel}
      footer={
        <ButtonGroup align="end">
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={tone === "destructive" ? "destructive" : "primary"} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </ButtonGroup>
      }
    >
      {error || children ? (
        <div className="flex flex-col gap-4">
          {children}
          {error ? (
            <p role="alert" className="flex items-start gap-2 rounded-card border border-error-600 bg-error-100 p-3 text-control text-error-700">
              <CircleAlert size={16} strokeWidth={2} aria-hidden="true" className="mt-1 shrink-0" />
              <span>{error}</span>
            </p>
          ) : null}
        </div>
      ) : null}
    </Dialog>
  );
}
