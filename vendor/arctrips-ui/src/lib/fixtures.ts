/**
 * Demo data for every docs page. Realistic for Ucluelet and Tofino, never
 * filler text. Prices, fees and taxes here are illustrative demo values,
 * not ArcTrips business rules (those live in the PRDs in Confluence ADS).
 * Multi-item demos show a stay, a charter and a tour side by side:
 * use `trio`.
 */
import type { Booking, Host, Listing, Message, Payout, Photo, Review } from "./types";

const p = (file: string, alt: string, width: number, height: number): Photo => ({ src: `/photos/${file}`, alt, width, height });

export const photos = {
  cabinFront: p("cabin-front.jpg", "A cedar cabin with a covered porch and wooden steps, set among ferns.", 1600, 1200),
  cabinRow: p("cabin.jpg", "A row of five timber cabins with arched roofs on a lawn below tall spruce.", 1600, 1066),
  houseOnRocks: p("hero-house-on-ocean.jpg", "An aerial view of a house among trees on a rocky point above the open Pacific.", 1600, 884),
  houseOcean1: p("house-ocean-1.jpg", "A forested headland with homes above dark rocks and surf near Ucluelet.", 1600, 887),
  houseOcean2: p("house-ocean-2.jpg", "A house tucked into spruce on a rocky shore, with mountains behind.", 1600, 908),
  lodge: p("ucluelet-lodge.jpg", "A timber lodge in the trees below a misty green mountain.", 1600, 1066),
  aerialInlet: p("aerial-1.jpg", "An aerial view of cabins in a clearing above an inlet, with mountains beyond.", 1600, 900),
  aerialCabins: p("aerial-2.jpg", "An aerial view of three timber cabins and a gravel drive in the forest.", 1600, 900),
  boatAerial: p("boat-aerial.jpg", "A small boat crossing calm water between low islands at dawn.", 1600, 856),
  boatBlue: p("boat-blue-water.jpg", "A charter boat leaving a wake across blue water past forested islands.", 1600, 893),
  boatLighthouse: p("boat-lighthouse.jpg", "A charter boat running fast across the sound toward rocky islets.", 1600, 861),
  fishing: p("fishing-action.jpg", "An angler with a bent rod on the back deck of a charter boat off Tofino.", 1600, 893),
  salmonCatch: p("host-portrait.jpg", "A charter skipper holds up a large chinook salmon on his boat.", 1600, 1200),
  greyWhale: p("grey-whale-blow.jpg", "A grey whale surfaces and blows close to a rocky shore off Tofino.", 1600, 1066),
  flukeFog: p("grey-fluke-fog.jpg", "A whale fluke rises from grey water in the morning fog.", 1600, 662),
  flukeSunset: p("fluke-sunset.jpg", "A humpback fluke against an orange evening sky.", 1600, 1066),
  seaOtter: p("sea-otter.jpg", "Two sea otters floating in kelp.", 1600, 1066),
  canoe: p("lede-canoe.jpg", "A paddler in a long canoe on still blue water below forested hills.", 1201, 1600),
  surf: p("surf.jpg", "Two surfers with boards walking into the waves at Chesterman Beach.", 1600, 1200),
  highSurf: p("high-surf.jpg", "Winter surf breaking in front of a dark headland.", 1600, 900),
  rainforest: p("rainforest.jpg", "Tall cedars and ferns on the Rainforest Trail.", 1600, 1066),
  boardwalk: p("trail-boardwalk.jpg", "A wooden boardwalk leading through old-growth rainforest.", 1600, 800),
  salmonFire: p("salmon-fire.jpg", "Salmon fillets roasting on cedar stakes over an open fire.", 1600, 1066),
} as const;

export const hosts: Record<"mara" | "dev" | "jonah" | "ellie", Host> = {
  mara: { id: "h-mara", name: "Mara Lindqvist", since: "2019-04-02", place: "Ucluelet", responseTime: "within an hour", languages: ["English", "Swedish"], listingsCount: 3, rating: { value: 4.9, count: 214 }, bio: "Mara looks after three cabins above Big Beach and leaves a tide table in each one.", credentials: ["Ucluelet business licence"] },
  dev: { id: "h-dev", name: "Dev Sandhu", since: "2021-06-18", place: "Tofino", responseTime: "within a few hours", languages: ["English", "Punjabi"], listingsCount: 2, avatar: photos.salmonCatch, rating: { value: 4.9, count: 212 }, bio: "Dev has fished the Tofino shelf for 18 years and runs the Kestrel with one deckhand.", credentials: ["Transport Canada small vessel operator", "First aid and marine radio certified"] },
  jonah: { id: "h-jonah", name: "Jonah Tom", since: "2020-03-09", place: "Tofino", responseTime: "within an hour", languages: ["English"], listingsCount: 4, rating: { value: 4.8, count: 453 } },
  ellie: { id: "h-ellie", name: "Ellie Brandt", since: "2023-05-01", place: "Ucluelet", responseTime: "within a day", languages: ["English", "French"], listingsCount: 1, rating: { value: 4.8, count: 57 } },
};

