import { CircleCheck, CircleX } from "lucide-react";
import { bgClass, textClass } from "./colorClasses";
import { colorValue, type ColorToken } from "./tokens";

type Size = "body" | "large";

export type ContrastPairProps = {
  fg: ColorToken;
  bg: ColorToken;
  size?: Size;
  sample?: string;
};

const defaultSample = "Timber cabin above Big Beach, $245 per night";

/** WCAG 2.2 AA thresholds: 4.5 for body text, 3 for large text. */
const threshold: Record<Size, number> = { body: 4.5, large: 3 };

const sampleClass: Record<Size, string> = { body: "text-body", large: "text-panel" };

/** Grounds light enough to vanish on a paper page, so the sample gets a hairline. */
const outlined = new Set<ColorToken>(["paper", "neutral-50", "neutral-100", "neutral-150"]);

/** Relative luminance of a six digit hex colour, per WCAG 2.2. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The WCAG contrast ratio between two hex colours, from 1 to 21. A pure function. */
export function contrastRatio(fgHex: string, bgHex: string): number {
  const a = luminance(fgHex);
  const b = luminance(bgHex);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/**
 * One approved pairing: the colours as they read, the measured ratio, and the
 * result in words with an icon. Server component.
 */
export default function ContrastPair({ fg, bg, size = "body", sample = defaultSample }: ContrastPairProps) {
  const ratio = contrastRatio(colorValue(fg), colorValue(bg));
  const passes = ratio >= threshold[size];
  const box = ["flex flex-1 items-center rounded-card p-6", bgClass[bg], textClass[fg], sampleClass[size], outlined.has(bg) ? "border border-neutral-150" : ""]
    .filter(Boolean)
    .join(" ");
  const need = size === "large" ? "large text, 3 to 1 needed" : "body text, 4.5 to 1 needed";
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-3">
      <p className={box}>{sample}</p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <p className="text-control font-semibold text-neutral-900 tabular-nums">{ratio.toFixed(2)}</p>
        {passes ? (
          <p className="inline-flex items-center gap-2 text-control-sm font-semibold text-success-700">
            <CircleCheck size={16} strokeWidth={2} aria-hidden="true" focusable="false" />
            Passes AA
          </p>
        ) : (
          <p className="inline-flex items-center gap-2 text-control-sm font-semibold text-error-700">
            <CircleX size={16} strokeWidth={2} aria-hidden="true" focusable="false" />
            Fails AA
          </p>
        )}
      </div>
      <p className="text-control-sm text-neutral-600">
        {fg} on {bg}, {need}
      </p>
    </div>
  );
}
