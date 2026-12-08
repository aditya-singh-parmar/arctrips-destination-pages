/**
 * Demo posts for the editorial category. The channels and post types follow
 * the owner's media plan: three channels (Arc Fishing, Arc Stays, Arc
 * Outdoors) and three post types (Guide, Review, Report). The voice is the
 * Guide: trusted, specific and honest about what disappointed. Every post,
 * name, report and review here is demo content, not a real recommendation.
 */
import { formatTime } from "./format";
import { hosts, photos, reviews } from "./fixtures";
import type { Photo, Review } from "./types";

export const topics = ["Arc Fishing", "Arc Stays", "Arc Outdoors"] as const;
export type Topic = (typeof topics)[number];

export const postKinds = ["Guide", "Review", "Report"] as const;
export type PostKind = (typeof postKinds)[number];

export type PostAuthor = {
  name: string;
  role: string;
  avatar?: Photo;
};

export type PostQuote = { name: string; place?: string; detail?: string };

export type PostBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "list"; ordered?: boolean; items: readonly string[] }
  | { type: "figure"; photo: Photo; caption?: string; credit?: string; size?: "text" | "wide" | "full" }
  | { type: "quote"; text: string; cite: PostQuote }
  | { type: "callout"; title?: string; text: string; tone?: "ocean" | "brand" };

export type Post = {
  slug: string;
  title: string;
  dek: string;
  topic: Topic;
  kind: PostKind;
  readingMinutes: number;
  /** ISO date. */
  publishedAt: string;
  author: PostAuthor;
  hero: Photo;
  body: PostBlock[];
};

/** Lower case, hyphenated: "Arc Fishing" becomes "arc-fishing". */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** The anchor id of a heading. A prefix keeps ids unique when two articles share a page. */
export function headingId(text: string, prefix = ""): string {
  return `${prefix}${slugify(text)}`;
}

export type TocItem = { id: string; label: string };

/** The h2 headings of a body, for TableOfContents. Pass the same prefix to ArticleBody. */
export function tocItems(blocks: readonly PostBlock[], idPrefix = ""): TocItem[] {
  return blocks.flatMap((block) =>
    block.type === "heading" && block.level === 2 ? [{ id: headingId(block.text, idPrefix), label: block.text }] : [],
  );
}

export const defaultPostHref = (post: Pick<Post, "slug">): string => `/blog/${post.slug}`;
export const defaultTopicHref = (topic: Topic): string => `/blog/topic/${slugify(topic)}`;

const WORDS_PER_MINUTE = 220;

