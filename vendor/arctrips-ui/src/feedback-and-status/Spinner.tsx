import { LoaderCircle } from "lucide-react";

export type SpinnerSize = 16 | 20 | 24;
export type SpinnerTone = "azure" | "current";

export type SpinnerProps = {
  size?: SpinnerSize;
  /** Read by assistive tech; never shown. */
  label?: string;
  /** current, the default, takes the colour of the surrounding text. azure paints it azure-600. */
  tone?: SpinnerTone;
};

const sizeClass: Record<SpinnerSize, string> = { 16: "size-4", 20: "size-5", 24: "size-6" };
const toneClass: Record<SpinnerTone, string> = { azure: "text-azure-600", current: "" };

/** An inline loading indicator for a short wait. For content areas use Skeleton. Server component. */
export default function Spinner({ size = 16, label = "Loading", tone = "current" }: SpinnerProps) {
  return (
    <span role="status" className="inline-flex items-center">
      <LoaderCircle size={size} strokeWidth={2} aria-hidden="true" className={["shrink-0 animate-spin", sizeClass[size], toneClass[tone]].filter(Boolean).join(" ")} />
      <span className="sr-only">{label}</span>
    </span>
  );
}
