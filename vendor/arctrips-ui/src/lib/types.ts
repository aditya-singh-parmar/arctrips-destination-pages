/**
 * The data shapes every component takes. Components are vertical-neutral:
 * a cabin, a charter and a tour render through the same component, and the
 * category only picks an icon and a label (see lib/categories.ts).
 */

export type CategoryId = "stay" | "charter" | "whale" | "paddle" | "activity";

export type Photo = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type PriceUnit = "night" | "person" | "trip" | "hour";

export type Price = {
  /** Whole Canadian dollars. */
  amount: number;
  unit: PriceUnit;
};

export type Rating = {
  /** 0 to 5, shown with one decimal. */
  value: number;
  count: number;
};

export type Availability = "open" | "few-dates" | "sold-out" | "out-of-season";

export type Host = {
  id: string;
  name: string;
  /** ISO date the host joined. */
  since: string;
  place: string;
  avatar?: Photo;
  /** Plain words, for example "within an hour". */
  responseTime: string;
  languages: string[];
  listingsCount: number;
  /** Overall rating across the host's listings. Demo value. */
  rating?: Rating;
  /** Plain words about the host, for example a short bio. */
  bio?: string;
  /** Credentials or licences, one per line. */
  credentials?: string[];
};

export type Listing = {
  id: string;
  slug: string;
  title: string;
  category: CategoryId;
  place: string;
  region: string;
  summary: string;
  photos: Photo[];
  price: Price;
  rating?: Rating;
  host: Host;
  /** Guests for a stay, seats for a trip. */
  capacity: number;
  /** Stays only. */
  bedrooms?: number;
  /** Beds and bathrooms, for the compact card's facts. */
  beds?: number;
  baths?: number;
  /** Trips only, in hours. */
  durationHours?: number;
  amenities: string[];
  availability: Availability;
  /** ISO date of the next open date or departure. */
  nextOpen?: string;
  /** Can be booked without waiting for host approval. Shows the Instant book badge. */
  instantBook?: boolean;
  /** Trips only: the boat or vehicle, for example "Kestrel, covered cabin boat". */
  vessel?: string;
  /** Stays only: the fewest nights a booking can cover. A demo value, not a rule. */
  minNights?: number;
  /** Where the listing sits, in decimal degrees. MapPanel plots pins from these. */
  lat?: number;
  lng?: number;
};

export type PriceLine = {
  label: string;
  amount: number;
  /** A discount or credit, shown as a negative. */
  credit?: boolean;
  note?: string;
};

export type BookingStatus =
  | "requested"
  | "confirmed"
  | "changed"
  | "cancelled"
  | "completed"
  | "draft"
  | "verification"
  | "held"
  | "active"
  | "staying"
  | "declined"
  | "expired"
  | "failed"
  | "noshow";

export type Booking = {
  id: string;
  /** Guest-facing reference, for example ARC-8F42QK. */
  code: string;
  listing: Listing;
  /** ISO dates. For a trip, start and end are the same day. */
  start: string;
  end: string;
  /** 24-hour departure time for trips, for example "06:00". */
  departure?: string;
  guests: number;
  status: BookingStatus;
  lines: PriceLine[];
  guestName: string;
};

export type Review = {
  id: string;
  author: string;
  place: string;
  /** ISO date. */
  date: string;
  rating: number;
  body: string;
  listingTitle: string;
};

export type Message = {
  id: string;
  from: "guest" | "host" | "system";
  author: string;
  /** ISO date time. */
  sentAt: string;
  body: string;
};

export type Payout = {
  id: string;
  /** ISO date. */
  date: string;
  amount: number;
  status: "scheduled" | "sent" | "held";
  bookings: number;
  /** Where it goes, last four digits only, for example "RBC chequing ending 4021". */
  destinationLabel?: string;
  /** A held or failed payout explains itself. An error note reads as Failed. */
  note?: { tone: "warning" | "error"; text: string };
};
