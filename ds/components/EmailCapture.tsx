"use client";
import { useId, useState } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { Button } from "./Button";
import { cx } from "../cx";

export type CaptureStatus = "idle" | "submitting" | "success" | "error";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * "Coming soon" email capture (repo rule 5, D-9). One field, one button. Checks the address before it posts to
 * `action`; `status` and `message` let a page drive it from its own submit handler, and let the specimen show
 * every state.
 */
export function EmailCapture({ label, hint, action, success, status: forced, message }: { label: string; hint?: string; action?: string; success?: string; status?: CaptureStatus; message?: string }) {
  const id = useId();
  const [own, setOwn] = useState<{ status: CaptureStatus; message?: string }>({ status: "idle" });
  const status = forced ?? own.status;
  const msg = message ?? own.message;

  if (status === "success")
    return (
      <p role="status" className="flex items-start gap-3 rounded-card bg-success-100 px-4 py-3.5 text-body text-success-700">
        <CircleCheck aria-hidden size={20} strokeWidth={1.75} className="mt-0.5 shrink-0" />
        {msg ?? "You are on the list. We will email you when it opens."}
      </p>
    );

  return (
    <form
      action={action}
      method="post"
      noValidate
      onSubmit={(e) => {
        const value = String(new FormData(e.currentTarget).get("email") ?? "").trim();
        if (!EMAIL.test(value)) {
          e.preventDefault();
          setOwn({ status: "error", message: value ? "That email address is missing something. Check it and try again." : "Enter your email address." });
          return;
        }
        /* No endpoint yet (a static prototype): show the submit and the confirmation without leaving the page. */
        if (!action) {
          e.preventDefault();
          setOwn({ status: "submitting" });
          window.setTimeout(() => setOwn({ status: "success", message: success }), 700);
        }
      }}
      className="flex w-full max-w-lg flex-col gap-2"
    >
      <label htmlFor={id} className="text-body font-medium text-neutral-900">
        {label}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={id}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          disabled={status === "submitting"}
          aria-invalid={status === "error" || undefined}
          aria-describedby={`${id}-note`}
          className={cx(
            "min-h-12 flex-1 rounded-control bg-paper px-4 text-body text-neutral-900 ring-1 ring-inset placeholder:text-neutral-400 transition-shadow duration-200 focus:ring-2 focus:outline-none disabled:bg-neutral-50 disabled:text-neutral-600",
            status === "error" ? "ring-error-600 focus:ring-error-600" : "ring-neutral-300 hover:ring-neutral-400 focus:ring-azure-600",
          )}
        />
        <Button type="submit" variant="secondary" loading={status === "submitting"}>
          {status === "submitting" ? "Adding you" : "Notify me"}
        </Button>
      </div>
      <p id={`${id}-note`} aria-live="polite" className={cx("flex items-start gap-2 text-small", status === "error" ? "text-error-700" : "text-neutral-600")}>
        {status === "error" ? <CircleAlert aria-hidden size={16} strokeWidth={2} className="mt-px shrink-0" /> : null}
        {status === "error" ? msg : hint}
      </p>
    </form>
  );
}
