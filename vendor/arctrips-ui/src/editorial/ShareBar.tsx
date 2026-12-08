"use client";

import { CircleAlert, Mail, Share2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { Button, CopyButton } from "../buttons-and-links";

export type ShareBarProps = {
  /** An absolute URL, or a path that is resolved against the current page when it is copied or shared. */
  url: string;
  /** The article title, used as the email subject and the share sheet title. */
  title: string;
  /** The visible title and the accessible name of the group. Default "Share this article". */
  label?: string;
};

const noSubscription = () => () => {};

/**
 * Copy link, email and, where the browser has one, the native share sheet.
 * Nothing is loaded from a third party and nothing is sent anywhere by the
 * component. Client component.
 */
export default function ShareBar({ url, title, label = "Share this article" }: ShareBarProps) {
  const absolute = useSyncExternalStore(
    noSubscription,
    () => new URL(url, window.location.href).href,
    () => url,
  );
  const canShare = useSyncExternalStore(
    noSubscription,
    () => typeof navigator.share === "function",
    () => false,
  );
  const [failed, setFailed] = useState(false);

  async function share() {
    setFailed(false);
    try {
      await navigator.share({ title, url: absolute });
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (!(error instanceof DOMException && error.name === "AbortError")) setFailed(true);
    }
  }

  const mailto = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(absolute)}`;

  return (
    <div role="group" aria-label={label} className="flex flex-col gap-3 md:flex-row md:items-start md:gap-6">
      <p className="text-control font-semibold text-neutral-900 md:flex md:min-h-tap md:items-center">{label}</p>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start gap-3">
          <CopyButton value={absolute} label="Copy link" copiedLabel="Link copied" ariaLabel={`Copy link to ${title}`} />
          <Button variant="outline" size="sm" iconStart={Mail} href={mailto} ariaLabel={`Email ${title}`}>
            Email
          </Button>
          {canShare ? (
            <Button
              variant="outline"
              size="sm"
              iconStart={Share2}
              ariaLabel={`Share ${title}`}
              onClick={() => {
                void share();
              }}
            >
              Share
            </Button>
          ) : null}
        </div>
        {failed ? (
          <p role="alert" className="inline-flex items-center gap-2 text-control-sm text-error-700">
            <CircleAlert size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
            The share sheet did not open. Copy the link instead.
          </p>
        ) : null}
      </div>
    </div>
  );
}
