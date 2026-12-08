import type { LayoutAttrs, Placement } from "./types";

type Tone = "default" | "onNavy";

export type DividerProps = Pick<LayoutAttrs, "id"> &
  Placement & {
    orientation?: "horizontal" | "vertical";
    /** A short word centred on the line, such as "or". Horizontal only. */
    label?: string;
    /** `onNavy` is a paper hairline at 20%, as on the Whale footer. */
    tone?: Tone;
  };

const lineClass: Record<Tone, string> = { default: "bg-neutral-150", onNavy: "bg-paper/20" };
const labelClass: Record<Tone, string> = { default: "text-neutral-600", onNavy: "text-paper/80" };

export default function Divider({ orientation = "horizontal", label, tone = "default", className, id }: DividerProps) {
  if (orientation === "vertical") {
    return (
      <div
        id={id}
        role="separator"
        aria-orientation="vertical"
        className={["w-px self-stretch", lineClass[tone], className].filter(Boolean).join(" ")}
      />
    );
  }
  if (label) {
    return (
      <div
        id={id}
        role="separator"
        aria-label={label}
        className={["flex items-center gap-4", className].filter(Boolean).join(" ")}
      >
        <span aria-hidden="true" className={["h-px flex-1", lineClass[tone]].join(" ")} />
        <span aria-hidden="true" className={["text-control", labelClass[tone]].join(" ")}>
          {label}
        </span>
        <span aria-hidden="true" className={["h-px flex-1", lineClass[tone]].join(" ")} />
      </div>
    );
  }
  return <hr id={id} className={["h-px w-full border-0", lineClass[tone], className].filter(Boolean).join(" ")} />;
}
