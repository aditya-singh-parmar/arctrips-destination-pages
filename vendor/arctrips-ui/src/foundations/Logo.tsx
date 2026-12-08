type Colourway = "azure" | "navy" | "ink" | "slate" | "fog" | "white";
type MarkSize = "sm" | "md" | "lg";
type IconSize = "xs" | "sm" | "md" | "lg" | "xl";

type Common = {
  /** Hide the logo from assistive tech, for use inside a link that has its own label. */
  decorative?: boolean;
};

export type LogoProps = Common &
  (
    | { variant: "wordmark"; colourway?: undefined; size?: undefined }
    | { variant?: "lockup" | "mark"; colourway?: Colourway; size?: MarkSize }
    | { variant: "icon"; colourway?: undefined; size?: IconSize }
  );

const markFile: Record<Colourway, string> = {
  azure: "/logo/arctrips-mark-azure.svg",
  navy: "/logo/arctrips-mark-navy.svg",
  ink: "/logo/arctrips-mark-ink.svg",
  slate: "/logo/arctrips-mark-slate.svg",
  fog: "/logo/arctrips-mark-fog.svg",
  white: "/logo/arctrips-mark-white.svg",
};

const iconFile = "/logo/arctrips-icon.svg";

const markHeight: Record<MarkSize, string> = { sm: "h-6", md: "h-8", lg: "h-12" };

/** The app icon is square, so it is sized by width. xs is the 16px tab size, xl the 512px master. */
const iconWidth: Record<IconSize, string> = { xs: "w-4", sm: "w-6", md: "w-8", lg: "w-12", xl: "w-128" };

/**
 * The lockup is Whale's own SVG: the mark, the wordmark and the tagline
 * Predictable Excellence, in one file. Its height is never under 32px, so sm
 * and md both render 32px, and lg is the 48px footer size. Deep sea on light
 * grounds, white on navy and photography.
 */
const lockupFile = { deep: "/logo/arctrips-lockup-deep-sea.svg", white: "/logo/arctrips-lockup-white.svg" } as const;
const lockupHeight: Record<MarkSize, string> = { sm: "h-8", md: "h-8", lg: "h-12" };

/**
 * `wordmark` is "ArcTrips" set as type in navy (22px, weight 800), no tagline: the host header. The ArcTrips mark alone, in the horizontal lockup (Whale's SVG with the wordmark and tagline), or as
 * the square app icon. One file per colourway, never recoloured, never
 * stretched. Server component.
 */
export default function Logo(props: LogoProps) {
  const a11y = props.decorative ? ({ "aria-hidden": true } as const) : ({ role: "img", "aria-label": "ArcTrips" } as const);

  if (props.variant === "icon") {
    return (
      <span {...a11y} className="inline-flex max-w-full">
        <img src={iconFile} alt="" width={512} height={512} className={`h-auto max-w-full ${iconWidth[props.size ?? "md"]}`} />
      </span>
    );
  }

  if (props.variant === "wordmark") {
    return (
      <span {...a11y} className="inline-flex items-center text-wordmark text-navy">
        ArcTrips
      </span>
    );
  }

  const size = props.size ?? "md";
  const colourway = props.colourway ?? "navy";
  const mark = <img src={markFile[colourway]} alt="" width={3740} height={1667.62} className={`w-auto ${markHeight[size]}`} />;

  if (props.variant === "mark") {
    return (
      <span {...a11y} className="inline-flex">
        {mark}
      </span>
    );
  }

  const onDark = colourway === "white" || colourway === "fog";
  return (
    <span {...a11y} className="inline-flex">
      <img src={onDark ? lockupFile.white : lockupFile.deep} alt="" width={713} height={116} className={`w-auto ${lockupHeight[size]}`} />
    </span>
  );
}
