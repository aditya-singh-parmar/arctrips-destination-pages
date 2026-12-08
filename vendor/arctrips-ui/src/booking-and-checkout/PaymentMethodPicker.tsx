"use client";

import { CreditCard, Lock, Plus } from "lucide-react";
import { useId, useState, type ChangeEvent } from "react";
import { ErrorSummary, FormField, TextField, ChoiceCardGroup } from "../forms";
import { Caption } from "../typography";
import { todayIso } from "./calendarDates";

export type SavedCard = {
  id: string;
  brand: "Visa" | "Mastercard" | "American Express";
  /** The last four digits. */
  last4: string;
  /** "08/28" */
  expiry: string;
};

export type NewCard = {
  number: string;
  expiry: string;
  cvc: string;
  postalCode: string;
  name: string;
};

export type NewCardErrors = Partial<Record<keyof NewCard, string>>;

export type PaymentMethodPickerProps = {
  saved: SavedCard[];
  /** A saved card id, or "new" for the form below the choices. */
  value: string;
  onChange: (value: string) => void;
  onNewCardChange?: (card: NewCard) => void;
  /** Problems from the caller, for example after a submit. They show under each field and in a summary. */
  errors?: NewCardErrors;
  disabled?: boolean;
  /** Replaces the quiet demo caption with the warning plate: a 2px amber border on an amber-100 ground. */
  notice?: string;
};

const emptyCard: NewCard = { number: "", expiry: "", cvc: "", postalCode: "", name: "" };
const fieldOrder: (keyof NewCard)[] = ["name", "number", "expiry", "cvc", "postalCode"];

const digitsOf = (text: string) => text.replace(/\D/g, "");
const isAmex = (number: string) => /^3[47]/.test(digitsOf(number));

/** "4242424242424242" becomes "4242 4242 4242 4242". */
function formatNumber(raw: string): string {
  return (digitsOf(raw).slice(0, 16).match(/.{1,4}/g) ?? []).join(" ");
}