function wordsOf(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

/** Whole minutes at 220 words a minute, never under 1. */
export function estimateReadingMinutes(blocks: readonly PostBlock[]): number {
  const words = blocks.reduce((sum, block) => {
    if (block.type === "list") return sum + block.items.reduce((n, item) => n + wordsOf(item), 0);
    if (block.type === "figure") return sum + wordsOf(block.caption ?? "");
    if (block.type === "callout") return sum + wordsOf(`${block.title ?? ""} ${block.text}`);
    return sum + wordsOf(block.text);
  }, 0);
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

const sam: PostAuthor = { name: "Sam Vandervalk", role: "Founder, ArcTrips" };
const dev: PostAuthor = { name: hosts.dev.name, role: "Charter skipper, Tofino", avatar: hosts.dev.avatar };
const jonah: PostAuthor = { name: hosts.jonah.name, role: "Naturalist and tour host, Tofino" };

const [priya, tom, hannah] = reviews;
const quoteFrom = (review: Review): Extract<PostBlock, { type: "quote" }> => ({
  type: "quote",
  text: review.body,
  cite: { name: review.author, place: review.place, detail: review.listingTitle },
});

const p = (text: string): PostBlock => ({ type: "paragraph", text });
const h2 = (text: string): PostBlock => ({ type: "heading", level: 2, text });
const h3 = (text: string): PostBlock => ({ type: "heading", level: 3, text });

type PostInput = Omit<Post, "readingMinutes">;
const post = (input: PostInput): Post => ({ ...input, readingMinutes: estimateReadingMinutes(input.body) });

/** Newest first. */
export const posts: Post[] = [
  post({
    slug: "the-mistake-most-first-time-visitors-make-in-tofino",
    title: "The mistake most first-time visitors make in Tofino",
    dek: "It is not a bad booking. It is a full calendar with no room for the weather.",
    topic: "Arc Outdoors",
    kind: "Guide",
    publishedAt: "2026-06-14",
    author: sam,
    hero: photos.surf,
    body: [
      p("The mistake I see most often is not a bad booking. It is a full calendar. A visitor arrives for three days with a whale tour on Friday, a charter on Saturday, a surf lesson on Sunday and a dinner reservation every night. Then the wind comes up on Saturday, the charter is called off, and the trip has no room to move."),
      p("Tofino and Ucluelet sit on the open Pacific. The weather decides what you can do, and it changes faster than a forecast three days out can tell you. Plan for that and the trip gets better. Ignore it and the trip gets tight."),
      h2("Why it happens"),
      p("Every booking page shows you one good thing at a time. A whale tour looks great, so you book it. A charter looks great, so you book that too. Nobody shows you the weekend as a whole, and nobody mentions that all the good things need the same calm day."),
      p("The other reason is worry about missing something. Three days feels short, so people fill it. But a full calendar is a fragile one, and the trips people remember are rarely the ones that ran exactly to plan."),
      h2("Book the boat early in your stay"),
      p("Anything on the water can move or cancel for wind, swell or fog. Put those trips on your first or second day, not your last. If a trip is called off, you still have days left to try again."),
      { type: "callout", tone: "ocean", title: "A rule that works", text: "Leave one day of your trip with nothing booked. If the weather holds, walk a beach. If it does not, you have a day to spare." },
      h2("Give each day one plan, not four"),
      p("The drive between Ucluelet and Tofino takes about 40 minutes when the road is clear, and the stops along the way are the reason to make it. Long Beach, Chesterman Beach and Cox Bay are each worth an hour or two. Trying to reach all of them in one afternoon means you see more parking lots than beaches."),
      { type: "list", items: [
        "Morning: one thing on the water or the trail, before the wind picks up.",
        "Midday: a long lunch somewhere warm.",
        "Afternoon: one beach, at low tide if you can.",
        "Evening: nothing booked, so a good sunset is never a problem.",
      ] },
      h3("A three day shape that holds up"),
      { type: "list", ordered: true, items: [
        "Day one: the trip you would most hate to miss, early, so there is time to try again.",
        "Day two: a trail or a beach, chosen by that morning's forecast.",
        "Day three: a slow morning, a late lunch, and the long way home.",
      ] },
      p("That leaves room for a cancelled boat without ruining the trip, and room for a good afternoon to run long."),
      { type: "figure", photo: photos.boardwalk, size: "wide", caption: "A boardwalk through old-growth cedar, one of the easiest ways to spend a wet morning.", credit: "ArcTrips" },
      h2("Read the tide before you plan the beach"),
      p("Big Beach and Chesterman Beach look different at low tide and at high tide. At low tide the sand opens up and you can walk for a long time. At high tide, some routes are gone. Check a tide table the night before and plan your beach hour around it."),
      h3("What to wear"),
      p("Layers, a rain jacket that keeps out rain, and shoes you do not mind getting wet. A warm afternoon can turn cold in twenty minutes when the fog comes in."),
      quoteFrom(hannah),
      h2("What I would do differently"),
      p("Every trip I have planned with a full schedule, I have wished I had left more open. The best days I have had here started with a plan and finished with something else."),
      p("Ask your host what they would do with a wet day. Locals have a list: a warm cafe, a short walk under the cedars, a beach that is better in the rain than in the sun. It is the most useful question I know, and almost nobody asks it."),
    ],
  }),
  post({
    slug: "a-fishing-report-from-the-ucluelet-shelf-week-of-8-june",
    title: "A fishing report from the Ucluelet shelf, week of 8 June",
    dek: "Two trips, steady halibut, and a chinook bite that took some patience.",
    topic: "Arc Fishing",
    kind: "Report",
    publishedAt: "2026-06-12",
    author: dev,
    hero: photos.boatBlue,
    body: [
      p(`Two trips this week, on Tuesday and Thursday. Both left Tofino harbour at ${formatTime("06:00")} and ran south to fish the Ucluelet shelf. Here is what we found, including the part that did not go to plan.`),
      h2("Conditions"),
      { type: "list", items: [
        "Wind: light from the west in the morning, building after noon on both days.",
        "Swell: low and long, easy on the boat.",
        "Water: clean, with a good colour change near the edge of the shelf.",
        "Tide: the best bite came on the last of the ebb.",
      ] },
      { type: "figure", photo: photos.boatLighthouse, size: "wide", caption: "Running out over calm water on Thursday morning.", credit: "Dev Sandhu" },
      h2("Halibut"),
      p("Steady on both days. Fish came from the deeper drops, and the bite was strongest when we fished slowly and let the boat drift square to the current. Most were good fish for the table rather than trophies."),
      p("We lost one good halibut at the boat on Tuesday when the hook pulled free. It happens, and it is part of why I never promise fish. What I can promise is that we will fish the right water for as long as the day allows."),
      h2("Chinook"),
      p("Fair, and slower than I hoped on Thursday. We saw fish show on the sounder near the bait, but they were fussy. A change to smaller herring and a slower troll brought the first chinook of the day well after nine. If you are booking for the coming week, plan on halibut as the main event and chinook as a bonus."),
      h2("Lingcod and the crowd"),
      p("Lingcod showed up on both trips over the shallower rocky ground and made good eating. Ask your skipper about the rules for anything that is not halibut or salmon, since limits for lingcod and rockfish differ by area and change through the year."),
      p("Weekday water was quiet. By Thursday more boats had found the shelf, and the bite slowed once the fleet arrived. If you can choose, a Tuesday is kinder than a Thursday."),
      { type: "callout", tone: "brand", title: "How to read this report", text: "It is one skipper's week on the water. Conditions change day to day, and your skipper will tell you what they are seeing on the morning you go." },
      h2("What I would do next week"),
      p("Fish the same water, start earlier, and be ready to move to shallower ground if the wind builds before noon. Ask your own skipper the same question before you book."),
    ],
  }),
  post({
    slug: "what-to-ask-before-you-book-a-halibut-charter",
    title: "What to ask before you book a halibut charter",
    dek: "Most reviews tell you how the day felt. These questions tell you how it was run.",
    topic: "Arc Fishing",
    kind: "Guide",
    publishedAt: "2026-06-10",
    author: sam,
    hero: photos.fishing,
    body: [
      p("Most charter reviews tell you how the day felt. Very few tell you how the day was run. A good trip and a poor one can carry the same five stars, so the questions you ask before you book matter more than the number next to the name."),
      h2("Why reviews only tell you part of it"),
      p("People review the fish they caught and the mood on the boat. Both depend on luck as much as skill. The skipper you want gives you a great day in calm water and a fair day in rough water, and a review rarely separates the two."),
      p("Read the recent reviews first, and read the middling ones. The three star reviews usually say what actually happened."),
      h2("Questions worth asking"),
      { type: "list", ordered: true, items: [
        "How many guests do you take, and how many rods fish at once?",
        "How long is the day, and how much of it is spent fishing rather than running?",
        "What is included: licence help, tackle, bait, fish cleaning, lunch?",
        "What happens if the weather cancels the trip: a refund or a new date?",
        "What do you do if the halibut are not biting?",
        "Who is the skipper, and how long have they fished this water?",
      ] },
      { type: "callout", tone: "brand", title: "A tidal-waters licence is required", text: `Sport fishing in British Columbia tidal waters needs a licence from Fisheries and Oceans Canada. Ask whether the charter helps you set it up before the day, so it is not a rush at the dock at ${formatTime("06:00")}.` },
      { type: "figure", photo: photos.fishing, size: "text", caption: "An angler with a bent rod on the back deck of a charter boat off Tofino.", credit: "ArcTrips" },
      h2("What to bring"),
      { type: "list", items: [
        "Rain gear and a warm layer, even in July.",
        "Soft-soled shoes that will not mark the deck.",
        "Sunglasses and sunscreen.",
        "Lunch and water, unless the trip includes them.",
        "A cooler for your fish.",
        "Your seasickness remedy, taken before you leave the dock and not after.",
      ] },
      quoteFrom(tom),
      h2("Signs to slow down"),
      { type: "list", items: [
        "A price far below every other charter in the harbour.",
        "No clear answer on what happens when the weather cancels.",
        "Photos that show only the biggest fish, and never the boat.",
        "Vague answers about how many guests are on board.",
      ] },
      p("None of these is proof of a bad trip. Any one of them is a reason to ask one more question before you pay."),
      h2("The short version"),
      p("A good charter answers these questions before you ask them. If it does not, that tells you something too."),
    ],
  }),
  post({
    slug: "this-cabin-looked-perfect-online-heres-what-we-found",
    title: "This cabin looked perfect online. Here's what we found.",
    dek: "Two nights in the Timber cabin above Big Beach, including what the photos leave out.",
    topic: "Arc Stays",
    kind: "Review",
    publishedAt: "2026-06-02",
    author: sam,
    hero: photos.cabinFront,
    body: [
      p("The photos of the Timber cabin above Big Beach are good, and the cabin is better than most I see online. There are still things a photo does not show. Here is what we found after two nights."),
      h2("What matched the listing"),
      p("The cedar cabin has a covered porch, a wood stove, a proper kitchen and a five minute walk to Big Beach. All of that is true. The stove was stocked with dry kindling when we arrived, which is the small detail that tells you a host pays attention."),
      { type: "figure", photo: photos.aerialCabins, size: "wide", caption: "Three timber cabins and a gravel drive among tall spruce.", credit: "ArcTrips" },
      h2("What the photos did not show"),
      { type: "list", items: [
        "The bedroom is smaller than it looks. A queen bed fits, with about a step of room on each side.",
        "The walk to the beach is short, and it is uphill on the way back with a bag of wet towels.",
        "The road is quiet at night and busier in the morning, when work trucks pass.",
        "There is one bathroom, and it is a wall away from the bedroom.",
      ] },
      h2("The nights"),
      p("The stove takes about half an hour to warm the whole cabin, and on the first evening we were cool until it did. The listing says wood stove. It does not say who splits the kindling, and it does not say that the second night is easier than the first."),
      p("The kitchen is well stocked for two: one good pan, a kettle and a coffee press. It is not a kitchen for cooking for six, and the listing never claims it is."),
      h2("Would I book it"),
      p("Yes, for two people who want a quiet base and a wood stove. I would not book it for a family with children who need floor space, and I would say so before they paid."),
      quoteFrom(priya),
      { type: "callout", tone: "ocean", title: "What a review should do", text: "Tell you what matched the listing and what did not. If a place only earns praise, ask what was left out." },
    ],
  }),
  post({
    slug: "what-nobody-tells-you-about-grey-whale-season",
    title: "What nobody tells you about grey whale season",
    dek: "There are two seasons on this coast, and they are not the same trip.",
    topic: "Arc Outdoors",
    kind: "Guide",
    publishedAt: "2026-05-28",
    author: jonah,
    hero: photos.greyWhale,
    body: [
      p("There are two grey whale seasons on this coast, and most visitors only hear about one. In March and April, thousands of grey whales pass on their way north to Alaska. From about June to October, a smaller group stays to feed close to shore. They are not the same trip, and they do not feel the same."),
      h2("The spring migration"),
      p("The whales pass at a steady pace and stay on the move. You may see blows from the beach, and a boat can find them, but they are travelling rather than lingering. The whale festival held here each March and early April is built around this passage."),
      h2("The summer feeders"),
      p("The whales that stay feed on the bottom in shallow water near kelp beds and rocky shores. That makes them slower, closer and easier to watch, and it is why a tour in June can feel calmer than one in April."),
      { type: "figure", photo: photos.flukeFog, size: "text", caption: "A fluke rising from grey water on a foggy morning.", credit: "ArcTrips" },
      h2("What to expect on the boat"),
      { type: "list", items: [
        "Boats keep at least 100 metres from most whales unless the whale chooses to come closer.",
        "Some tours end with a blow and a back at a distance. That is an honest result, and worth knowing before you go.",
        "Summer mornings are often foggy, and fog hides a whale as well as a horizon.",
        "A covered boat is not the same as a warm boat, so bring layers and rain gear.",
      ] },
      h2("Choosing an operator"),
      { type: "list", items: [
        "Ask how far they stay from whales, and what they do when a whale comes closer.",
        "Ask how long the tour runs. Most take two to three hours.",
        "Ask what happens on a day with poor sightings or rough water.",
        "Ask who is on board to explain what you are seeing.",
      ] },
      p("You do not need a boat to see a grey whale. On a calm summer morning, a headland near Ucluelet or Tofino at low light is a good place to watch for a blow. It costs nothing, and it teaches you what to look for before you book a tour."),
      { type: "callout", tone: "ocean", title: "If you see one whale", text: "It is still a good trip. Ask your operator how they handle days with fewer sightings before you book." },
      h2("When I would book"),
      p("For a first trip, June to September gives you the best chance of a calm day with a whale in close. If the migration itself is what draws you, go in late March and expect wind and rain."),
    ],
  }),
  post({
    slug: "storm-watching-from-a-cabin-what-surprised-us",
    title: "Storm watching from a cabin: what surprised us",
    dek: "Three nights in December near Big Beach, and the parts the photographs never mention.",
    topic: "Arc Stays",
    kind: "Review",
    publishedAt: "2025-12-18",
    author: sam,
    hero: photos.highSurf,
    body: [
      p("Storm watching sells a picture: a stove, a blanket and a big sea. The picture is real, and the trip is not quite what it suggests. We spent three nights in a cabin near Big Beach in December and wrote down what caught us out."),
      h2("The surprises"),
      h3("The noise"),
      p("The surf is louder than you expect, and the wind is louder still. Some nights it is hard to hear each other on the porch, and easy to sleep once you stop listening for it."),
      h3("The power"),
      p("The lights went out for about an hour on the second night. The wood stove and a torch kept us comfortable. A cabin without a stove would have been a very different evening."),
      h3("The tide"),
      p("The biggest waves come when a high tide and a strong swell arrive together. Check the tide table and the marine forecast, and plan your walk for the change of tide, not the peak."),
      { type: "figure", photo: photos.houseOcean1, size: "full", caption: "A forested headland above dark rocks and surf near Ucluelet.", credit: "ArcTrips" },
      h2("What we packed, and what we should have"),
      { type: "list", items: [
        "Firewood beyond what the cabin supplied.",
        "Rain pants, not just a jacket.",
        "A torch and spare batteries.",
        "Board games, since the wifi dropped twice.",
      ] },
      p("The best hour of the trip was at dawn on the last morning. The swell had eased, the beach was empty, and the sound of it was completely different. Nobody photographs that hour, and it is the one I remember."),
      h2("Staying safe on the beach"),
      { type: "callout", tone: "brand", title: "Stay off the logs", text: "Big swells move driftwood along the beach. Watch the sea from above the log line, and never turn your back on it." },
      h2("Would I go again"),
      p("Yes, and I would book a cabin with a stove and a covered porch again. I would also bring more firewood than I thought I needed, and ask the host how the cabin does in a power cut."),
    ],
  }),
];

export function getPost(slug: string): Post | undefined {
  return posts.find((entry) => entry.slug === slug);
}

/** Up to `count` other posts, same channel first, then the newest. */
export function relatedPosts(source: Post, count = 3): Post[] {
  const others = posts.filter((entry) => entry.slug !== source.slug);
  const same = others.filter((entry) => entry.topic === source.topic);
  const rest = others.filter((entry) => entry.topic !== source.topic);
  return [...same, ...rest].slice(0, count);
}
