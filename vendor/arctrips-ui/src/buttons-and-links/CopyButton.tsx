"use client";

import { Check, CircleAlert, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Button from "./Button";
import IconButton from "./IconButton";

type Status = "idle" | "copied" | "error";

export type CopyButtonProps = {
  /** The text written to the clipboard. Keep it visible next to the button. */
  value: string;
  label?: string;
  copiedLabel?: string;
  variant?: "outline" | "secondary" | "ghost";
  size?: "sm" | "md";
  /** Whale's share control: a 44px outline circle, a 16px icon and the label for assistive tech only. */
  iconOnly?: boolean;
  /** Called after the text is on the clipboard, for example to raise a toast. */
  onCopied?: () => void;
  /** Called when the browser refuses. When set, the inline error is not drawn: the caller shows its own. */
  onError?: () => void;
  /** For example "Copy booking code ARC-8F42QK". Names the button for assistive tech. */
  ariaLabel?: string;
};

const resetAfterMs = 2000;

export default function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  variant = "outline",
  size = "sm",
  iconOnly = false,
  onCopied,
  onError,
  ariaLabel,
}: CopyButtonProps) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    if (timer.current) clearTimeout(timer.current);
    setStatus("idle");
    try {
      await navigator.clipboard.writeText(value);
      setStatus("copied");
      onCopied?.();
      timer.current = setTimeout(() => setStatus("idle"), resetAfterMs);
    } catch {
      setStatus("error");
      onError?.();
    }
  }

  const copied = status === "copied";
  const hidden = "invisible";

  const polite = (
    <span role="status" aria-live="polite" className="sr-only">
      {copied ? copiedLabel : ""}
    </span>
  );

  if (iconOnly) {
    return (
      <div className="inline-flex flex-col items-start gap-2">
        <IconButton
          icon={copied ? Check : Copy}
          label={ariaLabel ?? label}
          variant={variant}
          onClick={() => {
            void copy();
          }}
        />
        {polite}
        {status === "error" && !onError ? (
          <p role="alert" className="inline-flex items-center gap-2 text-control-sm text-error-700">
            <CircleAlert size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
            Could not copy. Select the text and copy it.
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col items-start gap-2">
      <Button
        variant={variant}
        size={size}
        iconStart={copied ? Check : Copy}
        ariaLabel={ariaLabel}
        onClick={() => {
          void copy();
        }}
      >
        {/* Both labels share one grid cell, so the wider one sets the width. */}
        <span className="inline-grid">
          <span className={["col-start-1 row-start-1 text-center", copied ? hidden : ""].filter(Boolean).join(" ")}>{label}</span>
          <span className={["col-start-1 row-start-1 text-center", copied ? "" : hidden].filter(Boolean).join(" ")}>{copiedLabel}</span>
        </span>
      </Button>
      {polite}
      {status === "error" && !onError ? (
        <p role="alert" className="inline-flex items-center gap-2 text-control-sm text-error-700">
          <CircleAlert size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
          Could not copy. Select the text and copy it.
        </p>
      ) : null}
    </div>
  );
}
