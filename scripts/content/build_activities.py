"""Writes the activities of Tofino, Ucluelet and Victoria into content/towns/<town>.json from Herm's articles.

Each activity: the article sections that list places become groups of places; the other sections (seasons, safety,
what to wear) are kept as sections. Places that only the town record has keep their own text. Order: D-50, H37, H43.
usage: python3 scripts/content/build_activities.py   (after import_articles.py; safe to run again)"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from import_articles import UKEE  # noqa: E402
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../.."))
base = lambda t: f"{ROOT}/content/towns/{t}.json"
SKIP = re.compile(r"^(final (thoughts|word)|key information$)", re.I)
norm = lambda t: re.sub(r"[^a-z0-9]+", " ", re.sub(r"^\d+\.\s*", "", t).lower().replace("mackenzie", "mackenzie")).strip()

# town -> [(activity, name or None, article or None, {place section: group title}, sections to leave out, places kept from the record)]
PLAN = {
    "tofino": [
        ("whale-watching", None, "whale-watching", {}, [], None),
        ("fishing", None, None, {}, [], "species"),
        ("surfing", None, "surfing", {"Best Surf Beaches in Tofino": ""}, [], None),
        ("beaches", None, "beaches", "auto", [], None),
        ("hiking", None, "hiking", "auto", [], None),
        ("storm-watching", None, "storm-watching", {"Best Places for Storm Watching in Tofino": ""}, [], None),
        ("kayaking", None, "kayaking", "auto", [], None),
        ("birding", "Birdwatching", "birding", {}, ["Best Places to See Seabirds in Tofino"], lambda n: n in ("Tofino Harbour", "Chesterman Beach", "Long Beach", "Wickaninnish Beach", "Grice Bay and the mudflats", "Clayoquot Sound, by boat")),
        ("restaurants", None, None, {}, [], "all"),
    ],
    "ucluelet": [
        ("fishing", "Salmon and halibut fishing", "fishing", {}, [], "species"),
        ("whale-watching", None, "whale-watching", {"Best Wildlife Watching Spots in Ucluelet": ""}, [], None),
        ("bear-watching", None, "whale-watching", "bears", [], None),
        ("hiking", None, "hiking", {"Is Hiking in Ucluelet Easy?": "Trails in Ucluelet", "Best Nearby Hikes in Pacific Rim National Park": "Nearby hikes in Pacific Rim National Park", "Bigger Nearby Adventures": "Multi-day hikes and wilderness trips"}, [], None),
        ("kayaking", None, "kayaking", {"Easy Kayaking in Ucluelet": "Easy", "Easy to Moderate Kayaking Near Ucluelet": "Easy to moderate", "Moderate Kayaking Near Ucluelet": "Moderate", "Advanced Kayaking Near Ucluelet": "Advanced"}, [], None),
        ("storm-watching", None, None, {}, [], "all"),
        ("birding", "Birdwatching", "birding", {}, [], None),
        ("restaurants", None, None, {}, [], "all"),
    ],
    "victoria": [
        ("landmarks", "World-known landmarks", "landmarks", {"World-Known Landmarks": "The landmarks", "Outdoor Attractions": "Outdoor attractions", "Other Interesting Places": "Other interesting places"}, ["Art and History Lovers"], None),
        ("whale-watching", "Whale watching", "whale-watching", {}, [], None),
        ("kayaking", None, "kayaking", {"Best places to kayak in Victoria": ""}, [], None),
        ("arts-and-history", "Arts and history", "landmarks", {"Art and History Lovers": ""}, ["World-Known Landmarks", "Outdoor Attractions", "Other Interesting Places"], None),
        ("hiking", None, "hiking", {"Best scenic walks in Victoria": "Scenic walks", "Best beaches and relaxed coastal walks": "Beaches and coastal walks", "Best Nature Walks & Urban Gardens": "Gardens in the city", "Best nature hikes & viewpoints": "Hikes and viewpoints", "Best nature walks & easy park trails": "Easy park trails", "Best long walks & multi-use trails near Victoria": "Long walks and shared trails"}, [], None),
        ("birding", "Birdwatching", "birding", {"Best Places for Birdwatching in Victoria": ""}, [], None),
    ],
}
# Whale watching has its own page, which carries these
ELSEWHERE = {("victoria", "landmarks"): {"Whale Watching", "Seasonal Highlights and Wildlife", "Top-Rated Tour Operators"}}
INTRO = {
    ("ucluelet", "bear-watching"): "Black bears come down to the shore at low tide to turn over rocks for food. Boat tours watch them from a respectful distance.",
    ("ucluelet", "birding"): "Birds from shore, on the trails, from a kayak or offshore by boat, with more than 300 species recorded in the national park next door.",
    ("victoria", "landmarks"): "The harbor, the Parliament Buildings, the Empress and the Butchart Gardens, then the drives, parks and old streets around them.",
    ("victoria", "arts-and-history"): "Museums, a cathedral, a childhood home and the narrowest street in Canada, most of them a walk from the harbor.",
    ("victoria", "birding"): "Lagoons, breakwaters and Garry oak hills put waterfowl, shorebirds and raptors within a short trip of downtown.",
}
STORM = [
    {"type": "heading", "level": 2, "text": "Is Ucluelet or Tofino better for storm watching?"},
    {"type": "paragraph", "text": "Both towns offer excellent storm watching experiences."},
    {"type": "table", "head": ["Ucluelet", "Tofino"], "rows": [["Rocky headlands", "Wide sandy beaches"], ["Waves breaking against rocks", "Ocean swells rolling onto beaches"], ["Rugged coastal scenery", "Open beach scenery"], ["Coastal cabins and cliffside properties", "Beachfront resorts and rentals"]]},
    {"type": "paragraph", "text": "Choose according to the setting you prefer. A safe indoor ocean view is more important than the destination itself."},
    {"type": "heading", "level": 2, "text": "Storm watching safety tips"},
    {"type": "paragraph", "text": "Large waves can reach much farther inland than expected. They may also lift heavy logs and flood normally dry areas."},
    {"type": "list", "items": ["Stay away from beaches and exposed rocks during powerful storms.", "Never stand on driftwood near the water.", "Follow all trail and beach closures.", "Keep children and pets away from rough shorelines.", "Avoid forest trails during severe winds.", "Do not leave designated paths to take photographs.", "Choose protected indoor viewing areas during extreme conditions."]},
    {"type": "paragraph", "text": "Check Parks Canada safety notices and local advisories before visiting exposed coastal areas."},
    {"type": "heading", "level": 2, "text": "What to wear for storm watching"},
    {"type": "paragraph", "text": "Bring a waterproof jacket with a hood, waterproof pants, warm layers, gloves and waterproof footwear."},
    {"type": "paragraph", "text": "Umbrellas are often difficult to use in strong coastal winds."},
    {"type": "paragraph", "text": "Pack spare clothing so you can change after spending time outside during calmer conditions."},
]


ALT = json.load(open(f"{ROOT}/content/articles/alt.json"))
# A place whose own photograph says something else: a cyclist under Surfing
SURF = {"Chesterman Beach": ("https://res.cloudinary.com/du9doarye/image/upload/f_auto,q_auto,c_fill,w_1000,h_750/guides/tofino/beaches/chesterman-beach-2", "Surfers in the water at Chesterman Beach with the sun going down behind the point"), "Cox Bay": ("/prototype/media/articles/104bbca8f1.webp", "A surfer in a dark wetsuit paddling a red board beneath a curling blue wave")}
FIX = {("tofino", "surfing", "Long Beach"): "0828cd37a3", ("tofino", "storm-watching", "Long Beach"): "bb4066e61a"}
# Facts the article gives inside its sentences or in its table, on lines of their own
# Trails the article has only in its table
ADD = {"Trails in Ucluelet": ("Brown's Beach Section",), "Nearby hikes in Pacific Rim National Park": ("Combers Beach Trail",)}
TABLE_NAME = {"Big Beach Section": "Big Beach Park Trail", "Ancient Cedars Extension": "Ancient Cedars Trail", "Rainforest Trail A": "Rainforest Trail"}
# Questions about Ucluelet that stood on a Tofino page
MOVED = {("ucluelet", "whale-watching"): [("How long are Ucluelet whale watching tours?", "Many tours are about 2.5 to 3 hours, but timing can vary. Always check the operator's current tour details."), ("When is the gray whale migration in Ucluelet?", "The main spring migration period is usually March to May. Early sightings may happen in February, and some whales may still be present into early summer.")]}
RENAME = {"Cox Bay Beach": "Cox Bay", "Incinerator Rock / Long Beach Area": "Incinerator Rock", "Tinwis Beach, Formerly Mackenzie Beach": "Tinwis Beach (Mackenzie Beach)"}
FACTS = {
    ("victoria", "landmarks", 'Scenic Marine Route'): [('Best for', 'A scenic drive or a bike ride'), ('Time needed', '45 to 60 minutes without stops, at least 3 hours with them'), ('Where', 'From the Inner Harbour along Dallas Road to Oak Bay and Mount Douglas')],
    ("victoria", "landmarks", 'Abkhazi Garden'): [('Best for', 'Garden lovers and afternoon tea'), ('Known for', 'A 1.4-acre garden begun in 1946 by Prince and Princess Abkhazi'), ('Cost', 'Often by suggested donation')],
    ("victoria", "landmarks", 'Dallas Road Beach'): [('Best for', 'Dog walks, sunsets, tide pools and storm watching'), ('Cost', 'Free, with free parking along the road')],
    ("victoria", "landmarks", 'Mount Tolmie Park'): [('Best for', 'Sunrise, sunset and city lights'), ('Known for', 'A 360-degree lookout you can drive to'), ('Cost', 'Free')],
    ("victoria", "landmarks", 'Clover Point Park'): [('Best for', 'Kite flying, ship watching and an easy, flat walk'), ('Good to know', 'Only about 17 parking stalls on the point')],
    ("victoria", "landmarks", 'Westsong Walkway'): [('Best for', 'A flat, paved harbor walk with a stroller or wheelchair'), ('Distance', '3 km'), ('Where', 'Johnson Street Bridge to West Bay Marine Village')],
    ("victoria", "landmarks", 'Thunderbird Park'): [('Best for', 'Indigenous art and photographs'), ('Known for', "Totem poles and Wawadit'la, the Mungo Martin House"), ('Where', 'Beside the Royal BC Museum')],
    ("victoria", "landmarks", 'Market Square'): [('Best for', 'Independent shops and a drink in the courtyard'), ('Where', 'Old Town, between Johnson and Pandora Streets')],
    ("victoria", "landmarks", 'Victoria Bug Zoo'): [('Best for', 'Families and rainy days'), ('Time needed', '45 to 60 minutes'), ('Where', 'Courtney Street')],
    ("victoria", "landmarks", 'Government Street'): [('Best for', 'Shopping, heritage buildings and buskers'), ('Where', 'From the Inner Harbour to Old Town')],
    ("victoria", "landmarks", 'Ogden Point Terminal'): [('Best for', 'The breakwater walk and cruise ship spotting'), ('Known for', 'A 762-meter breakwater with the Unity Wall murals')],
    ("victoria", "landmarks", 'Cattle Point Urban Star Park'): [('Best for', 'Stargazing and photography'), ('Where', 'Oak Bay, on Beach Drive'), ('Cost', 'Free')],
    ("victoria", "landmarks", 'Save-On-Foods Memorial Centre'): [('Best for', 'Victoria Royals hockey and concerts'), ('When', 'Hockey from September to March')],
    ("victoria", "landmarks", 'The Bay Centre'): [('Best for', 'Shopping and lunch out of the rain'), ('Where', 'Between Government and Douglas Streets')],
    ("ucluelet", "kayaking", "Little Beach Area"): [("Level", "Easy to moderate: more exposed than the harbor, so better with a guide or some experience")],
    ("tofino", "storm-watching", "Cox Bay"): [("Exposure", "High: wide, open and exposed to the Pacific")],
    ("tofino", "storm-watching", "Chesterman Beach"): [("Exposure", "High: a long beach where waves crash along the shore")],
    ("tofino", "storm-watching", "Long Beach"): [("Exposure", "High: wide, long and open to the ocean")],
    ("tofino", "storm-watching", "Wickaninnish Beach and Kwisitis Visitor Centre"): [("Exposure", "Low from the viewing deck, high on the beach")],
    ("tofino", "storm-watching", "Tonquin Beach"): [("Exposure", "Lower: smaller and more sheltered than the surf beaches")],
    ("tofino", "storm-watching", "Pettinger Point"): [("Best for", "Waves breaking against the cliffs"), ("Exposure", "High: a headland above the open ocean"), ("Good to know", "Stay well back from the edge. Avoid headlands that are being hit by spray.")],
    ("victoria", 'landmarks', 'Inner Harbour'): [('Best for', 'First-time visitors, waterfront walks and photographs'), ('Walk', "1.5 km along David Foster Way to Fisherman's Wharf")],
    ("victoria", 'landmarks', 'British Columbia Parliament Buildings'): [('Best for', 'Architecture and history'), ('Cost', 'Guided tours are free'), ('Where', 'On the Inner Harbour')],
    ("victoria", 'landmarks', 'Empress Hotel National Historic Site of Canada'): [('Best for', 'Afternoon tea and architecture'), ('Known for', 'A landmark on the harbor since 1908'), ('Where', 'On the Inner Harbour')],
    ("victoria", 'landmarks', 'The Butchart Gardens'): [('Best for', 'Garden lovers'), ('Known for', '55 acres of themed gardens in a former limestone quarry'), ('Where', 'Brentwood Bay')],
    ("victoria", 'landmarks', 'Craigdarroch Castle'): [('Best for', 'History and stained glass'), ('Known for', 'A four-story mansion built between 1887 and 1890'), ('Where', 'Rockland')],
    ("victoria", 'landmarks', "Fisherman's Wharf"): [('Best for', 'Seafood, floating homes and harbor seals'), ('Where', 'A walk from the Inner Harbour')],
    ("victoria", 'landmarks', "Victoria's Chinatown National Historic Site"): [('Best for', 'History, small shops and photographs'), ('Known for', "Canada's oldest Chinatown"), ('Where', 'The gate is on Fisgard Street')],
    ("victoria", 'landmarks', 'Government House and Gardens'): [('Best for', 'Quiet garden walks and views of the strait'), ('Known for', '36 acres of gardens and Garry oak'), ('Cost', 'The grounds are free')],
    ("victoria", 'landmarks', 'Bastion Square'): [('Best for', 'Summer artisan markets and history'), ('Known for', 'The site of the original Fort Victoria'), ('Where', 'Between the Inner Harbour and Government Street')],
    ("victoria", 'landmarks', 'Beacon Hill Park'): [('Best for', 'Families, gardens and picnics'), ('Known for', '200 acres, with a 127-foot totem pole and Mile 0')],
    ("victoria", 'arts-and-history', 'Royal BC Museum'): [('Best for', 'Families, history and rainy days'), ('Where', 'Across from the Parliament Buildings')],
    ("victoria", 'arts-and-history', 'Christ Church Cathedral'): [('Best for', 'Architecture and music'), ('Known for', 'A pipe organ with nearly 4,000 pipes')],
    ("victoria", 'arts-and-history', 'Carr House'): [('Best for', 'Art and literary history'), ('Known for', "Emily Carr's childhood home, built in 1863"), ('Where', 'James Bay, steps from Beacon Hill Park')],
    ("victoria", 'arts-and-history', 'Hatley Park National Historic Site'): [('Best for', 'Gardens, architecture and film fans'), ('Known for', 'A 40-room castle on 565 acres')],
    ("victoria", 'arts-and-history', 'Fan Tan Alley'): [('Best for', 'Small shops and photographs'), ('Known for', 'The narrowest street in Canada, 0.9 meters at its tightest'), ('Where', 'Chinatown')],
    ("victoria", 'arts-and-history', "St. Andrew's Cathedral"): [('Best for', 'Architecture and stained glass'), ('Known for', 'High Victorian Gothic, from 1892'), ('Where', 'Downtown')],
    ("victoria", "hiking", 'Dallas Road Waterfront Trail'): [('Difficulty', 'Easy'), ('Distance', '7.1 km'), ('Best for', 'Coastal views')],
    ("victoria", "hiking", "Inner Harbour to Fisherman's Wharf Trail"): [('Difficulty', 'Easy, flat and paved'), ('Distance', 'About 5 km'), ('Best for', 'Landmarks and harbor views')],
    ("victoria", "hiking", 'Selkirk Waterway'): [('Difficulty', 'Easy'), ('Best for', 'A quieter waterfront walk')],
    ("victoria", "hiking", 'West Song Walkway and West Bay Walkway'): [('Difficulty', 'Easy'), ('Distance', '2.9 km'), ('Best for', 'Harbor and skyline views')],
    ("victoria", "hiking", 'Gorge Waterway Park'): [('Difficulty', 'Easy, on paved paths'), ('Best for', 'Birdlife and quiet water')],
    ("victoria", "hiking", 'Cattle Point Beach'): [('Difficulty', 'Easy'), ('Best for', 'Views to the San Juan Islands and birdwatching')],
    ("victoria", "hiking", 'Cadboro Bay Beach'): [('Difficulty', 'Easy'), ('Best for', 'Families and a sandy stroll')],
    ("victoria", "hiking", 'MacAulay Point Park'): [('Difficulty', 'Easy'), ('Best for', 'Old bunkers, wildflowers and ships')],
    ("victoria", "hiking", 'Todd Inlet'): [('Difficulty', 'Easy, a gentle 20-minute descent'), ('Best for', 'A secluded inlet and industrial history')],
    ("victoria", "hiking", 'Willows Beach'): [('Difficulty', 'Easy and level'), ('Distance', 'About 1.2 km'), ('Best for', 'A low-impact morning walk')],
    ("victoria", "hiking", 'Esquimalt Lagoon'): [('Difficulty', 'Easy and flat, on gravel'), ('Best for', 'Birdwatching')],
    ("victoria", "hiking", 'Island View Beach'): [('Difficulty', 'Easy'), ('Best for', 'A long, open beach walk')],
    ("victoria", "hiking", 'Fort Rodd Hill and Fisgard Lighthouse'): [('Difficulty', 'Easy'), ('Best for', 'History and a lighthouse by the sea')],
    ("victoria", "hiking", 'Government House Grounds'): [('Difficulty', 'Easy, largely level gravel'), ('Best for', 'Free gardens near downtown')],
    ("victoria", "hiking", 'Abkhazi Garden'): [('Difficulty', 'Easy'), ('Best for', 'A slow garden visit with a teahouse')],
    ("victoria", "hiking", 'Beacon Hill Park'): [('Difficulty', 'Easy'), ('Best for', 'Gardens, ponds and shoreline near downtown')],
    ("victoria", "hiking", 'Mount Tolmie and Gonzales Hill'): [('Difficulty', 'Short, on rocky trails'), ('Best for', 'City views and sunset')],
    ("victoria", "hiking", 'High Rock Park'): [('Difficulty', 'Short but steep'), ('Best for', 'A quiet panoramic viewpoint')],
    ("victoria", "hiking", 'Goldstream Provincial Park'): [('Difficulty', 'From flat riverside walks to harder climbs'), ('Best for', 'Waterfalls, forest and fall salmon')],
    ("victoria", "hiking", 'Mount Douglas Park (PKOLS)'): [('Difficulty', 'Moderate, with gradual and technical routes'), ('Best for', '360-degree views')],
    ("victoria", "hiking", 'Mount Work Provincial Park'): [('Difficulty', 'Moderate'), ('Best for', 'A mountain hike 20 minutes from the city')],
    ("victoria", "hiking", 'Mount Finlayson'): [('Difficulty', 'Hard, with a steep scramble near the top'), ('Best for', 'Experienced hikers and big views')],
    ("victoria", "hiking", 'Swan Lake-Christmas Hill Nature Sanctuary'): [('Difficulty', 'Easy around the lake, steeper up the hill'), ('Distance', '2.5 km loop'), ('Best for', 'Turtles, ducks and herons')],
    ("victoria", "hiking", 'Thetis Lake Regional Park'): [('Difficulty', 'Easy to moderate'), ('Distance', '5 km lake loop'), ('Best for', 'Families and dog walkers')],
    ("victoria", "hiking", 'Francis/King Regional Park'): [('Difficulty', 'Easy, accessible cedar boardwalk'), ('Distance', '550 m'), ('Best for', 'All ages and abilities')],
    ("victoria", "hiking", 'Galloping Goose Regional Trail'): [('Difficulty', 'Easy, mostly flat'), ('Distance', '55 km, in any length you like'), ('Best for', 'Long walks and cycling')],
    ("victoria", "hiking", 'Lochside Regional Trail'): [('Difficulty', 'Easy and level'), ('Distance', '29 km, in any length you like'), ('Best for', 'Farmland, cycling and long walks')],
    ("victoria", "kayaking", 'The Inner Harbour'): [('Level', 'All levels, with care around boats'), ('Best for', 'Landmarks and city views')],
    ("victoria", "kayaking", 'Gorge Waterway'): [('Level', 'Beginner'), ('Best for', 'Calm water and birdwatching')],
    ("victoria", "kayaking", 'Brentwood Bay & Tod Inlet'): [('Level', 'Beginner to intermediate'), ('Best for', 'Quiet water and marine life')],
    ("victoria", "kayaking", 'Oak Bay & Cadboro Bay'): [('Level', 'Intermediate, more exposed to wind'), ('Best for', 'Islets, kelp beds and sandy beaches')],
    ("victoria", "kayaking", 'Thetis Lake & Elk Lake'): [('Level', 'Beginner'), ('Best for', 'A first time in a kayak')],
    ("victoria", "kayaking", "Fisherman's Wharf and the Outer Harbour"): [('Level', 'Intermediate, with boat and seaplane traffic'), ('Best for', 'Houseboats and wildlife')],
    ("tofino", "surfing", "Cox Bay"): [("Level", "Intermediate and up"), ("Best tide", "Mid to high"), ("Known for", "The most consistent swell in Canada")],
    ("tofino", "surfing", "Chesterman Beach"): [("Level", "Beginner at South Chesterman, intermediate at North Chesterman"), ("Best tide", "Mid"), ("Known for", "Gentle waves at the south end, longboarding and sunset sessions at the north"), ("Good to know", "Conditions change from one end to the other, so ask a surf school which suits you that day. In a big swell the south end breaks over a shallow reef and is for experienced surfers only.")],
    ("tofino", "surfing", "Long Beach"): [("Good to know", "Its open exposure makes rip currents a real hazard, and if you drift it is a long walk back along the sand. Keep a fixed point on the shore in view and check it often.")],
    ("tofino", "surfing", "Incinerator Rock"): [("Good to know", "Rip currents run strongly around the rock, and there are no lifeguards. In a big winter swell this is a place for experts only.")],
}
# One beach, one name
SAME = [("Harbour Seal", "Harbor Seal"), ("Harbour Porpoise", "Harbor Porpoise"), ("\"1.5 km\"", "\"1 km\""), ("2.5 km loop\"", "2.6 km loop\""), ("About 9 km total network", "About 8 km total network"), ("K\u02b7isitis", "Kwisitis"), ("Harbour, rocks", "Harbor, rocks"), ("Harbour, docks", "Harbor, docks"), ("Harbour walk", "Harbor walk"), ("MacKenzie Beach", "Mackenzie Beach"), ("over 130 years old", "over 125 years old"), ("usually from March through November", "usually from March through October"), ("Grey, Humpback, Orca", "Gray, Humpback, Orca"), ("North of Long Beach past Florencia, inside", "At the south end of Long Beach, past Florencia, inside"), ("Tinwis Beach, formerly Mackenzie Beach", "Tinwis Beach (Mackenzie Beach)"), ("Mackenzie Beach / tinwis Beach", "Tinwis Beach (Mackenzie Beach)"), ("Mackenzie Beach / Tinwis Beach", "Tinwis Beach (Mackenzie Beach)")]


KEYS = {"Key Info": "In short", "Skill Level": "Level", "Highlight": "Known for", "Best For": "Best for", "Best Tide": "Best tide", "Distance": "Distance", "Time": "Time needed", "Difficulty": "Difficulty", "Skill level": "Level"}


def from_table(groups, table):
    """A quick reference table says the same things of every place, so each row is read out under its own place, a fact a
    line. Returns the table when some of its rows are not among the places."""
    P = {norm(p["name"]): p for g in groups for p in g["places"]}; loose = []
    for row in table["rows"]:
        n = norm(re.sub(r"\s*/.*$", "", TABLE_NAME.get(row[0], row[0]))); p = P.get(n) or next((v for k, v in P.items() if k.startswith(n) or n.startswith(k)), None)
        if not p: loose.append(row); continue
        for h, c in zip(table["head"][1:], row[1:]):
            k = KEYS.get(h)
            if k == "Best for" and any(b["type"] == "fact" and b["label"] == "Good for" for b in p["blocks"]): continue
            if k and c and not any(b["type"] == "fact" and b["label"].lower().replace("skill ", "") in (k.lower(), {"Difficulty": "level", "Level": "difficulty"}.get(k, k.lower())) for b in p["blocks"]): p["blocks"].append({"type": "fact", "label": k, "text": c.replace("Intermediate+", "Intermediate and up")})
    return {**table, "rows": loose} if loose else None


def sections(blocks):
    """The article by level 2 heading: [(title, blocks)], the opening under ''."""
    out = [("", [])]
    for b in blocks:
        if b["type"] == "heading" and b["level"] == 2: out.append((b["text"], []))
        else: out[-1][1].append(b)
    return out


def places(blocks):
    out = []; lead = []
    for b in blocks:
        if b["type"] == "heading" and b["level"] == 3: out.append((re.sub(r"^\d+\.\s*", "", b["text"]), []))
        elif out: out[-1][1].append(b)
        else: lead.append(b)
    return out, lead


def run(town):
    d = json.load(open(base(town))); src = f"{ROOT}/sources/towns-before/{town}.json"
    if not os.path.exists(src): os.makedirs(os.path.dirname(src), exist_ok=True); json.dump(d, open(src, "w"), ensure_ascii=False, indent=1)
    old = json.load(open(src)); T = {t["id"]: t for t in old["tabs"]}; ALIAS = {"landmarks": "sights", "arts-and-history": "sights", "hiking": "walking", "whale-watching": "whales"} if town == "victoria" else {}
    photo = {}
    for t in old["tabs"]:
        for p in t["places"]:
            if p.get("img"): photo.setdefault(norm(p["name"]), {"img": p["img"], "alt": p["alt"]})
    tabs = []; every = photo
    for act, name, doc, spots, leave, keep in PLAN[town]:
        # A place borrows a photograph only from the same activity: a sunny beach does not stand for a storm
        photo = {norm(p["name"]): {"img": p["img"], "alt": p["alt"]} for p in T.get(ALIAS.get(act, act), {}).get("places", []) if p.get("img")} if act in ("storm-watching", "birding", "bear-watching") else every
        rec = T.get(ALIAS.get(act, act), {}); art = json.load(open(f"{ROOT}/content/articles/{town}--activity--{doc}.json")) if doc else None
        tables = []; groups, rest, faqs = [], [], [{"q": f["question"], "a": f["answer"]} for f in art["faqs"]] if art else []
        if art:
            S = sections(art["blocks"])
            if spots == "bears":
                sub = {n: b for _, bl in S for n, b in places(bl)[0]}
                rest = [{"type": "heading", "level": 2, "text": "Black bears around Ucluelet"}, *sub["Black Bears"], {"type": "fact", "label": "Best time", "text": "April to October, at mid to low tide"}, {"type": "fact", "label": "Where", "text": "Quiet shorelines around Ucluelet and Barkley Sound, seen from a boat"}, {"type": "fact", "label": "Good for", "text": "Families, photographers and first-time wildlife watchers"}, {"type": "heading", "level": 2, "text": "Bear watching tours"}, *sub["Bear Watching Tours"], {"type": "heading", "level": 2, "text": "Watching bears safely"}, {"type": "list", "items": ["Never feed wildlife.", "Do not approach bears.", "Do not stop too close to bears on roads.", "Store food, coolers, and garbage safely.", "Keep dogs leashed where required.", "Follow your guide's instructions on boat and kayak tours.", "Use binoculars instead of moving closer."]}]
                faqs = [f for f in faqs if "bear" in f["q"].lower()]
            else:
                if act in ("landmarks", "arts-and-history"): faqs = [{"q": f["q"], "a": f["a"]} for f in rec.get("faqs", [])] if act == "landmarks" else []
                for title, bl in S:
                    if title in leave or SKIP.match(title): continue
                    ps, lead = places(bl); auto = spots == "auto" and len(ps) >= 3 and not re.search(r"time|season|tip|safety|wear|bring|wildlife|tour|gear|rule|what|how|why|when", title, re.I)
                    if auto or (spots != "auto" and title in spots):
                        t = title if spots == "auto" else spots[title]; L = []
                        for n, b in ps:
                            n = RENAME.get(n, n)
                            if n in ELSEWHERE.get((town, act), ()): continue
                            if n.startswith("Quick"): rest += [{"type": "heading", "level": 2, "text": n}, *b]; continue
                            fig = [x for x in b if x["type"] == "figure"]; ph = fig[0] if fig else None; o = photo.get(norm(n)) or next((v for k, v in photo.items() if len(k) > 8 and (k in norm(n) or norm(n) in k)), None)
                            L.append({"name": n, "img": ph["src"] if ph else (o or {}).get("img"), "alt": ph["alt"] if ph else (o or {}).get("alt"), "blocks": [x for x in b if x is not ph and not (x["type"] == "heading" and x["text"].startswith("Quick"))]})
                        tables += [b for b in lead if b["type"] == "table"]
                        # What the article says before its first place: who a group of routes suits, and when to take a guide
                        lead = [x for x in lead if not (x["type"] == "paragraph" and x["text"].endswith(":") and x is lead[-1] or x["type"] == "paragraph" and "quick-reference guide" in x["text"])]
                        if L: groups.append({"title": t, **({"intro": [x for x in lead if x["type"] in ("paragraph", "list")]} if any(x["type"] in ("paragraph", "list") for x in lead) else {}), "places": L})
                    elif title or bl:
                        if title: rest.append({"type": "heading", "level": 2, "text": title}); rest += bl
                        elif act not in ("landmarks", "arts-and-history"): rest += [b for b in bl if b["type"] != "figure"][:6]
        for b in tables:
            left = from_table(groups, b)
            for r in list(left["rows"]) if left else []:
                g = next((g for g in groups if r[0] in ADD.get(g["title"], ())), None)
                if g: c = dict(zip(b["head"], r)); g["places"].append({"name": r[0].replace(" Section", ""), "img": None, "alt": None, "blocks": [{"type": "paragraph", "text": c["Key Info"]}] + [{"type": "fact", "label": KEYS[h], "text": c[h]} for h in ("Distance", "Time", "Difficulty", "Best For")]}); left["rows"].remove(r)
            print("   table before the places; rows without one:", [r[0] for r in left["rows"]] if left else [])
        # Tables that describe the places themselves: at the foot of the last place, or under "Quick reference"
        for g in groups:
            for p in g["places"]:
                for b in [b for b in p.get("blocks", []) if b["type"] == "table" and "Highlight" in b["head"]]: p["blocks"].remove(b); from_table(groups, b)
        i = next((i for i, b in enumerate(rest) if b["type"] == "heading" and b["text"].lower().startswith("quick reference")), None)
        if i is not None:
            j = next((j for j in range(i + 1, len(rest)) if rest[j]["type"] == "heading" and rest[j]["level"] == 2), len(rest)); T = [b for b in rest[i + 1:j] if b["type"] == "table"]
            left = [x for x in (from_table(groups, b) for b in T) if x]; print("   quick reference:", len(T), "tables, rows without a place:", [r[0] for t in left for r in t["rows"]]); del rest[i:j]
        if keep == "all": groups = [{"title": "", "places": rec["places"]}]
        elif keep == "species":
            rest = [x for p in rec["places"] for x in ([{"type": "heading", "level": 2, "text": p["name"]}] + ([{"type": "figure", "src": p["img"], "w": 1000, "h": 750, "alt": p["alt"]}] if p.get("img") else []) + [{"type": "text", "text": p["text"], "note": p.get("note")}])] + rest
        elif callable(keep): groups = [{"title": "", **({"intro": [x for t, bl in sections(art["blocks"]) if t in leave for x in bl if x["type"] in ("paragraph", "list")]} if art and leave else {}), "places": [p for p in rec["places"] if keep(p["name"])]}]
        if act == "storm-watching" and town == "ucluelet": rest += STORM
        if not faqs: faqs = rec.get("faqs", [])
        faqs += [{"q": q, "a": a} for q, a in MOVED.get((town, act), [])]
        hero = art and art.get("hero") and act not in ("arts-and-history", "bear-watching") and {"img": art["hero"]["src"], "alt": art["hero"]["alt"]}
        tabs.append({"id": act, **({"hero": hero} if hero else {}), "label": name or rec.get("label", act), **({"name": name} if name else {}), "intro": INTRO.get((town, act)) or rec.get("intro"), "groups": groups, "sections": rest, "faqs": faqs})
        print(f"{town:9} {act:17} groups {[(g['title'], len(g['places']), sum(bool(p.get('img')) for p in g['places'])) for g in groups]} sections {[b['text'] for b in rest if b['type'] == 'heading' and b['level'] == 2]} faqs {len(faqs)}")
    for t in tabs:
        for p in (p for g in t["groups"] for p in g["places"]):
            if town == "ucluelet" and t["id"] == "restaurants" and p["name"] in UKEE: p.update(img=f"/prototype/media/ucluelet/restaurants-{UKEE[p['name']][0]}.webp", alt=UKEE[p["name"]][1])
            k = FIX.get((town, t["id"], p["name"]))
            if k: p.update(img=f"/prototype/media/articles/{k}.webp", alt=ALT[k]["alt"])
            own = SURF.get(p["name"]) if t["id"] == "surfing" else None
            if own: p.update(img=own[0], alt=own[1])
            for lab, txt in FACTS.get((town, t["id"], p["name"]), []):
                if not any(b["type"] == "fact" and b["label"] == lab for b in p.get("blocks", [])): B = p.setdefault("blocks", []); B.insert(next((i for i, b in enumerate(B) if b["type"] == "heading"), len(B)), {"type": "fact", "label": lab, "text": txt})  # the facts first, then the detail
    known = {(town, t["id"], p["name"]) for t in tabs for g in t["groups"] for p in g["places"]}; lost = [k for k in FACTS if k[0] == town and k not in known]
    if lost: print("   FACTS WITHOUT A PLACE", lost)
    d["tabs"] = tabs; out = json.dumps(d, ensure_ascii=False, indent=1) + "\n"
    for a, b in SAME: out = out.replace(a, b)
    open(base(town), "w").write(out)


for t in PLAN: run(t)