export const listings = {
  cabin: {
    id: "l-cabin", slug: "timber-cabin-above-big-beach", title: "Timber cabin above Big Beach", category: "stay",
    place: "Ucluelet", region: "British Columbia",
    summary: "A one-bedroom cedar cabin a five minute walk from Big Beach, with a covered porch and a wood stove.",
    photos: [photos.cabinFront, photos.aerialCabins, photos.houseOcean1], price: { amount: 245, unit: "night" },
    rating: { value: 4.9, count: 128 }, host: hosts.mara, capacity: 2, bedrooms: 1, beds: 1, baths: 1,
    amenities: ["Wood stove", "Covered porch", "Kitchen", "Wifi", "Free parking", "Outdoor shower"],
    availability: "open", nextOpen: "2026-06-14",
    instantBook: true, minNights: 2, lat: 48.9100, lng: -125.5300,
  },
  house: {
    id: "l-house", slug: "house-on-the-point", title: "Four-bedroom house on the point", category: "stay",
    place: "Tofino", region: "British Columbia",
    summary: "A four-bedroom house on a rocky point above the open Pacific, ten minutes from Chesterman Beach.",
    photos: [photos.houseOnRocks, photos.houseOcean2, photos.highSurf], price: { amount: 690, unit: "night" },
    rating: { value: 4.8, count: 64 }, host: hosts.jonah, capacity: 8, bedrooms: 4, beds: 5, baths: 3,
    amenities: ["Ocean view", "Hot tub", "Kitchen", "Wifi", "Washer", "EV charger"],
    availability: "few-dates", nextOpen: "2026-07-02",
    minNights: 3, lat: 49.0750, lng: -125.8350,
  },
  charter: {
    id: "l-charter", slug: "full-day-halibut-and-salmon", title: "Full-day halibut and salmon charter", category: "charter",
    place: "Tofino", region: "British Columbia",
    summary: "Eight hours on the shelf for halibut and chinook, gear, bait and licence help included. Leaves the harbour at 6:00am.",
    photos: [photos.fishing, photos.salmonCatch, photos.boatLighthouse], price: { amount: 1450, unit: "trip" },
    rating: { value: 4.9, count: 212 }, host: hosts.dev, capacity: 4, durationHours: 8,
    amenities: ["Rods and tackle", "Bait", "Fish cleaning", "Covered cabin", "Washroom on board"],
    availability: "open", nextOpen: "2026-06-15",
    instantBook: false, vessel: "Kestrel, 32 foot covered cabin boat", lat: 49.1515, lng: -125.9070,
  },
  whale: {
    id: "l-whale", slug: "grey-whale-tour", title: "Grey whale tour from Tofino harbour", category: "whale",
    place: "Tofino", region: "British Columbia",
    summary: "A 2.5 hour tour to the feeding grounds off Vargas Island in a covered boat, with a naturalist on board.",
    photos: [photos.greyWhale, photos.flukeFog, photos.seaOtter], price: { amount: 139, unit: "person" },
    rating: { value: 4.7, count: 389 }, host: hosts.jonah, capacity: 12, durationHours: 2.5,
    amenities: ["Covered boat", "Naturalist guide", "Binoculars", "Rain gear"],
    availability: "open", nextOpen: "2026-06-14",
    instantBook: true, vessel: "Stormbird, covered tour boat", lat: 49.1290, lng: -125.7800,
  },
  paddle: {
    id: "l-paddle", slug: "ucluelet-harbour-paddle", title: "Two hours on Ucluelet Harbour", category: "paddle",
    place: "Ucluelet", region: "British Columbia",
    summary: "A guided paddle on calm harbour water, single or double kayak, for first-timers and families.",
    photos: [photos.canoe, photos.boatAerial, photos.aerialInlet], price: { amount: 89, unit: "person" },
    rating: { value: 4.8, count: 57 }, host: hosts.ellie, capacity: 8, durationHours: 2,
    amenities: ["Kayak and paddle", "Life jacket", "Dry bag", "Guide"],
    availability: "out-of-season", nextOpen: "2026-05-01",
    vessel: "Single and double kayaks", lat: 48.9450, lng: -125.6000,
  },
  surf: {
    id: "l-surf", slug: "chesterman-surf-lesson", title: "Beginner surf lesson at Chesterman Beach", category: "activity",
    place: "Tofino", region: "British Columbia",
    summary: "Two hours in the white water with a certified instructor. Wetsuit and board included.",
    photos: [photos.surf, photos.highSurf, photos.rainforest], price: { amount: 119, unit: "person" },
    host: hosts.mara, capacity: 6, durationHours: 2,
    amenities: ["Wetsuit", "Soft-top board", "Instructor"],
    availability: "sold-out", nextOpen: "2026-06-21",
    lat: 49.1068, lng: -125.8860,
  },
} satisfies Record<string, Listing>;

