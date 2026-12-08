"use client";

import { useState } from "react";
import { Checkbox, FormField, RadioGroup, Select, TextField } from "../forms";
import { emptyValue, rangeErrors, type FilterGroup, type GroupValue, type GroupValues, type RangeValue } from "./filters";

type Props = {
  groups: FilterGroup[];
  values: GroupValues;
  /** Called with the next values and whether any range holds text that is not valid. An invalid range keeps its last valid value. */
  onChange: (values: GroupValues, invalid: boolean) => void;
  /** A prefix that keeps radio names unique when a rail and a drawer exist at once. */
  idPrefix: string;
  /** Show range errors at once, for a blocked Show. */
  showErrors?: boolean;
  /** Draw a hairline above every group but the first. */
  ruled?: boolean;
};

type Draft = { base: string; text: RangeValue };

const asRange = (v: GroupValue | undefined): RangeValue => (typeof v === "object" && v !== null && !Array.isArray(v) ? v : { min: "", max: "" });
const keyOf = (r: RangeValue) => `${r.min}|${r.max}`;

/**
 * The groups of a filter set, drawn from data. Used by the rail (live) and the
 * drawer (held as a draft until Show). Range fields keep the text as typed and
 * only report a value when it is valid.
 */
export default function FilterGroups({ groups, values, onChange, idPrefix, showErrors = false, ruled = false }: Props) {
  // Typed text for a range, valid or not. It is ignored as soon as the applied value changes underneath it.
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const rangeText = (g: FilterGroup): RangeValue => {
    const applied = asRange(values[g.id]);
    const d = drafts[g.id];
    return d && d.base === keyOf(applied) ? d.text : applied;
  };

  const setRange = (g: FilterGroup, next: RangeValue) => {
    const applied = asRange(values[g.id]);
    const errors = rangeErrors(next);
    const bad = Boolean(errors.priceMin || errors.priceMax);
    setDrafts({ ...drafts, [g.id]: { base: bad ? keyOf(applied) : keyOf(next), text: next } });
    const merged: GroupValues = bad ? values : { ...values, [g.id]: next };
    const anyBad = bad || groups.some((o) => o.id !== g.id && o.type === "range" && (() => { const e = rangeErrors(rangeText(o)); return Boolean(e.priceMin || e.priceMax); })());
    onChange(merged, anyBad);
  };

  return (
    <div className={ruled ? "flex flex-col" : "flex flex-col gap-8"}>
      {groups.map((g) => {
        const wrap = ruled ? "border-t border-neutral-150 p-4 first:border-t-0" : "";
        const v = values[g.id] ?? emptyValue(g);
        return (
          <div key={g.id} className={wrap}>
            <FormField group legendSize="label" label={g.label} hint={g.hint}>
              {() => {
                if (g.type === "radio") {
                  return (
                    <RadioGroup
                      name={`${idPrefix}-${g.id}`}
                      options={(g.options ?? []).map((o) => ({ value: o.value, label: o.label, description: o.hint }))}
                      value={typeof v === "string" ? v : ""}
                      onChange={(next) => onChange({ ...values, [g.id]: next }, false)}
                    />
                  );
                }
                if (g.type === "select") {
                  return (
                    <Select
                      aria-label={g.label}
                      options={[{ value: "", label: "Any" }, ...(g.options ?? [])]}
                      value={typeof v === "string" ? v : ""}
                      onChange={(event) => onChange({ ...values, [g.id]: event.target.value }, false)}
                    />
                  );
                }
                if (g.type === "checkbox") {
                  const chosen = Array.isArray(v) ? v : [];
                  return (
                    <div className="flex flex-col">
                      {(g.options ?? []).map((o) => (
                        <Checkbox
                          key={o.value}
                          label={o.label}
                          description={o.hint}
                          checked={chosen.includes(o.value)}
                          onChange={(on) => onChange({ ...values, [g.id]: on ? [...chosen, o.value] : chosen.filter((x) => x !== o.value) }, false)}
                        />
                      ))}
                    </div>
                  );
                }
                const text = rangeText(g);
                const errors = rangeErrors(text);
                const show = showErrors || touched[g.id];
                const field = (key: "min" | "max", label: string, error?: string) => (
                  <FormField label={label} error={show ? error : undefined}>
                    {(f) => (
                      <TextField
                        id={f.id}
                        aria-describedby={f.describedBy}
                        invalid={f.invalid}
                        suffix={g.unit}
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={text[key]}
                        onChange={(event) => setRange(g, { ...text, [key]: event.target.value })}
                        onBlur={() => setTouched({ ...touched, [g.id]: true })}
                      />
                    )}
                  </FormField>
                );
                return (
                  <div className="@container">
                    <div className="flex flex-col gap-4 @sm:flex-row *:min-w-0 *:flex-1">
                      {field("min", "Minimum", errors.priceMin)}
                      {field("max", "Maximum", errors.priceMax)}
                    </div>
                  </div>
                );
              }}
            </FormField>
          </div>
        );
      })}
    </div>
  );
}
