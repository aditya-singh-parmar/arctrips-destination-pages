/**
 * The token values, generated from app/globals.css when the package is built
 * (tokens.generated.json). Safe on the server and the client.
 */
import themeJson from "./tokens.generated.json";

/** Every colour token in globals.css, written out so a typo fails tsc. */
export const colorNames = [
  "azure-100", "azure-200", "azure-250", "azure-300", "azure-400", "azure-500", "azure-600", "azure-700", "azure-800", "azure-deep",
  "navy",
  "ocean-100", "ocean-200", "ocean-300", "ocean-500", "ocean-600", "ocean-700", "ocean-800",
  "paper",
  "neutral-50", "neutral-100", "neutral-150", "neutral-200", "neutral-300", "neutral-400", "neutral-500", "neutral-600", "neutral-700", "neutral-800", "neutral-900",
  "success-100", "success-600", "success-700",
  "warning-100", "warning-fill", "warning-700",
  "error-100", "error-600", "error-700",
  "host-success-100", "host-success-700", "host-warning-100", "host-warning-700", "host-error-100", "host-error-600", "host-error-700",
] as const;

export type ColorToken = (typeof colorNames)[number];

export type ColorEntry = { name: ColorToken; value: string };

/** The role of each colour, copied from the colour table in DESIGN.md. */
export const colorRoles: Record<ColorToken, string> = {
  "azure-100": "Secondary and selected ground: month chips, current nav item, tinted hover.",
  "azure-200": "Hover on an azure-100 ground.",
  "azure-250": "Links on navy.",
  "azure-300": "Focus ring on dark grounds.",
  "azure-400": "Chart series 3 and decorative marks, never text.",
  "azure-500": "Outline accent on badges such as Private trip.",
  "azure-600": "The action colour: buttons, links, prices, focus ring and selected controls.",
  "azure-700": "The browse action and primary pressed.",
  "azure-800": "Text on azure-100, and the browse hover.",
  "azure-deep": "The search commit: Check availability and the search submit.",
  navy: "Footer, deep bands, the toast plate and the Instant Book badge ground.",
  "ocean-100": "Wildlife and availability badge ground.",
  "ocean-200": "Fills inside an ocean highlight.",
  "ocean-300": "The toast glyph on navy, and chart series 4.",
  "ocean-500": "The ArcTrips emerald, for illustration.",
  "ocean-600": "The commit action (money): Confirm and pay, Reserve. Chart series 2.",
  "ocean-700": "Commit hover, and the Top guide ribbon.",
  "ocean-800": "Text on ocean-100.",
  paper: "The page.",
  "neutral-50": "Muted bands, the side nav rail, outline button hover.",
  "neutral-100": "Skeleton ground.",
  "neutral-150": "Every hairline and divider.",
  "neutral-200": "Control borders.",
  "neutral-300": "Separator dots and disabled marks.",
  "neutral-400": "Disabled text.",
  "neutral-500": "Meta text at large sizes only.",
  "neutral-600": "Muted copy: meta lines, field hints, ledes under section heads.",
  "neutral-700": "Secondary body copy.",
  "neutral-800": "Running copy.",
  "neutral-900": "Ink: every heading, nav and input text.",
  "success-100": "Ground for confirmed, completed and available.",
  "success-600": "Solid success fill.",
  "success-700": "Text on success-100.",
  "warning-100": "Ground for payment failed, verification needed, rescheduled.",
  "warning-fill": "Amber fill and badge border, with neutral-900 text.",
  "warning-700": "Text on warning-100.",
  "error-100": "Ground for cancelled and invalid.",
  "error-600": "Destructive actions, invalid borders and error text.",
  "error-700": "Text on error-100.",
  "host-success-100": "Host scope only: the success ground (data-scope=host remaps success-100 to it).",
  "host-success-700": "Host scope only: text on the host success ground.",
  "host-warning-100": "Host scope only: the warning ground (remaps warning-100).",
  "host-warning-700": "Host scope only: text on the host warning ground.",
  "host-error-100": "Host scope only: the error ground (remaps error-100).",
  "host-error-600": "Host scope only: error text and invalid borders (remaps error-600).",
  "host-error-700": "Host scope only: text on the host error ground.",
};

const theme = new Map<string, string>(Object.entries(themeJson as Record<string, string>));

function need(name: string): string {
  const value = theme.get(name);
  if (value === undefined) throw new Error(`foundations: --${name} is missing from the @theme block`);
  return value;
}

const skipped = new Set(["color-transparent", "color-current"]);
// A semantic token (heading, content, link-line, ...) is an alias: its value is var(--color-...) or currentColor. Only palette steps are listed here.
const cssColors = [...theme.entries()].filter(([k, v]) => k.startsWith("color-") && !skipped.has(k) && !v.startsWith("var(") && v !== "currentColor").map(([k]) => k.slice("color-".length));
const known = new Set<string>(colorNames);
for (const name of cssColors) if (!known.has(name)) throw new Error(`foundations: --color-${name} is in globals.css but not in colorNames`);
for (const name of colorNames) if (!cssColors.includes(name)) throw new Error(`foundations: colorNames has ${name} but globals.css does not`);

/** Every colour token, in the order globals.css defines them. */
export const colorTokens: readonly ColorEntry[] = cssColors.map((name) => ({ name: name as ColorToken, value: need(`color-${name}`) }));

export function colorValue(token: ColorToken): string {
  return need(`color-${token}`);
}

export type TypeTier = "statement" | "display" | "section" | "hero" | "title-lg" | "title" | "subtitle" | "panel" | "lede" | "body" | "control" | "control-sm";

export type TypeToken = {
  size: string;
  lineHeight: string;
  /** "0" when the tier sets no tracking. */
  letterSpacing: string;
  /** Undefined when the tier does not set a weight, so the element chooses. */
  fontWeight?: string;
};

function typeToken(tier: TypeTier): TypeToken {
  return {
    size: need(`text-${tier}`),
    lineHeight: need(`text-${tier}--line-height`),
    letterSpacing: theme.get(`text-${tier}--letter-spacing`) ?? "0",
    fontWeight: theme.get(`text-${tier}--font-weight`),
  };
}

export const typeTokens: Record<TypeTier, TypeToken> = {
  statement: typeToken("statement"),
  display: typeToken("display"),
  section: typeToken("section"),
  hero: typeToken("hero"),
  "title-lg": typeToken("title-lg"),
  title: typeToken("title"),
  subtitle: typeToken("subtitle"),
  panel: typeToken("panel"),
  lede: typeToken("lede"),
  body: typeToken("body"),
  control: typeToken("control"),
  "control-sm": typeToken("control-sm"),
};

export const radiusTokens = {
  choice: need("radius-choice"),
  control: need("radius-control"),
  card: need("radius-card"),
  full: need("radius-full"),
} as const;

export const shadowTokens = {
  lift: need("shadow-lift"),
  raise: need("shadow-raise"),
  media: need("shadow-media"),
} as const;

export const layoutTokens = {
  wrap: need("container-wrap"),
  measure: need("container-measure"),
  lede: need("container-lede"),
  gutter: need("spacing-gutter"),
  section: need("spacing-section"),
  sidebar: need("spacing-sidebar"),
  tap: need("spacing-tap"),
} as const;
