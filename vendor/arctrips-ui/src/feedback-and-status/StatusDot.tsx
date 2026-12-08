export type StatusDotTone = "success" | "warning" | "error" | "neutral";

export type StatusDotProps = {
  tone: StatusDotTone;
  /** Required: the dot never stands alone. */
  label: string;
};

const dotClass: Record<StatusDotTone, string> = {
  success: "bg-ocean-600",
  warning: "bg-warning-fill",
  error: "bg-error-600",
  neutral: "bg-neutral-600",
};

/** A small dot with a word, for dense rows where a Badge is too heavy. Server component. */
export default function StatusDot({ tone, label }: StatusDotProps) {
  return (
    <span className="inline-flex items-center gap-2 text-control font-medium text-neutral-800">
      <span aria-hidden="true" className={["size-2 shrink-0 rounded-full", dotClass[tone]].join(" ")} />
      {label}
    </span>
  );
}
