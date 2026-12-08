import type { LucideIcon } from "lucide-react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { controlHeight, inputClasses, pillHeight, type InputPreview } from "./inputStyles";

export type TextFieldProps = Omit<ComponentPropsWithRef<"input">, "size" | "style" | "className"> & {
  invalid?: boolean;
  /** An icon at the left edge, at 16px. */
  leadingIcon?: LucideIcon;
  /** Text inside the right edge, for example "CAD". */
  suffix?: string;
  /** An action inside the right edge, for example a ghost Button that shows a password. It takes clicks. */
  trailing?: ReactNode;
  /** Freezes focus so a docs page can show it. Leave it out in product UI. */
  preview?: InputPreview;
  /** `pill` is fully round, 16px sides, 42px at the left with an icon, 44px tall: the search on a host tab row. Default `box`. */
  shape?: "box" | "pill";
  /** `tall` keeps the field 44px at every width (the default drops to 36px from md). `amount` is the large money field: 88px tall, a 30px weight 700 value, room for a prefix and a suffix. Default `default`. */
  size?: "default" | "tall" | "amount";
  /** Text inside the left edge, for example "$". At the amount size it takes the value's size and weight. */
  prefix?: string;
};

const typeDefaults = {
  email: { autoComplete: "email", inputMode: "email" },
  tel: { autoComplete: "tel", inputMode: "tel" },
} as const;

/** A single line input. Compose it inside FormField. Server compatible. */
export default function TextField({ type = "text", invalid = false, leadingIcon: LeadingIcon, suffix, trailing, autoComplete, inputMode, preview, shape = "box", size = "default", prefix, ...rest }: TextFieldProps) {
  const defaults = type === "email" || type === "tel" ? typeDefaults[type as "email" | "tel"] : undefined;
  const pill = shape === "pill";
  const amount = size === "amount";
  const classes = amount
    ? [inputClasses(invalid, preview, Boolean(rest.readOnly) && !rest.disabled, "default", "content", "amount"), "h-22", prefix ? "pl-amount-x" : "", suffix ? "pr-amount-suffix" : ""].filter(Boolean).join(" ")
    : [inputClasses(invalid, preview, Boolean(rest.readOnly) && !rest.disabled, pill ? "pill" : "default"), pill || size === "tall" ? pillHeight : controlHeight, LeadingIcon ? (pill ? "pl-pill-icon" : "pl-input-icon") : "", prefix ? "pl-8" : "", trailing ? "pr-24" : suffix ? "pr-16" : ""].filter(Boolean).join(" ");
  return (
    <div className="relative w-full">
      {LeadingIcon ? (
        <span className={`pointer-events-none absolute inset-y-0 ${pill ? "left-pill-icon-x" : "left-input-icon-x"} flex items-center text-neutral-600`}>
          <LeadingIcon size={16} strokeWidth={2} aria-hidden="true" />
        </span>
      ) : null}
      {prefix ? (
        <span className={`pointer-events-none absolute inset-y-0 ${amount ? "left-4 text-amount text-neutral-600" : "left-3 text-control text-neutral-600"} flex items-center`}>{prefix}</span>
      ) : null}
      <input
        {...rest}
        type={type}
        autoComplete={autoComplete ?? defaults?.autoComplete}
        inputMode={inputMode ?? defaults?.inputMode}
        aria-invalid={invalid ? true : undefined}
        className={classes}
      />
      {suffix ? <span className={`pointer-events-none absolute inset-y-0 ${amount ? "right-4 font-medium" : "right-3"} flex items-center text-control text-neutral-600`}>{suffix}</span> : null}
      {trailing ? <span className="absolute inset-y-0 right-1 flex items-center">{trailing}</span> : null}
    </div>
  );
}
