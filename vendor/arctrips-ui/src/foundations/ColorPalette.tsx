import { Stack } from "../layout-and-surfaces";
import { Heading, Text } from "../typography";
import ColorSwatch from "./ColorSwatch";
import { colorRoles, colorTokens, type ColorToken } from "./tokens";

export type PaletteGroup = "azure" | "navy" | "ocean" | "neutral" | "success" | "warning" | "error" | "roles";

export type ColorPaletteProps = {
  /** Default is every group, in the order below. */
  groups?: readonly PaletteGroup[];
  /** Show the role line under each swatch. Default true. */
  showRoles?: boolean;
};

const order: readonly PaletteGroup[] = ["roles", "azure", "navy", "ocean", "neutral", "success", "warning", "error"];

/** Whale's semantic layer: the role, the fill and the text set on it. Values are read from the tokens. */
const roles: readonly { label: string; token: ColorToken; foreground: ColorToken; role: string }[] = [
  { label: "Primary", token: "azure-600", foreground: "paper", role: "Every action. Hover is the same fill at 80%." },
  { label: "Secondary", token: "azure-100", foreground: "azure-800", role: "Tinted buttons, selected and current states. Hover is azure-200." },
  { label: "Muted", token: "neutral-50", foreground: "neutral-600", role: "Alternating bands, the side rail and outline hover." },
  { label: "Brand deep", token: "navy", foreground: "paper", role: "Footer, toast and the Instant Book ground." },
  { label: "Browse", token: "azure-700", foreground: "paper", role: "Browse and explore actions. Hover is azure-800." },
  { label: "Commit", token: "ocean-600", foreground: "paper", role: "The action that takes money. Hover is ocean-700." },
  { label: "Search", token: "azure-deep", foreground: "paper", role: "The search submit and Check availability." },
  { label: "Success", token: "success-100", foreground: "success-700", role: "Confirmed, completed, available." },
  { label: "Warning", token: "warning-100", foreground: "warning-700", role: "Payment failed, verification needed, rescheduled." },
  { label: "Destructive", token: "error-100", foreground: "error-700", role: "Cancelled and invalid. The solid fill is error-600." },
];

const groupMeta: Record<Exclude<PaletteGroup, "roles">, { heading: string; rule: string; has: (name: ColorToken) => boolean }> = {
  azure: {
    heading: "Primary: azure",
    rule: "Every action is azure. Buttons, links, focus and selected states use azure-600, and hover is the same fill at 80%.",
    has: (n) => n.startsWith("azure-"),
  },
  navy: {
    heading: "Navy",
    rule: "The footer, deep bands, the toast plate and the Instant Book badge. Headings are neutral-900 ink.",
    has: (n) => n === "navy",
  },
  ocean: {
    heading: "Ocean",
    rule: "Wildlife and availability badges, and the commit action that takes money (Confirm and pay). One action colour carries the page, so ocean is never a navigation link.",
    has: (n) => n.startsWith("ocean-"),
  },
  neutral: {
    heading: "Neutrals",
    rule: "Text a reader has to read is neutral-600 or darker. neutral-500 is for large meta text only.",
    has: (n) => n === "paper" || n.startsWith("neutral-"),
  },
  success: {
    heading: "Success",
    rule: "Three values: success-100 the ground, success-600 the solid, success-700 the text on the ground. They are the ocean values, so there is no second green.",
    has: (n) => n.startsWith("success-"),
  },
  warning: {
    heading: "Warning",
    rule: "Three values: warning-100 the ground, warning-fill the amber solid, warning-700 the text on the ground. warning-fill is a fill, never text.",
    has: (n) => n.startsWith("warning-"),
  },
  error: {
    heading: "Error",
    rule: "Three values: error-100 the ground, error-600 the solid, error-700 the text on the ground. Status colours mean status only, and come with an icon and a word.",
    has: (n) => n.startsWith("error-"),
  },
};

/**
 * Every colour token grouped by role. The grid answers to the width of its own
 * frame (container queries), so it holds in a full page, a narrow column and a
 * state grid alike. Server component.
 */
export default function ColorPalette({ groups = order, showRoles = true }: ColorPaletteProps) {
  const shown = order.filter((g) => groups.includes(g));
  return (
    <div className="@container flex w-full min-w-0 flex-col gap-12">
      {shown.map((group) => {
        if (group === "roles") {
          return (
            <div key={group} className="flex min-w-0 flex-col gap-6">
              <Stack gap={1}>
                <Heading level={3}>Semantic roles</Heading>
                <Text size="small" tone="muted">
                  The role each colour plays, with the text set on it. Components name a role, never a step.
                </Text>
              </Stack>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-8 @md:grid-cols-3 @2xl:grid-cols-4">
                {roles.map((r) => (
                  <li key={r.label} className="min-w-0">
                    <ColorSwatch token={r.token} appearance="role" label={r.label} foreground={r.foreground} role={showRoles ? r.role : ""} />
                  </li>
                ))}
              </ul>
            </div>
          );
        }
        const meta = groupMeta[group];
        const tokens = colorTokens.filter((t) => meta.has(t.name));
        return (
          <div key={group} className="flex min-w-0 flex-col gap-6">
            <Stack gap={1}>
              <Heading level={3}>{meta.heading}</Heading>
              <Text size="small" tone="muted">
                {meta.rule}
              </Text>
            </Stack>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-8 @md:grid-cols-3 @2xl:grid-cols-4">
              {tokens.map((t) => (
                <li key={t.name} className="min-w-0">
                  <ColorSwatch token={t.name} role={showRoles ? colorRoles[t.name] : ""} />
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
