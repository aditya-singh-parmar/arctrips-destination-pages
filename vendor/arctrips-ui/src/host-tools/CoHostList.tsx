"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "../buttons-and-links";
import { Avatar } from "../data-display";
import { Alert, Badge, EmptyState, Skeleton } from "../feedback-and-status";
import type { DataState } from "../feedback-and-status/status";
import { FormField, TextField } from "../forms";
import { ConfirmDialog } from "../overlays";
import { Caption } from "../typography";
import { Dialog } from "../overlays";
import type { Photo } from "../lib/types";

export type CoHost = {
  id: string;
  name: string;
  email: string;
  role: "owner" | "co-host";
  status: "active" | "invited" | "suspended";
  photo?: Photo;
  /** Cards only. What the person can do, as a count and the names of what they can do. */
  permissions?: { granted: string[]; total: number };
  /** Cards only, for example "Last active 2 June". */
  lastActive?: string;
};

export type CoHostListProps = {
  people: CoHost[];
  onInvite: (email: string) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
  state?: DataState;
  onRetry?: () => void;
  /** cards is a grid of person cards. list is the divided list for a single listing team. */
  layout?: "cards" | "list";
  /** inline keeps the form under the list. dialog adds an Invite someone button that opens it. */
  inviteMode?: "inline" | "dialog";
  /** Cards only. Adds a Manage access button to each card. */
  onManage?: (id: string) => void;
};

/** Fill widths in 10 percent steps. Static, so Tailwind sees every class. */
const fillClass = ["w-0", "w-1/10", "w-2/10", "w-3/10", "w-4/10", "w-5/10", "w-6/10", "w-7/10", "w-8/10", "w-9/10", "w-full"] as const;

const emailShape = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Pure and shared by change, blur and submit. Returns a message in words, or undefined when the email is fine. */
export function validateInvite(email: string, people: readonly CoHost[]): string | undefined {
  const value = email.trim();
  if (!value) return "Enter an email address.";
  if (!emailShape.test(value)) return "Enter an email address like name@example.com.";
  const existing = people.find((p) => p.email.toLowerCase() === value.toLowerCase());
  if (existing) return `${existing.name} is already on this listing.`;
  return undefined;
}

const roleLabel = { owner: "Owner", "co-host": "Co-host" } as const;

function firstName(name: string): string {
  return name.split(" ")[0];
}

/**
 * The people who help run a listing, with an invite form. The role label
 * comes from data: this component sets no permissions. Client component.
 */
