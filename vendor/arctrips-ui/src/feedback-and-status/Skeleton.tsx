export type SkeletonShape = "line" | "block" | "circle";
export type SkeletonWidth = "full" | "3/4" | "1/2" | "1/3" | "1/4";
export type SkeletonHeight = 4 | 6 | 8 | 12 | 16 | 24;
export type SkeletonAspect = "4/3" | "3/4" | "3/2" | "16/9" | "square";
export type SkeletonTone = "default" | "onDark";

export type SkeletonProps = {
  shape?: SkeletonShape;
  /** Ignored for a circle, which is square. */
  width?: SkeletonWidth;
  /** Step of the spacing scale: 4 is h-4 (16px) up to 24 for h-24 (96px). */
  height?: SkeletonHeight;
  /** Sets the ratio and replaces height. Use it for photo frames. */
  aspect?: SkeletonAspect;
  /** Repeats a line, the last one at three quarters width. */
  lines?: number;
  /** onDark is paper at 40 percent, for a navy ground or a scrim. */
  tone?: SkeletonTone;
};

const shapeClass: Record<SkeletonShape, string> = {
  line: "rounded-control",
  block: "rounded-card",
  circle: "rounded-full",
};

const widthClass: Record<SkeletonWidth, string> = {
  full: "w-full",
  "3/4": "w-3/4",
  "1/2": "w-1/2",
  "1/3": "w-1/3",
  "1/4": "w-1/4",
};

const heightClass: Record<SkeletonHeight, string> = {
  4: "h-4",
  6: "h-6",
  8: "h-8",
  12: "h-12",
  16: "h-16",
  24: "h-24",
};

const circleClass: Record<SkeletonHeight, string> = {
  4: "size-4",
  6: "size-6",
  8: "size-8",
  12: "size-12",
  16: "size-16",
  24: "size-24",
};

const aspectClass: Record<SkeletonAspect, string> = {
  "4/3": "aspect-4/3",
  "3/4": "aspect-3/4",
  "3/2": "aspect-3/2",
  "16/9": "aspect-16/9",
  square: "aspect-square",
};

/** Whale paints skeletons neutral-50, which is 1.05:1 on paper and disappears. neutral-100 is kept on purpose. */
const groundClass: Record<SkeletonTone, string> = { default: "bg-neutral-100 animate-shimmer", onDark: "bg-paper/40 animate-shimmer" };

/**
 * The loading stand-in that mirrors the real layout. The container that holds
 * skeletons sets aria-busy; every skeleton element is hidden from assistive
 * tech. Server component.
 */
export default function Skeleton({ shape = "line", width = "full", height, aspect, lines, tone = "default" }: SkeletonProps) {
  const ground = groundClass[tone];
  if (shape === "line" && lines && lines > 1) {
    const rows = Array.from({ length: lines }, (_, i) => i);
    return (
      <div aria-hidden="true" className="flex w-full flex-col gap-2">
        {rows.map((i) => (
          <span
            key={i}
            className={[ground, shapeClass.line, heightClass[height ?? 4], i === lines - 1 ? widthClass["3/4"] : widthClass[width], "block"].join(" ")}
          />
        ))}
      </div>
    );
  }

  if (shape === "circle") {
    return <span aria-hidden="true" className={[ground, shapeClass.circle, circleClass[height ?? 12], "block shrink-0"].join(" ")} />;
  }

  const size = aspect ? aspectClass[aspect] : heightClass[height ?? (shape === "line" ? 4 : 24)];
  return <span aria-hidden="true" className={[ground, shapeClass[shape], widthClass[width], size, "block"].join(" ")} />;
}
