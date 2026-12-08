import type { ReactNode } from "react";
import { Alert, StatusBadge, type AlertTone } from "../feedback-and-status";
import { bookingStatusMeta, type StatusTone } from "../feedback-and-status/status";
import type { BookingStatus as BookingStatusValue } from "../lib/types";

export type BookingStatusProps = {
  status: BookingStatusValue;
  variant?: "badge" | "banner";
  /** One plain line on what this means for the guest. It comes from the caller. */
  detail?: string;
  /** A next step for the banner, for example a ghost Button. */
  action?: ReactNode;
};

const alertTone: Record<StatusTone, AlertTone> = { success: "success", warning: "warning", error: "critical", neutral: "info" };

/**
 * Where a booking stands, as a badge or a banner. The word, the icon, the
 * tone and the emphasis come from `bookingStatusMeta`; the banner uses the
 * badge's own glyph. The detail line comes from the caller. Server component.
 */
export default function BookingStatus({ status, variant = "badge", detail, action }: BookingStatusProps) {
  const meta = bookingStatusMeta[status];
  if (variant === "banner") {
    return (
      <Alert tone={alertTone[meta.tone]} icon={meta.icon} title={meta.label} action={action}>
        {detail}
      </Alert>
    );
  }
  return <StatusBadge meta={meta} />;
}
