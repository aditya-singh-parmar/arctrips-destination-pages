"use client";

import { TriangleAlert } from "lucide-react";
import { useId, useRef, useState, type ChangeEvent, type ComponentPropsWithRef } from "react";
import { formatCount } from "../lib/format";
import { inputClasses, type FieldSize } from "./inputStyles";

export type TextAreaProps = Omit<ComponentPropsWithRef<"textarea">, "style" | "className"> & {
  invalid?: boolean;
  /** Shows the character count below the field: "N of M characters" with maxLength, "N characters" with only minLength. */
  showCount?: boolean;
  /** `tall` raises the minimum height from 64px to 104px, whatever `rows` says, and pads 8px top and bottom, so a two-row box sits level with 44px fields. */
  size?: FieldSize;
  /** `composer` is the message box: one row that grows to 140px, 14px radius, 14px by 12px padding, 48px high in the host scope. `field` is the default form field. */
  variant?: "field" | "composer";
};

/** The count turns to a warning, and is announced once, within this many characters of the limit. */
const NEAR_LIMIT = 20;
/** A field of this many rows or more keeps the 64px floor; fewer rows are honoured as given. */
const FLOOR_ROWS = 3;

/** A multi-line input for answers longer than a sentence. It grows with its content. `variant="composer"` is the message box. Compose it inside FormField. */
export default function TextArea({ invalid = false, rows = 4, showCount = false, variant = "field", size = "default", maxLength, minLength, value, defaultValue, onChange, ...rest }: TextAreaProps) {
  const countId = useId();
  const counting = showCount && (maxLength !== undefined || minLength !== undefined);
  const [typed, setTyped] = useState(String(defaultValue ?? "").length);
  const length = value !== undefined ? String(value).length : typed;
  const remaining = maxLength === undefined ? Infinity : maxLength - length;
  const near = counting && remaining <= NEAR_LIMIT;
  const needed = minLength !== undefined ? Math.max(0, minLength - length) : 0;

  const wasNear = useRef(near);
  const [announcement, setAnnouncement] = useState("");

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    const next = event.target.value.length;
    setTyped(next);
    if (counting && maxLength !== undefined) {
      const left = maxLength - next;
      const nowNear = left <= NEAR_LIMIT;
      if (nowNear && !wasNear.current) setAnnouncement(`${formatCount(left, "character", "characters")} left`);
      if (!nowNear) setAnnouncement("");
      wasNear.current = nowNear;
    }
    onChange?.(event);
  }

  const describedBy = [rest["aria-describedby"], counting ? countId : ""].filter(Boolean).join(" ") || undefined;
  const composer = variant === "composer";
  const readOnly = Boolean(rest.readOnly) && !rest.disabled;
  const classes = composer
    ? [inputClasses(invalid, undefined, readOnly, "composer", "content", "composer"), "h-auto min-h-composer-h max-h-35 resize-none field-sizing-content"].join(" ")
    : [inputClasses(invalid, undefined, readOnly, "default", "content", size === "tall" ? "areaTall" : "area"), size === "tall" ? "min-h-26" : rows >= FLOOR_ROWS ? "min-h-16" : "", "h-auto leading-area md:leading-area-md resize-y field-grow read-only:resize-none"].filter(Boolean).join(" ");
  const countText = [
    maxLength !== undefined ? `${length} of ${maxLength} characters` : `${formatCount(length, "character", "characters")}`,
    needed > 0 ? `${needed} more needed` : "",
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="flex w-full flex-col gap-2">
      <textarea
        {...rest}
        rows={composer ? 1 : rows}
        maxLength={maxLength}
        minLength={minLength}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        className={classes}
      />
      {counting ? (
        <div className="flex">
          <p id={countId} className={`flex items-center gap-1 text-control tabular-nums ${near ? "text-warning-700" : "text-neutral-600"}`}>
            {near ? <TriangleAlert size={16} strokeWidth={2} aria-hidden="true" /> : null}
            {countText}
          </p>
          <span className="sr-only" aria-live="polite">
            {announcement}
          </span>
        </div>
      ) : null}
    </div>
  );
}
