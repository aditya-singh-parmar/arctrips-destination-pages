"use client";

import { useId, useState, type FormEvent } from "react";
import { PriceBreakdown } from "../booking-and-checkout";
import { Button, ButtonGroup } from "../buttons-and-links";
import { Alert } from "../feedback-and-status";
import { ErrorSummary, FormField, TextField } from "../forms";
import { Text } from "../typography";
import { formatMoneyRange, formatPrice } from "../lib/format";
import type { Listing, PriceLine, PriceUnit } from "../lib/types";

// ASSUMPTION: input sanity bounds, not pricing rules. The owner sets the real limits.
export const PRICE_MIN = 1;
export const PRICE_MAX = 20000;
export const MIN_NIGHTS_MAX = 30;

export type PricingValues = {
  basePrice: number;
  weekendPrice: number | null;
  minNights: number | null;
};

/** What the three default inputs hold while a host types: text, never numbers. */
export type PricingFields = { basePrice: string; weekendPrice: string; minNights: string };

export type PricingErrors = Record<string, string | undefined>;

export type PricingEditorState = "dirty" | "invalid" | "saving" | "saved" | "error";

/** One input. A per-night price, a per-person fare and a child fare are all just fields. */
export type PricingField = {
  key: string;
  label: string;
  hint?: string;
  /** Shown inside the input, for example CAD or nights. */
  suffix?: string;
  optional?: boolean;
  min: number;
  max: number;
  /** money formats the range as dollars. count formats it as a plain number. */
  kind?: "money" | "count";
  /** The words after "a whole number", for example "of dollars" or "of nights". */
  unitWord?: string;
};

export type PricingEditorProps = {
  listing: Listing;
  /** The saved values by field key. Without fields, these are basePrice, weekendPrice and minNights. */
  initial: Record<string, number | null>;
  onSave: (values: Record<string, number | null>) => Promise<void>;
  /** The inputs. Without it the listing's price unit picks the default set. */
  fields?: PricingField[];
  /** The lines of the preview card for the current values. The total is their sum. Without it the preview shows the base price. */
  lines?: (values: Record<string, number | null>) => PriceLine[];
  /** The preview card heading. */
  previewTitle?: string;
  /** Docs only: holds the editor in one state so a state grid can show it. */
  forceState?: PricingEditorState;
};

const wholeNumber = /^\d+$/;
const priceRange = `${formatMoneyRange(PRICE_MIN, PRICE_MAX)}`;
const unitHint: Record<PriceUnit, string> = { night: "Per night", person: "Per person", trip: "Per trip", hour: "Per hour" };

/** The default fields for a price unit. Stays add a weekend price and a minimum stay. */
export function defaultPricingFields(unit: PriceUnit): PricingField[] {
  const base: PricingField = { key: "basePrice", label: "Price", hint: unitHint[unit], suffix: "CAD", min: PRICE_MIN, max: PRICE_MAX };
  if (unit !== "night") return [base];
  return [
    base,
    { key: "weekendPrice", label: "Weekend price", hint: "Friday and Saturday nights", suffix: "CAD", optional: true, min: PRICE_MIN, max: PRICE_MAX },
    { key: "minNights", label: "Minimum stay", suffix: "nights", optional: true, min: 1, max: MIN_NIGHTS_MAX, kind: "count", unitWord: "of nights" },
  ];
}

function fieldError(field: PricingField, raw: string): string | undefined {
  const value = raw.trim();
  const name = field.label.toLowerCase();
  if (!value) return field.optional ? undefined : `Enter the ${name}.`;
  if (!wholeNumber.test(value)) return `Enter a whole number ${field.unitWord ?? "of dollars"} for the ${name}.`;
  const n = Number(value);
  if (n < field.min || n > field.max) {
    const range = (field.kind ?? "money") === "money" ? formatMoneyRange(field.min, field.max) : `${field.min} to ${field.max}`;
    return `Enter the ${name} from ${range}.`;
  }
  return undefined;
}

/** Pure and shared by blur, change and submit. Returns a message in words for every invalid field. */
export function validateFields(fields: readonly PricingField[], values: Record<string, string>): PricingErrors {
  const errors: PricingErrors = {};
  for (const f of fields) {
    const message = fieldError(f, values[f.key] ?? "");
    if (message) errors[f.key] = message;
  }
  return errors;
}

/** The default three-field form, kept for callers that validate outside the component. */
export function validatePricing(values: PricingFields): PricingErrors {
  const errors: PricingErrors = {};
  const price = values.basePrice.trim();
  if (!price) errors.basePrice = "Enter a price.";
  else if (!wholeNumber.test(price)) errors.basePrice = "Enter a whole number of dollars.";
  else if (Number(price) < PRICE_MIN || Number(price) > PRICE_MAX) errors.basePrice = `Enter a price from ${priceRange}.`;
  const rest = validateFields(defaultPricingFields("night").slice(1), values);
  return { ...errors, ...rest };
}

function toFields(fields: readonly PricingField[], v: Record<string, number | null>): Record<string, string> {
  return Object.fromEntries(fields.map((f) => [f.key, v[f.key] === null || v[f.key] === undefined ? "" : String(v[f.key])]));
}

