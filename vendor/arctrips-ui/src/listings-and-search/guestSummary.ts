import { formatCount } from "../lib/format";

export type GuestValue = { adults: number; children: number; infants: number; pets?: number };

/** "3 guests", "3 guests, 1 infant" or "3 guests, 1 pet". Infants and pets are listed apart because they do not count toward capacity. */
export function guestSummary(value: GuestValue): string {
  const parts = [formatCount(value.adults + value.children, "guest", "guests")];
  if (value.infants > 0) parts.push(formatCount(value.infants, "infant", "infants"));
  if ((value.pets ?? 0) > 0) parts.push(formatCount(value.pets ?? 0, "pet", "pets"));
  return parts.join(", ");
}
