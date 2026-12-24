"""Writes the activities of Tofino, Ucluelet and Victoria into content/towns/<town>.json from Herm's articles.

Each activity: the article sections that list places become groups of places; the other sections (seasons, safety,
what to wear) are kept as sections. Places that only the town record has keep their own text. Order: D-50, H37, H43.
usage: python3 scripts/content/build_activities.py   (after import_articles.py; safe to run again)"""
import json, os, re, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../.."))
base = lambda t: f"{ROOT}/content/towns/{t}.json"
SKIP = re.compile(r"^(final (thoughts|word)|quick reference|key information$)", re.I)
norm = lambda t: re.sub(r"[^a-z0-9]+", " ", re.sub(r"^\d+\.\s*", "", t).lower().replace("mackenzie", "mackenzie")).strip()

# town -> [(activity, name or None, article or None, {place section: group title}, sections to leave out, places kept from the record)]
PLAN = {
    "tofino": [
        ("whale-watching", None, "whale-watching", {}, [], None),
        ("fishing", None, None, {}, [], "species"),
        ("surfing", None, "surfing", {}, ["Best Surf Beaches in Tofino"], lambda n: n not in ("Pacific Surf School", "Surf Sister")),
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
        ("kayaking", None, "kayaking", {"Easy Kayaking in Ucluelet": "Easy", "Easy to Moderate Kayaking Near Ucluelet": "Easy to moderate", "Moderate Kayaking Near Ucluelet": "Moderate", "Advanced Kayaking Near Ucluelet": "Moderate to advanced"}, [], None),
        ("storm-watching", None, None, {}, [], "all"),
        ("birding", "Birdwatching", "birding", {}, [], None),
        ("restaurants", None, None, {}, [], "all"),
    ],
    "victoria": [
        ("landmarks", "World-known landmarks", "landmarks", {"World-Known Landmarks": ""}, ["Art and History Lovers", "Outdoor Attractions", "Other Interesting Places"], None),
        ("whale-watching", "Whale watching", "whale-watching", {}, [], None),
        ("kayaking", None, "kayaking", {"Best places to kayak in Victoria": ""}, [], None),
        ("arts-and-history", "Arts and history", "landmarks", {"Art and History Lovers": ""}, ["World-Known Landmarks", "Outdoor Attractions", "Other Interesting Places"], None),
        ("hiking", None, "hiking", {"Best scenic walks in Victoria": "Scenic walks", "Best beaches and relaxed coastal walks": "Beaches and coastal walks", "Best Nature Walks & Urban Gardens": "Gardens in the city", "Best nature hikes & viewpoints": "Hikes and viewpoints", "Best nature walks & easy park trails": "Easy park trails", "Best long walks & multi-use trails near Victoria": "Long walks and shared trails"}, [], None),
        ("birding", "Birdwatching", "birding", {"Best Places for Birdwatching in Victoria": ""}, [], None),
    ],
}
INTRO = {
    ("ucluelet", "bear-watching"): "Black bears come down to the shore at low tide to turn over rocks for food. Boat tours watch them from a respectful distance.",
    ("ucluelet", "birding"): "Birds from shore, on the trails, from a kayak or offshore by boat, with more than 300 species recorded in the national park next door.",
    ("victoria", "landmarks"): "The harbor, the Parliament Buildings, the Empress and the Butchart Gardens: the places people picture when they think of Victoria.",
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
FIX = {("tofino", "surfing", "Long Beach"): "0828cd37a3", ("tofino", "storm-watching", "Long Beach"): "bb4066e61a"}
# One beach, one name
SAME = [("usually from March through November", "usually from March through October"), ("Grey, Humpback, Orca", "Gray, Humpback, Orca"), ("North of Long Beach past Florencia, inside", "At the south end of Long Beach, past Florencia, inside"), ("Tinwis Beach, formerly Mackenzie Beach", "Tinwis Beach (Mackenzie Beach)"), ("Mackenzie Beach / tinwis Beach", "Tinwis Beach (Mackenzie Beach)")]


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
        groups, rest, faqs = [], [], [{"q": f["question"], "a": f["answer"]} for f in art["faqs"]] if art else []
        if art:
            S = sections(art["blocks"])
            if spots == "bears":
                sub = {n: b for _, bl in S for n, b in places(bl)[0]}
                rest = [{"type": "heading", "level": 2, "text": "Black bears around Ucluelet"}, *sub["Black Bears"], {"type": "heading", "level": 2, "text": "Bear watching tours"}, *sub["Bear Watching Tours"], {"type": "heading", "level": 2, "text": "Watching bears safely"}, {"type": "list", "items": ["Never feed wildlife.", "Do not approach bears.", "Do not stop too close to bears on roads.", "Store food, coolers, and garbage safely.", "Keep dogs leashed where required.", "Follow your guide's instructions on boat and kayak tours.", "Use binoculars instead of moving closer."]}]
                faqs = [f for f in faqs if "bear" in f["q"].lower()]
            else:
                if act in ("landmarks", "arts-and-history"): faqs = [{"q": f["q"], "a": f["a"]} for f in rec.get("faqs", [])] if act == "landmarks" else []
                for title, bl in S:
                    if title in leave or SKIP.match(title): continue
                    ps, lead = places(bl); auto = spots == "auto" and len(ps) >= 3 and not re.search(r"time|season|tip|safety|wear|bring|wildlife|tour|gear|rule|what|how|why|when", title, re.I)
                    if auto or (spots != "auto" and title in spots):
                        t = title if spots == "auto" else spots[title]; L = []
                        for n, b in ps:
                            if n.startswith("Quick"): rest += [{"type": "heading", "level": 2, "text": n}, *b]; continue
                            fig = [x for x in b if x["type"] == "figure"]; ph = fig[0] if fig else None; o = photo.get(norm(n)) or next((v for k, v in photo.items() if len(k) > 8 and (k in norm(n) or norm(n) in k)), None)
                            L.append({"name": n, "img": ph["src"] if ph else (o or {}).get("img"), "alt": ph["alt"] if ph else (o or {}).get("alt"), "blocks": [x for x in b if x is not ph and not (x["type"] == "heading" and x["text"].startswith("Quick"))]})
                        if L: groups.append({"title": t, "places": L})
                        tail = [x for x in lead if x["type"] == "table"]
                        if tail and act == "kayaking" and town == "ucluelet": pass
                    elif title or bl:
                        if title: rest.append({"type": "heading", "level": 2, "text": title}); rest += bl
                        elif act not in ("landmarks", "arts-and-history"): rest += [b for b in bl if b["type"] != "figure"][:6]
        if keep == "all": groups = [{"title": "", "places": rec["places"]}]
        elif keep == "species":
            rest = [x for p in rec["places"] for x in ([{"type": "heading", "level": 2, "text": p["name"]}] + ([{"type": "figure", "src": p["img"], "w": 1000, "h": 750, "alt": p["alt"]}] if p.get("img") else []) + [{"type": "text", "text": p["text"], "note": p.get("note")}])] + rest
        elif callable(keep): groups = [{"title": "", "places": [p for p in rec["places"] if keep(p["name"])]}]
        if act == "storm-watching" and town == "ucluelet": rest += STORM
        if not faqs: faqs = rec.get("faqs", [])
        tabs.append({"id": act, "label": name or rec.get("label", act), **({"name": name} if name else {}), "intro": INTRO.get((town, act)) or rec.get("intro"), "groups": groups, "sections": rest, "faqs": faqs})
        print(f"{town:9} {act:17} groups {[(g['title'], len(g['places']), sum(bool(p.get('img')) for p in g['places'])) for g in groups]} sections {[b['text'] for b in rest if b['type'] == 'heading' and b['level'] == 2]} faqs {len(faqs)}")
    for t in tabs:
        for p in (p for g in t["groups"] for p in g["places"]):
            k = FIX.get((town, t["id"], p["name"]))
            if k: p.update(img=f"/prototype/media/articles/{k}.webp", alt=ALT[k]["alt"])
    d["tabs"] = tabs; out = json.dumps(d, ensure_ascii=False, indent=1) + "\n"
    for a, b in SAME: out = out.replace(a, b)
    open(base(town), "w").write(out)


for t in PLAN: run(t)
