import { Check } from "lucide-react";
import { useId } from "react";
import { choiceBox, choiceInvalid } from "./inputStyles";

export type RadioOption = { value: string; label: string; description?: string; disabled?: boolean };

export type RadioGroupProps = {
  /** Shared by every radio, so the browser treats them as one group. */
  name: string;
  /** Two to seven options. */
  options: readonly RadioOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  orientation?: "vertical" | "horizontal";
  /** `default` is a radio and a label. `chips` draws each option as a 44px pill that fills azure and shows a check when chosen. Descriptions are not shown on chips, and orientation does not apply. */
  variant?: "default" | "chips";
  invalid?: boolean;
  /** Ids of the hint or error text from FormField. */
  describedBy?: string;
};

function boxClass(invalid: boolean): string {
  return [choiceBox.replace("size-4", "size-choice"), "rounded-full checked:border-azure-600 checked:bg-choice-on-ground checked:ring-1 checked:ring-azure-600 checked:ring-inset", invalid ? choiceInvalid : ""].filter(Boolean).join(" ");
}

/** Mutually exclusive answers as native radios. Wrap it in FormField group. Server compatible. */
export default function RadioGroup({ name, options, value, defaultValue, onChange, orientation = "vertical", variant = "default", invalid = false, describedBy }: RadioGroupProps) {
  const uid = useId();
  const controlled = value !== undefined;
  if (variant === "chips") {
    return (
      <div role="radiogroup" aria-describedby={describedBy} className="flex flex-wrap gap-2">
        {options.map((o) => {
          const disabled = Boolean(o.disabled);
          return (
            <label
              key={o.value}
              className={[
                "group relative inline-flex min-h-tap items-center gap-2 rounded-full px-4 text-control font-medium whitespace-nowrap text-neutral-900 transition-colors duration-150 ease-arc",
                invalid ? "bg-error-100 ring-1 ring-error-600 ring-inset" : "bg-paper ring-1 ring-neutral-200 ring-inset",
                disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-azure-100 hover:ring-azure-300",
                "has-checked:bg-azure-100 has-checked:text-azure-800 has-checked:ring-2 has-checked:ring-azure-600 has-focus-visible:ring-2 has-focus-visible:ring-azure-600 has-focus-visible:outline-3 has-focus-visible:outline-azure-600/50",
              ].join(" ")}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={controlled ? value === o.value : undefined}
                defaultChecked={!controlled && defaultValue !== undefined ? defaultValue === o.value : undefined}
                disabled={disabled}
                aria-invalid={invalid ? true : undefined}
                onChange={onChange ? () => onChange(o.value) : undefined}
                className="absolute inset-0 size-full cursor-pointer appearance-none rounded-full opacity-0 outline-none disabled:cursor-not-allowed"
              />
              <Check size={16} strokeWidth={2} aria-hidden="true" className="hidden shrink-0 group-has-checked:block" />
              {o.label}
            </label>
          );
        })}
      </div>
    );
  }
  return (
    <div
      role="radiogroup"
      aria-describedby={describedBy}
      className={orientation === "horizontal" ? "flex flex-wrap gap-x-6" : "flex flex-col"}
    >
      {options.map((o) => {
        const descriptionId = `${uid}-${o.value}-description`;
        const disabled = Boolean(o.disabled);
        return (
          <label key={o.value} className={`flex min-h-tap items-start gap-3 py-3 ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}>
            <span className="flex h-5 shrink-0 items-center">
              <span className="relative inline-flex size-choice">
                <input
                  type="radio"
                  name={name}
                  value={o.value}
                  checked={controlled ? value === o.value : undefined}
                  defaultChecked={!controlled && defaultValue !== undefined ? defaultValue === o.value : undefined}
                  disabled={disabled}
                  aria-invalid={invalid ? true : undefined}
                  aria-describedby={o.description ? descriptionId : undefined}
                  onChange={onChange ? () => onChange(o.value) : undefined}
                  className={boxClass(invalid)}
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 m-auto size-choice-dot rounded-full bg-choice-on-dot opacity-0 transition-opacity duration-150 ease-arc peer-checked:opacity-100`}
                />
              </span>
            </span>
            <span className="flex min-w-0 flex-col">
              <span className={`text-control font-medium ${disabled ? "text-neutral-600 opacity-50" : "text-neutral-900"}`}>{o.label}</span>
              {o.description ? (
                <span id={descriptionId} className={`text-control text-neutral-600 ${disabled ? "opacity-50" : ""}`}>
                  {o.description}
                </span>
              ) : null}
            </span>
          </label>
        );
      })}
    </div>
  );
}