export default function CoHostList({ people, onInvite, onRemove, state = "ready", onRetry, layout = "cards", inviteMode = "inline", onManage }: CoHostListProps) {
  const uid = useId();
  const emailId = `${uid}-invite`;
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [removing, setRemoving] = useState<CoHost | null>(null);
  const [removeBusy, setRemoveBusy] = useState(false);
  const [removeError, setRemoveError] = useState<string | undefined>();
  const [inviteOpen, setInviteOpen] = useState(false);

  async function invite(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    const problem = validateInvite(email, people);
    setError(problem);
    setResult(null);
    if (problem) return;
    const sent = email.trim();
    setSending(true);
    try {
      await onInvite(sent);
      setEmail("");
      setResult({ tone: "success", text: `Invite sent to ${sent}.` });
      if (inviteMode === "dialog") setInviteOpen(false);
    } catch {
      setResult({ tone: "error", text: "The invite did not send. Nothing changed. Try again." });
    } finally {
      setSending(false);
    }
  }

  async function confirmRemove() {
    if (!removing || removeBusy) return;
    setRemoveBusy(true);
    setRemoveError(undefined);
    try {
      await onRemove(removing.id);
      setRemoving(null);
    } catch {
      setRemoveError(`${firstName(removing.name)} was not removed. Nothing changed. Try again.`);
    } finally {
      setRemoveBusy(false);
    }
  }

  if (state === "loading") {
    return (
      <div aria-busy="true">
        <span className="sr-only">Loading your team</span>
        <ul className="flex flex-col divide-y divide-neutral-150" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex min-h-tap items-center gap-4 py-4">
              <div className="size-12 shrink-0">
                <Skeleton shape="circle" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Skeleton width="1/3" />
                <Skeleton width="1/2" />
              </div>
              <div className="w-24 shrink-0">
                <Skeleton shape="block" height={12} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (state === "error") {
    return <EmptyState tone="error" title="Your team did not load" body="Nothing was lost. Try again to see everyone." onRetry={onRetry} />;
  }

  const inviteForm = (
    <form noValidate onSubmit={invite} className="flex flex-col gap-4">
        <FormField label="Invite a co-host by email" hint="For example name@example.com" error={error} id={emailId}>
          {(f) => (
            <TextField
              id={f.id}
              name="inviteEmail"
              type="email"
              value={email}
              invalid={f.invalid}
              aria-describedby={f.describedBy}
              disabled={sending}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(validateInvite(e.target.value, people));
                if (result) setResult(null);
              }}
              onBlur={() => {
                if (email) setError(validateInvite(email, people));
              }}
            />
          )}
        </FormField>
        {result ? <Alert tone={result.tone} title={result.text} /> : null}
        <div>
          <Button type="submit" loading={sending}>
            Send invite
          </Button>
        </div>
    </form>
  );

  return (
    <div className="flex flex-col gap-8">
      {inviteMode === "dialog" ? (
        <div className="flex justify-end">
          <Button onClick={() => setInviteOpen(true)}>Invite someone</Button>
        </div>
      ) : null}
      {state === "empty" || people.length === 0 ? (
        <EmptyState title="No co-hosts yet" body="Invite someone you trust to help with messages and check ins." />
      ) : layout === "cards" ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {people.map((person) => {
            const granted = person.permissions?.granted.length ?? 0;
            const total = person.permissions?.total ?? 0;
            const shown = person.permissions?.granted.slice(0, 3) ?? [];
            const rest = granted - shown.length;
            return (
              <li key={person.id} className="flex flex-col gap-3 rounded-card p-4 ring-1 ring-neutral-900/10 transition-shadow duration-300 ease-arc hover:shadow-lift">
                <div className="flex items-start gap-3">
                  <Avatar name={person.name} photo={person.photo} size="lg" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="text-body font-medium text-neutral-900">{person.name}</p>
                    <p className="text-control text-neutral-600">{roleLabel[person.role]}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {person.role === "owner" ? <Badge tone="brand">Owner</Badge> : null}
                  {person.status === "active" ? <Badge tone="ocean">Active</Badge> : null}
                  {person.status === "invited" ? <Badge tone="ocean">Invite sent</Badge> : null}
                  {person.status === "suspended" ? <Badge>Suspended</Badge> : null}
                </div>
                {person.permissions ? (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-baseline justify-between gap-4 text-control">
                      <span className="text-neutral-600">Can do</span>
                      <span className="font-medium tabular-nums text-neutral-900">
                        {granted} of {total}
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`${person.name} can do ${granted} of ${total}`}
                      aria-valuenow={granted}
                      aria-valuemin={0}
                      aria-valuemax={total}
                      className="h-1 w-full overflow-hidden rounded-full bg-neutral-100"
                    >
                      <div className={`h-full rounded-full bg-azure-600 ${fillClass[total ? Math.round((granted / total) * 10) : 0]}`} />
                    </div>
                    <ul className="flex flex-wrap gap-2">
                      {shown.map((p) => (
                        <li key={p} className="rounded-full border border-neutral-150 px-3 py-1 text-control font-medium text-neutral-900">
                          {p}
                        </li>
                      ))}
                      {rest > 0 ? <li className="rounded-full border border-neutral-150 px-3 py-1 text-control font-medium text-neutral-600">+{rest} more</li> : null}
                    </ul>
                  </div>
                ) : null}
                {person.lastActive ? <p className="text-control text-neutral-600">{person.lastActive}</p> : null}
                {onManage || person.role === "co-host" ? (
                  <div className="mt-auto flex flex-wrap items-center gap-2">
                    {onManage ? (
                      <Button variant="outline" ariaLabel={`Manage access for ${person.name}`} onClick={() => onManage(person.id)}>
                        Manage access
                      </Button>
                    ) : null}
                    {person.role === "co-host" ? (
                      <Button
                        variant="outline"
                        ariaLabel={`Remove ${person.name}`}
                        onClick={() => {
                          setRemoveError(undefined);
                          setRemoving(person);
                        }}
                      >
                        Remove
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <ul className="flex flex-col divide-y divide-neutral-150">
          {people.map((person) => (
            <li key={person.id} className="flex min-h-tap flex-wrap items-center gap-4 py-4">
              <Avatar name={person.name} photo={person.photo} size="md" />
              <div className="flex min-w-48 flex-1 flex-col">
                <p className="text-control font-semibold text-neutral-900">{person.name}</p>
                <Caption>{person.email}</Caption>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-control-sm font-semibold text-neutral-600">{roleLabel[person.role]}</span>
                {person.status === "invited" ? <Badge tone="ocean">Invite sent</Badge> : null}{person.status === "suspended" ? <Badge>Suspended</Badge> : null}
              </div>
              {person.role === "co-host" ? (
                <Button
                  variant="outline"
                  size="sm"
                  ariaLabel={`Remove ${person.name}`}
                  onClick={() => {
                    setRemoveError(undefined);
                    setRemoving(person);
                  }}
                >
                  Remove
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      {inviteMode === "inline" ? inviteForm : null}
      {inviteMode === "dialog" ? (
        <Dialog open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite someone" description="They get an email with a link to join this listing." size="sm">
          {inviteForm}
        </Dialog>
      ) : null}

      <ConfirmDialog
        open={removing !== null}
        onCancel={() => setRemoving(null)}
        onConfirm={confirmRemove}
        title={removing ? `Remove ${firstName(removing.name)} as a co-host?` : "Remove this co-host?"}
        body={removing ? `${firstName(removing.name)} will lose access to this listing's calendar, messages and bookings.` : ""}
        confirmLabel="Remove co-host"
        cancelLabel={removing ? `Keep ${firstName(removing.name)}` : "Keep co-host"}
        tone="destructive"
        loading={removeBusy}
        error={removeError}
      />
    </div>
  );
}