/** "0828" becomes "08/28". */
function formatExpiry(raw: string): string {
  const digits = digitsOf(raw).slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

/**
 * The same checks run as the shopper types and when the caller submits.
 * `today` is an ISO date, for a deterministic expiry check.
 */
export function validateNewCard(card: NewCard, today: string = todayIso()): NewCardErrors {
  const errors: NewCardErrors = {};
  const amex = isAmex(card.number);
  if (!card.name.trim()) errors.name = "Enter the name on your card.";
  const numberLength = amex ? 15 : 16;
  if (digitsOf(card.number).length !== numberLength) errors.number = `Enter the ${numberLength} digit card number.`;
  const expiry = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(card.expiry);
  if (!expiry) {
    errors.expiry = "Enter the expiry as MM/YY.";
  } else {
    const year = 2000 + Number(expiry[2]);
    const month = Number(expiry[1]);
    const nowYear = Number(today.slice(0, 4));
    const nowMonth = Number(today.slice(5, 7));
    if (year < nowYear || (year === nowYear && month < nowMonth)) errors.expiry = "This card has expired.";
  }
  const cvcLength = amex ? 4 : 3;
  if (digitsOf(card.cvc).length !== cvcLength || card.cvc !== digitsOf(card.cvc)) errors.cvc = `Enter the ${cvcLength} digit security code.`;
  if (!/^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/.test(card.postalCode.trim())) errors.postalCode = "Enter a postal code like V0R 3A0.";
  return errors;
}

/**
 * Choosing a saved card or entering a new one. A user interface only: nothing
 * is charged, stored or sent. Client component.
 */
export default function PaymentMethodPicker({ saved, value, onChange, onNewCardChange, errors, disabled = false, notice }: PaymentMethodPickerProps) {
  const uid = useId().replace(/:/g, "");
  const [card, setCard] = useState<NewCard>(emptyCard);
  const [touched, setTouched] = useState<Partial<Record<keyof NewCard, boolean>>>({});

  const live = validateNewCard(card);
  const shown: NewCardErrors = {};
  for (const key of fieldOrder) {
    const message = errors?.[key] ?? (touched[key] ? live[key] : undefined);
    if (message) shown[key] = message;
  }
  const summary = fieldOrder.flatMap((key) => (errors?.[key] ? [{ fieldId: `${uid}-${key}`, message: errors[key] as string }] : []));

  const options = [
    ...saved.map((c) => ({
      value: c.id,
      label: `${c.brand} ending ${c.last4}`,
      description: `Expires ${c.expiry}`,
      icon: CreditCard,
      disabled,
    })),
    { value: "new", label: "Add a new card", icon: Plus, disabled },
  ];

  function update(key: keyof NewCard, format: (raw: string) => string = (raw) => raw) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      const next = { ...card, [key]: format(event.target.value) };
      setCard(next);
      onNewCardChange?.(next);
    };
  }

  const blur = (key: keyof NewCard) => () => setTouched((t) => ({ ...t, [key]: true }));

  return (
    <div className="flex flex-col gap-6">
      {summary.length > 0 ? <ErrorSummary errors={summary} /> : null}
      <FormField label="Payment method" group>
        {() => (
          <ChoiceCardGroup
            name={`${uid}-method`}
            options={options}
            value={value}
            onChange={(next) => onChange(Array.isArray(next) ? (next[0] ?? "") : next)}
            columns={1}
          />
        )}
      </FormField>
      {value === "new" ? (
        <div className="flex flex-col gap-4">
          <FormField id={`${uid}-name`} label="Name on card" error={shown.name}>
            {(f) => (
              <TextField
                id={f.id}
                name="cc-name"
                autoComplete="cc-name"
                value={card.name}
                onChange={update("name")}
                onBlur={blur("name")}
                aria-describedby={f.describedBy}
                aria-required={f.required}
                invalid={f.invalid}
                disabled={disabled}
              />
            )}
          </FormField>
          <FormField id={`${uid}-number`} label="Card number" error={shown.number}>
            {(f) => (
              <TextField
                id={f.id}
                name="cc-number"
                leadingIcon={CreditCard}
                autoComplete="cc-number"
                inputMode="numeric"
                spellCheck={false}
                value={card.number}
                onChange={update("number", formatNumber)}
                onBlur={blur("number")}
                aria-describedby={f.describedBy}
                aria-required={f.required}
                invalid={f.invalid}
                disabled={disabled}
              />
            )}
          </FormField>
          <div className="grid grid-cols-2 items-start gap-4">
            <FormField id={`${uid}-expiry`} label="Expiry" hint="MM/YY" error={shown.expiry}>
              {(f) => (
                <TextField
                  id={f.id}
                  name="cc-exp"
                  autoComplete="cc-exp"
                  inputMode="numeric"
                  spellCheck={false}
                  value={card.expiry}
                  onChange={update("expiry", formatExpiry)}
                  onBlur={blur("expiry")}
                  aria-describedby={f.describedBy}
                  aria-required={f.required}
                  invalid={f.invalid}
                  disabled={disabled}
                />
              )}
            </FormField>
            <FormField id={`${uid}-cvc`} label="Security code" hint="3 or 4 digits" error={shown.cvc}>
              {(f) => (
                <TextField
                  id={f.id}
                  name="cc-csc"
                  autoComplete="cc-csc"
                  inputMode="numeric"
                  spellCheck={false}
                  value={card.cvc}
                  onChange={update("cvc", (raw) => digitsOf(raw).slice(0, 4))}
                  onBlur={blur("cvc")}
                  aria-describedby={f.describedBy}
                  aria-required={f.required}
                  invalid={f.invalid}
                  disabled={disabled}
                />
              )}
            </FormField>
          </div>
          <FormField id={`${uid}-postalCode`} label="Postal code" hint="For example V0R 3A0" error={shown.postalCode}>
            {(f) => (
              <TextField
                id={f.id}
                name="postal-code"
                autoComplete="postal-code"
                spellCheck={false}
                value={card.postalCode}
                onChange={update("postalCode")}
                onBlur={blur("postalCode")}
                aria-describedby={f.describedBy}
                aria-required={f.required}
                invalid={f.invalid}
                disabled={disabled}
              />
            )}
          </FormField>
        </div>
      ) : null}
      {notice ? (
        <p role="note" className="flex items-start gap-2 rounded-control border-2 border-warning-fill bg-warning-100 p-4 text-control text-warning-700">
          <Lock size={16} strokeWidth={2} aria-hidden="true" className="mt-px shrink-0" />
          {notice}
        </p>
      ) : (
        <Caption>
          <span className="inline-flex items-center gap-2">
            <Lock size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
            Demo form. Nothing you type here leaves this page.
          </span>
        </Caption>
      )}
    </div>
  );
}
