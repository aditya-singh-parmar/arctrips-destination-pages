"use client";

import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";

export type CodeInputProps = {
  /** Shared by the one hidden field that submits the whole code. */
  name?: string;
  /** The number of cells. Six for a verification code. */
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Called once every cell is filled. */
  onComplete?: (value: string) => void;
  invalid?: boolean;
  disabled?: boolean;
  /** Shows a code that was sent, for example a door code. The cells cannot be edited. */
  readOnly?: boolean;
  /** Put on the first cell, so a FormField label or an ErrorSummary link reaches the group. */
  id?: string;
  /** Ids of the hint or error text from FormField. */
  describedBy?: string;
  /** Names the group when no FormField legend does. */
  label?: string;
};

const cellBase =
  "-ml-px size-11 border border-neutral-200 bg-paper text-center text-body tabular-nums text-neutral-900 transition-colors duration-150 ease-arc first:ml-0 first:rounded-l-card last:rounded-r-card md:size-9 md:text-control focus-visible:z-10 focus-visible:border-azure-600 focus-visible:ring-3 focus-visible:ring-azure-600/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:border-neutral-150 disabled:bg-neutral-50 disabled:text-neutral-600 read-only:bg-neutral-50";
const cellInvalid = "z-10 border-error-600 bg-error-100 ring-3 ring-error-600/25 focus-visible:ring-error-600/40";

/** A one-time code as separate cells that behave as one field: typing moves on, backspace moves back, paste fills them all. */
export default function CodeInput({ name, length = 6, value, defaultValue, onChange, onComplete, invalid = false, disabled = false, readOnly = false, id, describedBy, label }: CodeInputProps) {
  const [inner, setInner] = useState((defaultValue ?? "").replace(/\D/g, "").slice(0, length));
  const current = (value ?? inner).replace(/\D/g, "").slice(0, length);
  const cells = useRef<(HTMLInputElement | null)[]>([]);
  const slots = Array.from({ length }, (_, i) => i);

  function commit(next: string) {
    const clean = next.replace(/\D/g, "").slice(0, length);
    if (value === undefined) setInner(clean);
    onChange?.(clean);
    if (clean.length === length) onComplete?.(clean);
  }

  const focusCell = (i: number) => cells.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  function onInput(i: number, raw: string) {
    const digits = raw.replace(/\D/g, "");
    if (!digits) return;
    if (digits.length > 1) {
      commit(current.slice(0, i) + digits);
      focusCell(Math.min(length - 1, i + digits.length));
      return;
    }
    commit(current.slice(0, i) + digits + current.slice(i + 1));
    focusCell(i + 1);
  }

  function onKeyDown(i: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace") {
      event.preventDefault();
      if (current[i]) commit(current.slice(0, i) + current.slice(i + 1));
      else if (i > 0) {
        commit(current.slice(0, i - 1) + current.slice(i));
        focusCell(i - 1);
      }
    } else if (event.key === "Delete") {
      event.preventDefault();
      if (current[i]) commit(current.slice(0, i) + current.slice(i + 1));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusCell(i - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusCell(Math.min(i + 1, current.length));
    }
  }

  function onPaste(i: number, event: ClipboardEvent<HTMLInputElement>) {
    const digits = event.clipboardData.getData("text").replace(/\D/g, "");
    if (!digits) return;
    event.preventDefault();
    commit(current.slice(0, i) + digits);
    focusCell(Math.min(length - 1, i + digits.length));
  }

  return (
    <>
    <div role="group" aria-label={label} aria-describedby={describedBy} className="inline-flex">
      {slots.map((i) => (
        <input
          key={i}
          ref={(el) => {
            cells.current[i] = el;
          }}
          id={i === 0 ? id : undefined}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={length}
          value={current[i] ?? ""}
          disabled={disabled}
          readOnly={readOnly}
          aria-label={`Digit ${i + 1} of ${length}`}
          aria-invalid={invalid ? true : undefined}
          onChange={(event) => onInput(i, event.target.value)}
          onKeyDown={(event) => onKeyDown(i, event)}
          onPaste={(event) => onPaste(i, event)}
          onFocus={(event) => {
            // Cells fill left to right: a click on a later empty cell lands on the first empty one.
            if (i > current.length) focusCell(current.length);
            else event.target.select();
          }}
          className={`${cellBase} ${invalid ? cellInvalid : ""}`}
        />
      ))}
    </div>
    {/* Outside the group, so the first and last cells keep their rounded ends. */}
    {name ? <input type="hidden" name={name} value={current} /> : null}
    </>
  );
}
