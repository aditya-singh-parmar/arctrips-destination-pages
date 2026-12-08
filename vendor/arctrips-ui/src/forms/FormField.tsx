import { CircleAlert } from "lucide-react";
import { useId, type ReactNode } from "react";

/** What FormField hands to the control it wraps. */
export type FormFieldControl = {
  id: string;
  /** Space separated hint and error ids that exist, or undefined. */
  describedBy: string | undefined;
  invalid: boolean;
  required: boolean;
};

export type FormFieldProps = {
  label: string;
  /** One line under the control, above the error. */
  hint?: string;
  /** The message in words. Its presence marks the control invalid and turns the label red. */
  error?: string;
  /** Sets aria-required on the control. Required fields are not marked in the label. */
  required?: boolean;
  /** Adds a separate "Optional" word after the label. */
  optional?: boolean;
  /** Renders a fieldset and legend, for RadioGroup, ChoiceCardGroup and checkbox lists. */
  group?: boolean;
  /** The legend size when group is set: "body" 17px (default) or "label" 14px. */
  legendSize?: "body" | "label";
  /** A fixed id, so an ErrorSummary link can point at the field. Generated when left out. */
  id?: string;
  children: (field: FormFieldControl) => ReactNode;
};

const labelClass = "text-control font-medium";
const legendClass = { body: "text-body font-medium", label: labelClass } as const;

/**
 * The wrapper every control sits in: label, the control, an optional hint and the
 * error, wired together by ids. Server compatible.
 */
export default function FormField({ label, hint, error, required = false, optional = false, group = false, legendSize = "body", id, children }: FormFieldProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const describedBy = [hint ? hintId : "", error ? errorId : ""].filter(Boolean).join(" ") || undefined;
  const tone = error ? "text-error-600" : "text-heading";

  const labelText = (
    <>
      {label}
      {optional ? <span className="ml-2 text-control font-normal text-neutral-600">Optional</span> : null}
    </>
  );

  const body = (
    <>
      {children({ id: fieldId, describedBy, invalid: Boolean(error), required })}
      {hint ? (
        <p id={hintId} className="text-control text-neutral-600">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="flex items-start gap-2 pt-1 text-control font-medium text-error-600">
          <CircleAlert size={16} strokeWidth={2} aria-hidden="true" className="mt-px shrink-0" />
          <span>
            <span className="sr-only">Error: </span>
            {error}
          </span>
        </p>
      ) : null}
    </>
  );

  if (group) {
    return (
      <fieldset id={fieldId} className="min-w-0">
        <legend className={`${legendClass[legendSize]} ${tone} mb-2 p-0`}>{labelText}</legend>
        <div className="flex flex-col gap-2">{body}</div>
      </fieldset>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={fieldId} className={`${labelClass} ${tone}`}>
        {labelText}
      </label>
      {body}
    </div>
  );
}
