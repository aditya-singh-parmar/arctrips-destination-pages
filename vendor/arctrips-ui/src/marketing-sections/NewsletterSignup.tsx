"use client";

import { CircleCheck } from "lucide-react";
import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "../buttons-and-links";
import { Alert } from "../feedback-and-status";
import { FormField, TextField } from "../forms";
import { Section, Stack, Surface } from "../layout-and-surfaces";
import { Caption, SectionIntro } from "../typography";

export type NewsletterSignupProps = {
  heading: string;
  lede?: string;
  /** Called with a valid email only. Reject to show the failure message. */
  onSubscribe: (email: string) => Promise<void>;
  ground?: "paper" | "sunken" | "navy";
  /** A short line under the form, for example how often the letter goes out. */
  note?: string;
  /** The body under "You're on the list." once the sign up works. */
  successBody?: string;
  /** section is a band with a heading and a lede beside the form. inline is the footer form: heading, then the form on a white card, no lede. */
  variant?: "section" | "inline";
};

type Status = "idle" | "submitting" | "success" | "error";

/** Empty and format checks, in words. Pure, so a page can run the same rule on the server. */
export function validateEmail(value: string): string | null {
  const email = value.trim();
  if (email === "") return "Enter your email address.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter an email address like name@example.com.";
  return null;
}

/** An email sign up for the ArcTrips letter. Nothing is pre-ticked and nothing is sent by the component itself. */
export default function NewsletterSignup({
  heading,
  lede,
  onSubscribe,
  ground = "paper",
  note,
  successBody,
  variant = "section",
}: NewsletterSignupProps) {
  const inline = variant === "inline";
  const headingId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const onNavy = ground === "navy";

  function check(value: string) {
    setError(validateEmail(value));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;
    const problem = validateEmail(email);
    setError(problem);
    if (problem) {
      inputRef.current?.focus();
      return;
    }
    setStatus("submitting");
    try {
      await onSubscribe(email.trim());
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  const body: ReactNode =
    status === "success" ? (
      inline ? (
        <p role="status" className="flex items-center gap-2 text-control font-medium text-neutral-900">
          <CircleCheck size={16} strokeWidth={2} aria-hidden="true" className="shrink-0 text-success-600" />
          <span className="sr-only">Subscribed: </span>
          {email.trim()}
        </p>
      ) : (
        <Alert tone="success" title="You're on the list.">
          {successBody}
        </Alert>
      )
    ) : (
      <form noValidate onSubmit={submit}>
        <Stack gap={3}>
          <div className={inline ? "flex flex-col gap-3 sm:flex-row sm:items-start" : "flex flex-col gap-3 @lg:flex-row @lg:items-end"}>
            <div className="min-w-0 flex-1">
              <FormField label="Email address" error={error ?? undefined}>
                {({ id, describedBy, invalid }) => (
                  <TextField
                    ref={inputRef}
                    id={id}
                    name="email"
                    type="email"
                    size={inline ? "default" : "tall"}
                    value={email}
                    invalid={invalid}
                    aria-describedby={describedBy}
                    disabled={status === "submitting"}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (error) check(event.target.value);
                    }}
                    onBlur={(event) => {
                      if (event.target.value !== "") check(event.target.value);
                    }}
                  />
                )}
              </FormField>
            </div>
            <div className={inline ? "sm:mt-8" : "shrink-0"}>
              <Button type="submit" loading={status === "submitting"}>
                Subscribe
              </Button>
            </div>
          </div>
          {status === "error" ? (
            <Alert tone="error" title="We could not sign you up.">
              Nothing was sent. Try again.
            </Alert>
          ) : null}
          {note ? <Caption>{note}</Caption> : null}
        </Stack>
      </form>
    );

  if (inline) {
    return (
      <section aria-labelledby={headingId} data-ground="navy" className="flex flex-col gap-4">
        <h2 id={headingId} className="text-subtitle font-semibold text-paper">
          {heading}
        </h2>
        <div className="rounded-card bg-paper p-4 text-neutral-900">{body}</div>
      </section>
    );
  }

  return (
    <Section ground={ground} labelledBy={headingId}>
      <div className="@container">
        <div className="grid grid-cols-1 items-end gap-8 @3xl:grid-cols-12 @3xl:gap-12">
          <div className="min-w-0 @3xl:col-span-5">
            <SectionIntro heading={heading} lede={lede} id={headingId} tone={onNavy ? "onNavy" : "default"} />
          </div>
          <div className="min-w-0 @3xl:col-span-7">{onNavy ? <Surface ground="paper" elevation="plate">{body}</Surface> : body}</div>
        </div>
      </div>
    </Section>
  );
}
