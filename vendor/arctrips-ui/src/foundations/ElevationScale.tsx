import { Fragment } from "react";
import { colorValue, shadowTokens } from "./tokens";

type Ground = "paper" | "sunken";

export type ElevationScaleProps = {
  ground?: Ground;
};

const tiles = [
  {
    id: "hairline",
    title: "Hairline",
    utility: "ring-1 ring-neutral-900/10",
    value: `1px ring, ${colorValue("neutral-900")} at 10%`,
    use: "Every card at rest. A list row takes a neutral-150 border instead.",
    lift: "ring-1 ring-neutral-900/10",
  },
  {
    id: "lift",
    title: "Lift",
    utility: "shadow-lift",
    value: shadowTokens.lift,
    use: "A card on hover, popovers, menus, the active tab thumb and a small round control.",
    lift: "shadow-lift",
  },
  {
    id: "raise",
    title: "Raise",
    utility: "shadow-raise",
    value: shadowTokens.raise,
    use: "The search bar, dialogs, sheets, drawers, toasts and the sticky booking bar. A form shell may pair it with a hairline.",
    lift: "shadow-raise",
  },
  {
    id: "media",
    title: "Media",
    utility: "shadow-media",
    value: shadowTokens.media,
    use: "Photography: gallery tiles, hero frames and destination photos.",
    lift: "shadow-media",
  },
] as const;

/**
 * Hairline ring, lift, raise and media side by side. A card rests on the ring and
 * takes lift on hover, and never a border and a shadow together at rest. The grid
 * answers to its own frame. Server component.
 */
export default function ElevationScale({ ground = "paper" }: ElevationScaleProps) {
  return (
    <div className="@container w-full min-w-0">
      <div className={ground === "sunken" ? "rounded-card bg-neutral-50 p-6" : undefined}>
        <ul className="grid grid-cols-1 gap-8 @2xl:grid-cols-2 @5xl:grid-cols-4">
          {tiles.map((t) => (
            <li key={t.id} className={`flex min-w-0 flex-col gap-2 rounded-card bg-paper p-6 ${t.lift}`}>
              <p className="text-control font-semibold text-neutral-900">{t.title}</p>
              <p className="font-mono text-control-sm font-medium text-neutral-800">
                {t.utility.split(" ").map((word) => (
                  <Fragment key={word}>
                    <span className="inline-block">{word}</span>{" "}
                  </Fragment>
                ))}
              </p>
              <p className="font-mono text-control-sm break-words text-neutral-600">{t.value}</p>
              <p className="text-control-sm text-neutral-700">{t.use}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
