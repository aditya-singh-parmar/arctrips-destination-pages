import { bgClass, textClass } from "./colorClasses";
import { colorRoles, colorValue, type ColorToken } from "./tokens";

type Size = "sm" | "md";

export type ColorSwatchProps = {
  token: ColorToken;
  /** Defaults to the role written in DESIGN.md. */
  role?: string;
  size?: Size;
  /** Show the value read from globals.css. Default true. */
  showValue?: boolean;
  /**
   * `ramp` is the 96px chip with the text under it. `role` is Whale's semantic
   * chip: 80px, 9px radius, 12px padding, the role name set inside in its
   * paired text colour.
   */
  appearance?: "ramp" | "role";
  /** Role mode: the name written inside the chip. */
  label?: string;
  /** Role mode: the token the label is set in. Default paper. */
  foreground?: ColorToken;
};

/** The lightest tokens sit on a paper page, so their chips carry an outline to stay visible. */
const outlined = new Set<ColorToken>(["paper", "neutral-50", "neutral-100", "neutral-150"]);

const chipClass: Record<Size, string> = {
  md: "h-24 w-full rounded-card",
  sm: "size-12 shrink-0 rounded-control",
};

/** One colour token as a chip with its name, utility, value and role. Server component. */
export default function ColorSwatch({ token, role, size = "md", showValue = true, appearance = "ramp", label, foreground = "paper" }: ColorSwatchProps) {
  if (appearance === "role") {
    const chipRole = ["flex h-20 w-full items-start rounded-control p-3", bgClass[token], textClass[foreground], outlined.has(token) ? "border border-neutral-200" : ""].filter(Boolean).join(" ");
    return (
      <div className="flex w-full min-w-0 flex-col gap-3">
        <span className={chipRole}>
          <span className="text-control font-medium">{label ?? token}</span>
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="font-mono text-control-sm break-words text-neutral-600">{`${bgClass[token]} ${textClass[foreground]}`}</p>
          {showValue ? <p className="font-mono text-control-sm break-words text-neutral-600">{`${colorValue(token)} on ${colorValue(foreground)}`}</p> : null}
          {(role ?? colorRoles[token]) ? <p className="text-control-sm text-neutral-700">{role ?? colorRoles[token]}</p> : null}
        </div>
      </div>
    );
  }
  const chip = ["block", chipClass[size], bgClass[token], outlined.has(token) ? "border border-neutral-200" : ""]
    .filter(Boolean)
    .join(" ");
  const roleLine = role ?? colorRoles[token];
  return (
    <div className={["flex min-w-0", size === "md" ? "w-full flex-col gap-3" : "items-center gap-4"].join(" ")}>
      <span aria-hidden="true" className={chip} />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-control font-semibold text-neutral-900">{token}</p>
        <p className="font-mono text-control-sm break-words text-neutral-600">{bgClass[token]}</p>
        {showValue ? <p className="font-mono text-control-sm break-words text-neutral-600">{colorValue(token)}</p> : null}
        {size === "md" && roleLine ? <p className="text-control-sm text-neutral-700">{roleLine}</p> : null}
      </div>
    </div>
  );
}
