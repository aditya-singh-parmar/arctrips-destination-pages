"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState, type ChangeEvent, type ComponentPropsWithRef, type KeyboardEvent } from "react";
import { controlHeight, inputClasses, pillHeight, type FieldSize, type InputInk, type InputShape } from "./inputStyles";

export type SelectOption = { value: string; label: string; disabled?: boolean };

export type SelectProps = Omit<ComponentPropsWithRef<"select">, "style" | "size" | "className" | "multiple" | "children"> & {
  options: readonly SelectOption[];
  /** A first, unselectable option shown when nothing is chosen, for example "Choose a place". */
  emptyOption?: string;
  invalid?: boolean;
  /** Renders the browser's own select, styled as the trigger. Use it where the native picker is the better control. */
  native?: boolean;
  /** `tall` keeps the field 44px at every width. Default is 44px below md and 36px from md. */
  size?: FieldSize;
  /** `pill` is fully round, 16px left and 40px right, weight 400, 44px tall: the sort on a host tab row. Default `box`. */
  shape?: "box" | "pill";
  /** `longest-option` sizes the control to its longest option, like a native select, instead of filling its parent. Default `fill`. */
  fit?: "fill" | "longest-option";
  /** The colour of the value. `heading` is navy in the host scope; `content` is the text ink of the scope (neutral-800 in the host scope). Default: `heading` for the box, `content` for the pill. */
  ink?: InputInk;
};

/** The trigger reads its right padding from the same token as the native select: the chevron sits over it, 8px from the edge (the trigger 9px, past its border; 11px for both in the host scope). */
const triggerExtra = "flex items-center text-left cursor-pointer disabled:cursor-not-allowed disabled:opacity-100";

/**
 * A trigger and a listbox popup, keyboard per the WAI-ARIA select-only combobox
 * pattern. A hidden native select carries the name, the value and the change
 * event, so it submits and reports like any select. Compose it inside FormField.
 */
