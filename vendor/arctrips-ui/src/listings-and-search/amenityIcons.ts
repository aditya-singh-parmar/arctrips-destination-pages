import {
  Backpack, Bath, Binoculars, Car, Check, Compass, Fish, Flame, House, LifeBuoy, PlugZap, Sailboat, Ship,
  ShowerHead, Umbrella, Users, Utensils, Waves, WashingMachine, Wifi, type LucideIcon,
} from "lucide-react";

/** One icon per amenity name. Anything not listed gets a check. */
export const amenityIcons: Record<string, LucideIcon> = {
  "Wood stove": Flame,
  "Covered porch": House,
  Kitchen: Utensils,
  Wifi,
  "Free parking": Car,
  "Outdoor shower": ShowerHead,
  "Ocean view": Waves,
  "Hot tub": Bath,
  Washer: WashingMachine,
  "EV charger": PlugZap,
  "Rods and tackle": Fish,
  Bait: Fish,
  "Fish cleaning": Fish,
  "Covered cabin": Ship,
  "Washroom on board": Ship,
  "Covered boat": Ship,
  "Naturalist guide": Binoculars,
  Binoculars,
  "Rain gear": Umbrella,
  "Kayak and paddle": Sailboat,
  "Life jacket": LifeBuoy,
  "Dry bag": Backpack,
  Guide: Compass,
  Wetsuit: Backpack,
  "Soft-top board": Waves,
  Instructor: Users,
};

export function amenityIcon(name: string): LucideIcon {
  return amenityIcons[name] ?? Check;
}
