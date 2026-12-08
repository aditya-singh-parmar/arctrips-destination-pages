/**
 * Colour values from the generated tokens (app/globals.css at package build),
 * so no hex value is written in a ts or tsx file. Safe on the server and the client.
 */
import themeJson from "../foundations/tokens.generated.json";

const hex = new Map<string, string>(
  Object.entries(themeJson as Record<string, string>).flatMap(([key, value]): [string, string][] =>
    key.startsWith("color-") && /^#[0-9A-Fa-f]{6}$/.test(value) ? [[key.slice("color-".length), value.toUpperCase()]] : [],
  ),
);

/** The hex value of a colour token, for example colourHex("azure-600"). */
export function colourHex(token: string): string {
  const value = hex.get(token);
  if (!value) throw new Error(`brand: --color-${token} is not a colour token`);
  return value;
}