export default function Select({ options, emptyOption, invalid = false, native = false, shape = "box", size = "default", fit = "fill", ink, value, defaultValue, disabled, id, name, onChange, "aria-describedby": describedBy, "aria-required": ariaRequired, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, ...rest }: SelectProps) {
  const uid = useId();
  const listId = `${uid}-list`;
  const [inner, setInner] = useState(String(defaultValue ?? ""));
  const current = value !== undefined ? String(value) : inner;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const listRef = useRef<HTMLUListElement>(null);

  const selected = options.find((o) => o.value === current);
  const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  useEffect(() => {
    if (open && active >= 0) listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setInner(event.target.value);
    onChange?.(event);
  };

  const pill = shape === "pill";
  const inputShape: InputShape = pill ? "pill" : "default";
  // The pill reads the field ink at weight 400. The box reads the heading ink at the scope's select weight.
  const valueInk: InputInk = ink ?? (pill ? "content" : "heading");
  const looks = pill ? "pr-pill-select font-normal" : "pr-select-x font-select";
  const height = pill || size === "tall" ? pillHeight : controlHeight;
  const width = fit === "longest-option" ? "w-fit max-w-full" : "w-full";
  const chevronRight = pill ? "right-pill-chevron" : null;

  if (native) {
    const unset = value === undefined && defaultValue === undefined;
    return (
      <div className={`relative ${width}`}>
        <select
          {...rest}
          id={id}
          name={name}
          disabled={disabled}
          value={value}
          defaultValue={unset && emptyOption ? "" : defaultValue}
          onChange={onChange}
          aria-invalid={invalid ? true : undefined}
          aria-describedby={describedBy}
          aria-required={ariaRequired}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          className={[inputClasses(invalid, undefined, false, inputShape, valueInk), height, "appearance-none", looks].join(" ")}
        >
          {emptyOption ? (
            <option value="" disabled>
              {emptyOption}
            </option>
          ) : null}
          {options.map((o) => (
            <option key={o.value} value={o.value} disabled={o.disabled}>
              {o.label}
            </option>
          ))}
        </select>
        <span className={`pointer-events-none absolute inset-y-0 ${chevronRight ?? "right-select-chevron"} flex items-center text-neutral-600`}>
          <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
        </span>
      </div>
    );
  }

  function choose(index: number) {
    const option = options[index];
    if (!option || option.disabled) return;
    setOpen(false);
    if (option.value === current) return;
    const select = root.current?.querySelector("select");
    if (!select) return;
    // Set the value the way a user would and let the change event bubble, so onChange gets a real event.
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set;
    setter?.call(select, option.value);
    select.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function show(from: number) {
    setActive(from);
    setOpen(true);
  }

  function step(delta: 1 | -1) {
    if (enabled.length === 0) return;
    const pos = enabled.indexOf(active);
    const next = pos === -1 ? (delta === 1 ? 0 : enabled.length - 1) : Math.min(enabled.length - 1, Math.max(0, pos + delta));
    setActive(enabled[next]);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const key = event.key;
    const selectedIndex = options.findIndex((o) => o.value === current);
    if (!open) {
      if (key === "ArrowDown" || key === "ArrowUp" || key === "Enter" || key === " ") {
        event.preventDefault();
        show(selectedIndex >= 0 ? selectedIndex : (enabled[0] ?? -1));
        return;
      }
    } else if (key === "ArrowDown") {
      event.preventDefault();
      step(1);
      return;
    } else if (key === "ArrowUp") {
      event.preventDefault();
      step(-1);
      return;
    } else if (key === "Home") {
      event.preventDefault();
      setActive(enabled[0] ?? -1);
      return;
    } else if (key === "End") {
      event.preventDefault();
      setActive(enabled[enabled.length - 1] ?? -1);
      return;
    } else if (key === "Enter" || key === " ") {
      event.preventDefault();
      choose(active);
      return;
    } else if (key === "Escape") {
      event.preventDefault();
      setOpen(false);
      return;
    } else if (key === "Tab") {
      setOpen(false);
      return;
    }
    // Type ahead: letters typed in quick succession jump to the matching label.
    if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && key !== " ") {
      const now = Date.now();
      typed.current.text = now - typed.current.at > 600 ? key : typed.current.text + key;
      typed.current.at = now;
      const needle = typed.current.text.toLowerCase();
      const hit = enabled.find((i) => options[i].label.toLowerCase().startsWith(needle));
      if (hit !== undefined) {
        if (open) setActive(hit);
        else show(hit);
      }
    }
  }

  const triggerClasses = [inputClasses(invalid, undefined, false, inputShape, valueInk), height, triggerExtra, looks].join(" ");

  return (
    <div ref={root} className={`relative ${width}`}>
      <button
        type="button"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? `${uid}-option-${active}` : undefined}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        aria-required={ariaRequired}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show(options.findIndex((o) => o.value === current)))}
        onKeyDown={onKeyDown}
        className={triggerClasses}
      >
        <span className="grid min-w-0 flex-1">
          <span className={`col-start-1 row-start-1 min-w-0 truncate ${selected ? "" : "text-neutral-600"}`}>{selected ? selected.label : (emptyOption ?? "")}</span>
          {fit === "longest-option"
            ? [...(emptyOption ? [emptyOption] : []), ...options.map((o) => o.label)].map((text) => (
                <span key={text} aria-hidden="true" className="invisible col-start-1 row-start-1 truncate">
                  {text}
                </span>
              ))
            : null}
        </span>
      </button>
      <span className={`pointer-events-none absolute inset-y-0 ${chevronRight ?? "right-trigger-chevron"} flex items-center text-neutral-600`}>
        <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
      </span>
      <select
        name={name}
        value={current}
        onChange={handleChange}
        tabIndex={-1}
        aria-hidden="true"
        disabled={disabled}
        className="sr-only"
      >
        {emptyOption || !selected ? <option value="" disabled={Boolean(emptyOption)} /> : null}
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
      {open ? (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-labelledby={ariaLabelledBy}
          aria-label={ariaLabelledBy ? undefined : ariaLabel}
          className="absolute top-full left-0 z-20 mt-1 max-h-72 w-full min-w-36 overflow-y-auto rounded-card bg-paper p-1 shadow-lift ring-1 ring-neutral-900/10"
        >
          {options.map((o, i) => {
            const isSelected = o.value === current;
            return (
              <li
                key={o.value}
                id={`${uid}-option-${i}`}
                role="option"
                aria-selected={isSelected}
                aria-disabled={o.disabled || undefined}
                onPointerEnter={() => !o.disabled && setActive(i)}
                onClick={() => choose(i)}
                className={`relative flex min-h-tap items-center rounded-control py-1 pr-8 pl-2 text-body md:min-h-0 md:text-control ${o.disabled ? "cursor-not-allowed text-neutral-600 opacity-50" : "cursor-pointer text-neutral-900"} ${active === i && !o.disabled ? "bg-azure-100 text-azure-800" : ""}`}
              >
                {o.label}
                {isSelected ? <Check size={16} strokeWidth={2} aria-hidden="true" className="absolute right-2" /> : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
