import { Check, Plus, type LucideIcon } from "lucide-react";
import { useId, type ChangeEvent } from "react";
import { choiceInvalid } from "./inputStyles";

export type ChoiceOption = {
  value: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
  disabled?: boolean;
};

export type ChoiceCardGroupProps = {
  name: string;
  /** Checkboxes when true, radios otherwise. */
  multiple?: boolean;
  /** Two to six options. */
  options: readonly ChoiceOption[];
  value?: string | string[];
  defaultValue?: string | string[];
  onChange?: (value: string | string[]) => void;
  columns?: 1 | 2 | 3 | 4;
  /** Tile and row only. `check` shows an empty ring that fills with a check when chosen (a single choice shows nothing until chosen). `add` shows a "+" until chosen, for a tile that adds an item. Default `check`. */
  mark?: "check" | "add";
  /**
   * "card" (default): a radio or checkbox, an icon and a description in a bordered card.
   * "tile": a tall tile with the icon in a tinted circle and a check badge in the corner.
   * "row": the compact tile, icon circle and label on one line, for long lists such as amenities.
   * "option": one full width choice: an icon circle (40px, 48px from 640px), the label and a description, and a radio at the right. Chosen it is azure-100 on a 2px azure-600 ring and the circle fills. For a single choice, such as a role. Use `columns={1}`; the mark is always the radio.
   */
  variant?: "card" | "tile" | "row" | "option";
  invalid?: boolean;
  /** Ids of the hint or error text from FormField. */
  describedBy?: string;
};

const columnClass = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" } as const;

const cardBase =
  "group relative flex min-h-tap items-start gap-3 rounded-card border p-4 transition-colors duration-150 ease-arc has-focus-visible:ring-2 has-focus-visible:ring-azure-600";

function cardClass(disabled: boolean, invalid: boolean): string {
  if (disabled) return `${cardBase} cursor-not-allowed border-neutral-150 bg-neutral-50 opacity-50`;
  const rest = invalid
    ? "border-error-600 not-has-checked:hover:border-neutral-900/25"
    : "border-neutral-150 not-has-checked:hover:border-neutral-900/25";
  return `${cardBase} cursor-pointer bg-paper ${rest} has-checked:border-azure-600 has-checked:bg-azure-600/5`;
}

const tileBase =
  "group relative flex rounded-card p-4 ring-1 ring-inset transition-colors duration-150 ease-arc has-focus-visible:ring-2 has-focus-visible:ring-azure-600 has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-azure-600/50";
const tileLayout = {
  tile: "min-h-34 flex-col gap-4",
  row: "min-h-16 items-center gap-3 py-3 pr-12 pl-3",
} as const;
const tileColumnClass = { 1: "", 2: "grid-cols-2", 3: "grid-cols-2 sm:grid-cols-3", 4: "grid-cols-2 sm:grid-cols-4" } as const;
const rowColumnClass = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" } as const;

function tileClass(variant: "tile" | "row", disabled: boolean, invalid: boolean): string {
  const layout = `${tileBase} ${tileLayout[variant]}`;
  if (disabled) return `${layout} cursor-not-allowed bg-neutral-50 opacity-50 ring-neutral-200`;
  const rest = invalid
    ? "ring-error-600"
    : "ring-neutral-200 not-has-checked:hover:bg-azure-100 not-has-checked:hover:ring-azure-300";
  return `${layout} cursor-pointer bg-paper ${rest} has-checked:bg-azure-100 has-checked:ring-2 has-checked:ring-azure-600`;
}

const optionClass = (disabled: boolean, invalid: boolean): string => {
  const layout = `${tileBase} min-h-16 items-center gap-3 px-4 py-3 sm:gap-4`;
  if (disabled) return `${layout} cursor-not-allowed bg-neutral-50 opacity-50 ring-neutral-200`;
  const rest = invalid ? "ring-error-600" : "ring-neutral-200 not-has-checked:hover:bg-neutral-50";
  return `${layout} cursor-pointer bg-paper ${rest} has-checked:bg-azure-100 has-checked:ring-2 has-checked:ring-azure-600`;
};