function toValues(fields: readonly PricingField[], f: Record<string, string>): Record<string, number | null> {
  return Object.fromEntries(fields.map((x) => [x.key, f[x.key].trim() ? Number(f[x.key].trim()) : null]));
}

/**
 * The form where a host sets prices. The inputs are props, so a per-night
 * price, a per-person fare and a child fare all work. The preview card shows
 * the lines a guest pays. It adds no fees, discounts or taxes of its own. Client component.
 */
export default function PricingEditor({ listing, initial, onSave, fields: fieldProp, lines, previewTitle = "What guests pay", forceState }: PricingEditorProps) {
  const uid = useId();
  const unit = listing.price.unit;
  const fields = fieldProp ?? defaultPricingFields(unit);
  const first = fields[0].key;
  const keys = fields.map((f) => f.key);

  const start = toFields(fields, initial);
  const bumped = { ...start, [first]: String(Number(initial[first] ?? 0) + 15) };
  const seed = forceState === "invalid" ? { ...start, [first]: "" } : forceState ? bumped : start;

  const [baseline, setBaseline] = useState<Record<string, string>>(forceState === "saved" ? bumped : start);
  const [values, setValues] = useState<Record<string, string>>(seed);
  const [errors, setErrors] = useState<PricingErrors>(() => (forceState === "invalid" ? validateFields(fields, seed) : {}));
  const [showSummary, setShowSummary] = useState(forceState === "invalid");
  const [attempts, setAttempts] = useState(0);
  const [phase, setPhase] = useState<"idle" | "saving" | "saved" | "error">(
    forceState === "saving" ? "saving" : forceState === "saved" ? "saved" : forceState === "error" ? "error" : "idle",
  );
  const [savedAmount, setSavedAmount] = useState<number>(forceState === "saved" ? Number(initial[first] ?? 0) + 15 : Number(initial[first] ?? 0));

  const saving = phase === "saving";
  const dirty = keys.some((k) => values[k].trim() !== baseline[k]);
  const currentErrors = validateFields(fields, values);
  const previewOk = keys.every((k) => !currentErrors[k]);
  const previewLines: PriceLine[] = previewOk
    ? lines
      ? lines(toValues(fields, values))
      : [{ label: fields[0].hint ?? fields[0].label, amount: Number(values[first]) }]
    : [];
  const summary = showSummary ? keys.filter((k) => errors[k]).map((k) => ({ fieldId: `${uid}-${k}`, message: errors[k] as string })) : [];

  function change(key: string, value: string) {
    const next = { ...values, [key]: value };
    setValues(next);
    if (phase === "saved" || phase === "error") setPhase("idle");
    if (errors[key]) setErrors((e) => ({ ...e, [key]: validateFields(fields, next)[key] }));
  }

  function blur(key: string) {
    setErrors((e) => ({ ...e, [key]: validateFields(fields, values)[key] }));
  }

  function discard() {
    setValues(baseline);
    setErrors({});
    setShowSummary(false);
    setPhase("idle");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    const found = validateFields(fields, values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setShowSummary(true);
      setAttempts((n) => n + 1);
      return;
    }
    setShowSummary(false);
    setPhase("saving");
    try {
      const out = toValues(fields, values);
      await onSave(out);
      setBaseline(values);
      setSavedAmount(Number(out[first]));
      setPhase("saved");
    } catch {
      setPhase("error");
    }
  }

  return (
    <form noValidate onSubmit={submit} className="flex max-w-xl flex-col gap-6">
      <ErrorSummary errors={summary} autoFocus={!forceState} focusKey={attempts} />
      <div className="flex flex-col gap-6">
        {fields.map((field) => (
          <FormField key={field.key} label={field.label} hint={field.hint} optional={field.optional} required={!field.optional} error={errors[field.key]} id={`${uid}-${field.key}`}>
            {(f) => (
              <TextField
                id={f.id}
                name={field.key}
                inputMode="numeric"
                pattern="[0-9]*"
                suffix={field.suffix}
                value={values[field.key]}
                invalid={f.invalid}
                aria-describedby={f.describedBy}
                aria-required={f.required}
                disabled={saving}
                onChange={(e) => change(field.key, e.target.value)}
                onBlur={() => blur(field.key)}
              />
            )}
          </FormField>
        ))}
      </div>
      <div aria-live="polite" className="flex flex-col gap-3 rounded-card p-4 ring-1 ring-neutral-900/10">
        <p className="text-subtitle font-semibold text-neutral-900">{previewTitle}</p>
        {previewOk ? <PriceBreakdown lines={previewLines} totalSize="panel" /> : <Text tone="muted">Fill in every price to see what guests pay.</Text>}
      </div>
      {phase === "saved" ? <Alert tone="success" title={lines ? "Saved. Guests now see the new prices." : `Saved. Guests now see ${formatPrice({ amount: savedAmount, unit })}.`} /> : null}
      {phase === "error" ? <Alert tone="error" title="Your prices did not save. Nothing changed. Try again." /> : null}
      <ButtonGroup align="start" stack="mobile">
        <Button type="submit" loading={saving} disabled={!dirty && !saving}>
          Save prices
        </Button>
        <Button variant="ghost" onClick={discard} disabled={!dirty || saving}>
          Discard changes
        </Button>
      </ButtonGroup>
    </form>
  );
}