/** A stay, a charter and a tour, for every side-by-side demo. */
export const trio: Listing[] = [listings.cabin, listings.charter, listings.whale];
export const allListings: Listing[] = Object.values(listings);

export const bookings: Record<"cabinStay" | "charterDay" | "whaleTour" | "houseCancelled", Booking> = {
  cabinStay: {
    id: "b-1", code: "ARC-8F42QK", listing: listings.cabin, start: "2026-06-14", end: "2026-06-17", guests: 2, status: "confirmed", guestName: "Priya Nair",
    lines: [
      { label: "$245 x 3 nights", amount: 735 },
      { label: "Cleaning", amount: 95 },
      { label: "Service fee", amount: 88 },
      { label: "Taxes", amount: 107 },
    ],
  },
  charterDay: {
    id: "b-2", code: "ARC-3M19PL", listing: listings.charter, start: "2026-06-15", end: "2026-06-15", departure: "06:00", guests: 4, status: "requested", guestName: "Tom Okafor",
    lines: [
      { label: "Full-day charter, up to 4 anglers", amount: 1450 },
      { label: "Service fee", amount: 116 },
      { label: "Taxes", amount: 73 },
    ],
  },
  whaleTour: {
    id: "b-3", code: "ARC-5T60HB", listing: listings.whale, start: "2026-06-14", end: "2026-06-14", departure: "09:30", guests: 3, status: "completed", guestName: "Hannah Lee",
    lines: [
      { label: "$139 x 3 guests", amount: 417 },
      { label: "Service fee", amount: 33 },
      { label: "Returning guest credit", amount: 20, credit: true },
      { label: "Taxes", amount: 21 },
    ],
  },
  houseCancelled: {
    id: "b-4", code: "ARC-9Q27RD", listing: listings.house, start: "2026-07-02", end: "2026-07-06", guests: 6, status: "cancelled", guestName: "Marc Tremblay",
    lines: [
      { label: "$690 x 4 nights", amount: 2760 },
      { label: "Cleaning", amount: 180 },
    ],
  },
};

export const reviews: Review[] = [
  { id: "r-1", author: "Priya", place: "Vancouver", date: "2026-05-20", rating: 5, listingTitle: listings.cabin.title,
    body: "Quiet, warm and a short walk to the beach. The wood stove was ready when we arrived and Mara left a tide table on the counter." },
  { id: "r-2", author: "Tom", place: "Calgary", date: "2026-05-11", rating: 5, listingTitle: listings.charter.title,
    body: "Two halibut and a chinook by noon. Dev knew exactly where to drop and cleaned everything at the dock." },
  { id: "r-3", author: "Hannah", place: "Seattle", date: "2026-04-28", rating: 4, listingTitle: listings.whale.title,
    body: "We saw four grey whales feeding close to shore. The boat was covered, which mattered when the rain came in." },
];

export const thread: Message[] = [
  { id: "m-1", from: "guest", author: "Priya Nair", sentAt: "2026-06-02T18:04:00-07:00", body: "Hi Mara, we land in Tofino at 3:00pm on the 14th. Is a 4:30pm check in all right?" },
  { id: "m-2", from: "host", author: "Mara Lindqvist", sentAt: "2026-06-02T18:21:00-07:00", body: "That works. The key is in the lockbox by the door, and I will send the code the morning you arrive." },
  { id: "m-3", from: "system", author: "ArcTrips", sentAt: "2026-06-02T18:22:00-07:00", body: "Your stay is confirmed for 14 to 17 June." },
];

export const payouts: Payout[] = [
  { id: "p-1", date: "2026-06-18", amount: 1840, status: "scheduled", bookings: 3, destinationLabel: "RBC chequing ending 4021" },
  { id: "p-2", date: "2026-06-04", amount: 2215, status: "sent", bookings: 4, destinationLabel: "RBC chequing ending 4021" },
  { id: "p-3", date: "2026-05-21", amount: 690, status: "held", bookings: 1, destinationLabel: "RBC chequing ending 4021", note: { tone: "warning", text: "Part of this payout is held until the guest checks in." } },
];

export const places = ["Ucluelet", "Tofino", "Big Beach", "Chesterman Beach", "Ucluelet Harbour", "Vargas Island", "Long Beach"] as const;