const asList = (v: string | string[] | undefined): string[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

/** Radio or checkbox answers as cards with an icon and a line of description. Wrap it in FormField group. Server compatible. */
export default function ChoiceCardGroup({
  name,
  multiple = false,
  options,
  value,
  defaultValue,
  onChange,
  columns = 2,
  variant = "card",
  mark = "check",
  invalid = false,
  describedBy,
}: ChoiceCardGroupProps) {
  const uid = useId();
  const controlled = value !== undefined;
  const selected = asList(controlled ? value : defaultValue);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (!onChange) return;
    if (!multiple) return onChange(event.target.value);
    // Read the group from the DOM, so uncontrolled groups need no state.
    const group = event.target.closest("[data-choice-group]");
    const checked = Array.from(group?.querySelectorAll<HTMLInputElement>("input:checked") ?? []);
    onChange(checked.map((input) => input.value));
  }

  const tiled = variant !== "card";
  const gridClass = !tiled ? columnClass[columns] : variant === "tile" ? tileColumnClass[columns] : rowColumnClass[columns];
  return (
    <div
      data-choice-group=""
      role={multiple ? "group" : "radiogroup"}
      aria-describedby={describedBy}
      className={`grid ${variant === "option" ? "gap-2" : "gap-3"} ${variant === "tile" ? "sm:gap-4" : ""} ${gridClass}`}
    >
      {options.map((o) => {
        if (tiled) {
          return (
            <TileOption
              key={o.value}
              option={o}
              variant={variant}
              mark={mark}
              name={name}
              multiple={multiple}
              invalid={invalid}
              checked={controlled ? selected.includes(o.value) : undefined}
              defaultChecked={!controlled && defaultValue !== undefined ? selected.includes(o.value) : undefined}
              onChange={onChange ? handleChange : undefined}
            />
          );
        }
        const Icon = o.icon;
        const disabled = Boolean(o.disabled);
        const descriptionId = `${uid}-${o.value}-description`;
        return (
          <label key={o.value} className={cardClass(disabled, invalid)}>
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name}
              value={o.value}
              checked={controlled ? selected.includes(o.value) : undefined}
              defaultChecked={!controlled && defaultValue !== undefined ? selected.includes(o.value) : undefined}
              disabled={disabled}
              aria-invalid={invalid ? true : undefined}
              aria-describedby={o.description ? descriptionId : undefined}
              onChange={onChange ? handleChange : undefined}
              className="peer sr-only"
            />
            <span className="relative mt-1 inline-flex size-4 shrink-0">
              <span
                aria-hidden="true"
                className={`size-4 border border-neutral-200 bg-paper transition-colors duration-150 ease-arc group-has-checked:border-azure-600 group-has-checked:bg-azure-600 ${multiple ? "rounded-choice" : "rounded-full"} ${invalid ? choiceInvalid : ""}`}
              />
              {multiple ? (
                <Check size={14} strokeWidth={2} aria-hidden="true" className="pointer-events-none absolute inset-0 m-auto text-paper opacity-0 group-has-checked:opacity-100" />
              ) : (
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 m-auto size-2 rounded-full bg-paper opacity-0 group-has-checked:opacity-100" />
              )}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="flex items-center gap-2 text-body font-medium text-neutral-900">
                {Icon ? <Icon size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" /> : null}
                {o.label}
              </span>
              {o.description ? (
                <span id={descriptionId} className="text-control text-neutral-600">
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

type TileOptionProps = {
  option: ChoiceOption;
  variant: "tile" | "row" | "option";
  mark: "check" | "add";
  name: string;
  multiple: boolean;
  invalid: boolean;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

/** One tile or row. The native input stays in the label, so arrow keys, Space and form posts work as for any radio or checkbox. */
function TileOption({ option: o, variant, mark, name, multiple, invalid, checked, defaultChecked, onChange }: TileOptionProps) {
  const uid = useId();
  const Icon = o.icon;
  const disabled = Boolean(o.disabled);
  const descriptionId = `${uid}-description`;
  const isTile = variant === "tile";
  if (variant === "option") {
    return (
      <label className={optionClass(disabled, invalid)}>
        <input
          type={multiple ? "checkbox" : "radio"}
          name={name}
          value={o.value}
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          aria-invalid={invalid ? true : undefined}
          aria-describedby={o.description ? descriptionId : undefined}
          onChange={onChange}
          className="peer sr-only"
        />
        {Icon ? (
          <span aria-hidden="true" className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-azure-100 text-azure-700 transition-colors duration-150 ease-arc group-has-checked:bg-azure-600 group-has-checked:text-paper sm:size-12">
            <Icon size={24} strokeWidth={2} />
          </span>
        ) : null}
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-control leading-copy font-semibold text-heading">{o.label}</span>
          {o.description ? (
            <span id={descriptionId} className="text-control leading-copy text-neutral-700">
              {o.description}
            </span>
          ) : null}
        </span>
        <span aria-hidden="true" className="relative inline-flex size-6 shrink-0 rounded-full bg-paper ring-2 ring-neutral-300 transition-colors duration-150 ease-arc ring-inset group-has-checked:ring-azure-600">
          <span className="absolute inset-0 m-auto size-3 rounded-full bg-azure-600 opacity-0 transition-opacity duration-150 ease-arc group-has-checked:opacity-100" />
        </span>
      </label>
    );
  }
  // Multi select shows an empty badge ring so the tile reads as a checkbox; single select shows the badge only once chosen.
  const badgeIdle = mark === "add" ? "bg-paper text-azure-700 ring-1 ring-neutral-300 ring-inset" : multiple ? "bg-paper text-transparent ring-2 ring-neutral-300 ring-inset" : "scale-90 opacity-0";
  return (
    <label className={tileClass(variant, disabled, invalid)}>
      <input
        type={multiple ? "checkbox" : "radio"}
        name={name}
        value={o.value}
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={o.description ? descriptionId : undefined}
        onChange={onChange}
        className="peer sr-only"
      />
      {Icon ? (
        <span
          aria-hidden="true"
          className={`inline-flex shrink-0 items-center justify-center rounded-full bg-azure-100 text-azure-700 transition-colors duration-150 ease-arc group-has-checked:bg-azure-600 group-has-checked:text-paper ${disabled ? "" : "group-hover:group-not-has-checked:bg-paper"} ${isTile ? "size-12" : "size-10"}`}
        >
          <Icon size={isTile ? 24 : 20} strokeWidth={2} />
        </span>
      ) : null}
      <span className={`flex min-w-0 flex-col ${isTile ? "mt-auto gap-1" : ""}`}>
        <span className={isTile ? "text-body font-semibold text-heading" : "text-control font-medium break-words text-neutral-900"}>{o.label}</span>
        {o.description ? (
          <span id={descriptionId} className="text-control text-neutral-600">
            {o.description}
          </span>
        ) : null}
      </span>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inline-flex size-6 items-center justify-center rounded-full transition duration-150 ease-arc group-has-checked:scale-100 group-has-checked:bg-azure-600 group-has-checked:text-paper group-has-checked:opacity-100 group-has-checked:ring-0 ${badgeIdle} ${isTile ? "top-3 right-3" : "top-1/2 right-3 -translate-y-1/2"}`}
      >
        {mark === "add" ? <Plus size={14} strokeWidth={3} className="group-has-checked:hidden" /> : null}
        <Check size={14} strokeWidth={3} className={mark === "add" ? "hidden group-has-checked:block" : undefined} />
      </span>
    </label>
  );
}
