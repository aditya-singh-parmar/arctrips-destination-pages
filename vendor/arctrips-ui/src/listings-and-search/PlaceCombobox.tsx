"use client";

import { Check, MapPin } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import { FormField, TextField } from "../forms";

type Props = {
  places: string[];
  value: string | null;
  onSelect: (place: string | null) => void;
  label?: string;
  /** Draw the typed field. Defaults to on only when there are more than eight places. */
  searchable?: boolean;
};

type Option = { key: string; label: string; place: string | null };

/**
 * The Where control. A short list is a plain listbox of 44px options; past
 * eight places a typed field filters it as an ARIA combobox. Down and Up move
 * the active option, Enter selects, Escape puts the field back to the chosen
 * place. Internal to SearchBar.
 */
export default function PlaceCombobox({ places, value, onSelect, label = "Where", searchable }: Props) {
  const listId = useId();
  const withField = searchable ?? places.length > 8;
  // null means the reader has not typed: the field shows the chosen place and the list shows everything.
  const [typed, setTyped] = useState<string | null>(null);
  const [active, setActive] = useState(0);

  const query = (typed ?? "").trim().toLowerCase();
  const options: Option[] = [
    ...(query === "" ? [{ key: "anywhere", label: "Anywhere", place: null }] : []),
    ...places.filter((p) => p.toLowerCase().includes(query)).map((p) => ({ key: p, label: p, place: p })),
  ];
  const optionId = (i: number) => `${listId}-option-${i}`;
  const activeIndex = Math.min(active, Math.max(options.length - 1, 0));

  const choose = (option: Option) => {
    onSelect(option.place);
    setTyped(null);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((activeIndex + 1) % Math.max(options.length, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((activeIndex - 1 + options.length) % Math.max(options.length, 1));
    } else if (event.key === "Enter" && options[activeIndex]) {
      event.preventDefault();
      choose(options[activeIndex]);
    } else if (event.key === "Escape") {
      setTyped(null);
    }
  };

  const hint = places.length >= 2 ? `Try ${places[0]} or ${places[1]}.` : "";

  const list =
    options.length > 0 ? (
      <ul
        id={listId}
        role="listbox"
        aria-label={withField ? "Places" : label}
        tabIndex={withField ? undefined : 0}
        aria-activedescendant={withField ? undefined : optionId(activeIndex)}
        onKeyDown={withField ? undefined : onKeyDown}
        className="flex flex-col rounded-control"
      >
        {options.map((option, i) => (
          <li
            key={option.key}
            id={optionId(i)}
            role="option"
            aria-selected={option.place === value}
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setActive(i)}
            onClick={() => choose(option)}
            className={[
              "flex min-h-tap cursor-pointer items-center gap-3 rounded-control px-3 text-body font-normal text-neutral-900 transition-colors duration-150 ease-arc",
              i === activeIndex ? "bg-azure-100" : "",
            ].join(" ")}
          >
            <span className="flex-1">{option.label}</span>
            {option.place === value ? <Check size={16} strokeWidth={2} aria-hidden="true" className="shrink-0 text-azure-600" /> : null}
          </li>
        ))}
      </ul>
    ) : (
      <p id={listId} role="status" className="px-3 text-control text-neutral-600">
        {`No places match "${typed}". ${hint}`.trim()}
      </p>
    );

  if (!withField) return list;

  return (
    <div className="flex flex-col gap-3">
      <FormField label={label}>
        {(field) => (
          <TextField
            id={field.id}
            role="combobox"
            aria-expanded={options.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={options.length > 0 ? optionId(activeIndex) : undefined}
            aria-describedby={field.describedBy}
            autoComplete="off"
            leadingIcon={MapPin}
            value={typed ?? value ?? ""}
            onChange={(event) => {
              setTyped(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
          />
        )}
      </FormField>
      {list}
    </div>
  );
}
