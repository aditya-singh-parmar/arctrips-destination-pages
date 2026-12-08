"use client";

import { Check, Minus } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { choiceBox, choiceInvalid } from "./inputStyles";

export type CheckboxProps = {
  label: ReactNode;
  description?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  /** The dash state, for a "select all" whose children are partly checked. */
  indeterminate?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  invalid?: boolean;
  name?: string;
  value?: string;
  /** For an ErrorSummary link or a label of your own. */
  id?: string;
  /** Ids of the hint or error text that describe this checkbox. */
  describedBy?: string;
};

function boxClass({ invalid, indeterminate }: { invalid: boolean; indeterminate: boolean }): string {
  const filled = indeterminate ? "border-azure-600 bg-azure-600" : "checked:border-azure-600 checked:bg-azure-600";
  return [choiceBox, "rounded-choice", filled, invalid ? choiceInvalid : ""].filter(Boolean).join(" ");
}

const iconClass = "pointer-events-none absolute inset-0 m-auto text-paper";

/** One yes or no choice with a clickable label. */
export default function Checkbox({
  label,
  description,
  checked,
  defaultChecked,
  indeterminate = false,
  onChange,
  disabled = false,
  invalid = false,
  name,
  value,
  id,
  describedBy,
}: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);
  const descriptionId = useId();

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate, checked]);

  const describes = [describedBy, description ? descriptionId : ""].filter(Boolean).join(" ") || undefined;

  return (
    <label className={`flex min-h-tap items-start gap-3 py-3 ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}>
      <span className="flex h-5 shrink-0 items-center">
        <span className="relative inline-flex size-4">
          <input
            ref={ref}
            id={id}
            type="checkbox"
            name={name}
            value={value}
            checked={checked}
            defaultChecked={checked === undefined ? defaultChecked : undefined}
            disabled={disabled}
            aria-invalid={invalid ? true : undefined}
            aria-checked={indeterminate ? "mixed" : undefined}
            aria-describedby={describes}
            onChange={(event) => onChange?.(event.target.checked)}
            className={boxClass({ invalid, indeterminate })}
          />
          {indeterminate ? (
            <Minus size={14} strokeWidth={2} aria-hidden="true" className={iconClass} />
          ) : (
            <Check size={14} strokeWidth={2} aria-hidden="true" className={`${iconClass} opacity-0 peer-checked:opacity-100`} />
          )}
        </span>
      </span>
      <span className="flex min-w-0 flex-col">
        <span className={`text-control font-medium ${disabled ? "text-neutral-600 opacity-50" : "text-neutral-900"}`}>{label}</span>
        {description ? (
          <span id={descriptionId} className={`text-control text-neutral-600 ${disabled ? "opacity-50" : ""}`}>
            {description}
          </span>
        ) : null}
      </span>
    </label>
  );
}
