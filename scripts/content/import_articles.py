"""Turns Herm's articles (sources/, .docx or .txt) into records with their photos in place.

usage: python3 scripts/content/import_articles.py            (every article in manifest.py)
writes content/articles/<location>--<id>.json and public/prototype/media/articles/*.webp
Text is kept as written except: US spelling, no em dashes, and lines meant for the team (SEO fields, photo links,
"Coming Soon" booking lines, which the page draws itself). Alt text comes from content/articles/alt.json."""
import glob, hashlib, io, json, os, re, sys, zipfile
import xml.etree.ElementTree as ET
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from manifest import DOCS

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../.."))
OUT, MEDIA = f"{ROOT}/content/articles", f"{ROOT}/public/prototype/media/articles"
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
R = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
A = "{http://schemas.openxmlformats.org/drawingml/2006/main}"

US = [("harbour", "harbor"), ("colour", "color"), ("favourite", "favorite"), ("neighbour", "neighbor"), ("flavour", "flavor"), ("kilometre", "kilometer"), ("centimetre", "centimeter"), ("metre", "meter"), ("centre", "center"), ("theatre", "theater"), ("travelling", "traveling"), ("traveller", "traveler"), ("travelled", "traveled"), ("grey", "gray"), ("cosy", "cozy"), ("cosier", "cozier"), ("organis(?!m)", "organiz"), ("recognis", "recogniz"), ("specialis(?!t)", "specializ"), ("licence", "license"), ("catalogue", "catalog"), ("moulded", "molded"), ("jewellery", "jewelry"), ("storey", "story"), ("sheltered harbour", "sheltered harbor"), ("litre", "liter"), ("programme", "program"), ("behaviour", "behavior"), ("honour", "honor"), ("savour", "savor"), ("mould", "mold"), ("ageing", "aging"), ("Colour", "Color"), ("Flavour", "Flavor"), ("Honour", "Honor"), ("Favourite", "Favorite"), ("Neighbourhood", "Neighborhood"), ("parlour", "parlor"), ("Parlour", "Parlor"), ("towards", "toward"), ("fulfil ", "fulfill "), ("enrol ", "enroll ")]
MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December"
MON = "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec"
DAYS = "Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday"
TEAM = re.compile(r"^(?:designer|design|developer|editor|layout|web team) (?:instructions?|notes?)|^(seo title|meta ?title|meta ?description|suggested url|url slug|slug|primary keywords?|secondary keywords?|focus keywords?|keywords?|photo credits?|image credits?|photo source|image source|alt text|read more|related destination|internal links?|suggested internal links?)\s*:?|^more [a-z ]*photos here|^old version$|^display these as|^seo element$|^search intent$", re.I)
PROMO = re.compile(r"\u2192\s*$|^\S+\.(com|ca)$|coming soon|book a stay|arctrips stays|^(search|find|explore|browse|view) (accommodation|a stay|stays|available stays)|^book (whale|a fishing|your)", re.I)


def clean(t):
    t = t.replace("\u00a0", " ").replace("\ufeff", "").replace("\u200b", "")
    t = re.sub(r"https?://\S+", "", t); t = re.sub(r"\bttps://\S+", "", t)
    t = re.sub(rf"\b({MON})\.?\s*[\u2013\u2014-]\s*(?=({MON})\b)", r"\1 to ", t)
    t = re.sub(rf"\b({MONTHS}|{DAYS})\s*[\u2013\u2014-]\s*(?=({MONTHS}|{DAYS})\b)", r"\1 to ", t)
    t = re.sub(r"(\d(?::\d\d)?\s?[AaPp]\.?[Mm]\.?)\s*[\u2013\u2014-]\s*(?=\d)", r"\1 to ", t)
    t = re.sub(r"^([A-Z0-9][^.,:\u2014]{3,60}?)\s*\u2014\s*(?=[A-Z])", r"\1: ", t); t = re.sub(r"\s*\u2014\s*", ", ", t)
    t = re.sub(r"(\d\+?)\s*\u2013\s*(\$?\d)", r"\1 to \2", t); t = re.sub(r"(\$\d[\d,.]*\+?)\s*-\s*(\$?\d)", r"\1 to \2", t)
    t = re.sub(r"^([A-Z0-9][^.,:\u2013]{3,60}?)\s+\u2013\s+(?=[A-Z])", r"\1: ", t)
    t = re.sub(r"(?<=[a-z])\s*\u2013\s*(?=[A-Z][a-z]+\b)", " to ", t) if re.search(r"(January|February|March|April|May|June|July|August|September|October|November|December)\s*\u2013", t) else t
    t = re.sub(r"\s+\u2013\s+", ", ", t).replace("\u2013", "-")
    t = t.replace("\u2019", "'").replace("\u2018", "'").replace("\u201c", '"').replace("\u201d", '"')
    for a, b in US: t = re.sub(rf"\b{a}" if a[0] != "m" else rf"(?<![A-Z]){a}", b, t)
    t = re.sub(r"(^|[.!?] )Harbour(?= [a-z])", r"\1Harbor", t); t = re.sub(r"\bcancell(ed|ing)\b", lambda m: "cancel" + m.group(1), t)
    t = re.sub(r"\btinwis\b", "Tinwis", t)
    t = re.sub(r"\bArc Trips\b", "ArcTrips", t)
    t = re.sub(r"\bGrey\b(?! Nuns)", "Gray", t); t = re.sub(r"(?<=[A-Za-z])\+\d$", "", t)  # "Views+2": a citation mark
    t = t.replace("an remarkable", "a remarkable")
    # Hullo sails to Nanaimo, not Victoria (the team's own ferry guide)
    t = t.replace("Connector bus or the Hullo Fast Ferry from downtown Vancouver", "Connector bus from downtown Vancouver")
    return re.sub(r"\s+", " ", t).strip()


def slug(t): return re.sub(r"[^a-z0-9]+", "-", t.lower().replace("'", "")).strip("-")


class Photos:
    """One file per photo, however many articles use it: the team reuses the same stock photos."""
    def __init__(self):
        self.seen = []; self.first = {}
        os.makedirs(MEDIA, exist_ok=True)
    def add(self, data, near):
        im = Image.open(io.BytesIO(data)).convert("RGB")
        if min(im.size) < 240: return None
        g = list(im.convert("L").resize((17, 16), Image.LANCZOS).tobytes()); bits = [g[r * 17 + c] > g[r * 17 + c + 1] for r in range(16) for c in range(16)]
        for b, rec in self.seen:
            if sum(x != y for x, y in zip(b, bits)) <= 14 and abs(rec["w"] / rec["h"] - im.width / im.height) < .06: return rec
        k = hashlib.sha1(data).hexdigest()[:10]; im.thumbnail((1200, 1200), Image.LANCZOS)
        rec = {"src": f"/prototype/media/articles/{k}.webp", "w": im.width, "h": im.height}; path = f"{MEDIA}/{k}.webp"
        if not os.path.exists(path): im.save(path, "WEBP", quality=66, method=6)
        self.seen.append((bits, rec)); self.first[k] = near
        return rec


def docx(path):
    """Yields (kind, value, meta): ('p', text, {style, bold, list, label}), ('img', bytes, {}), ('table', rows, {})."""
    z = zipfile.ZipFile(path)
    rels = {r.get("Id"): r.get("Target") for r in ET.fromstring(z.read("word/_rels/document.xml.rels"))}
    def para(p):
        pr = p.find(f"{W}pPr"); st = ""; li = False
        if pr is not None:
            s = pr.find(f"{W}pStyle"); st = s.get(f"{W}val") if s is not None else ""; li = pr.find(f"{W}numPr") is not None
        runs = []
        for r in p.iter(f"{W}r"):
            rp = r.find(f"{W}rPr"); b = rp is not None and rp.find(f"{W}b") is not None and rp.find(f"{W}b").get(f"{W}val") not in ("0", "false")
            for bl in r.iter(f"{A}blip"):
                t = rels.get(bl.get(f"{R}embed"))
                if t: yield ("img", z.read("word/" + t.lstrip("/").replace("word/", "")), {})
            for e in r:
                if e.tag == f"{W}t": runs.append((e.text or "", b))
                elif e.tag in (f"{W}br", f"{W}tab"): runs.append(("\n" if e.tag == f"{W}br" else " ", b))
        full = "".join(t for t, _ in runs)
        # a break in the middle of a sentence is not a new paragraph
        for line in re.sub(r"(?<=[a-z,])\n(?=[a-z])", " ", full).split("\n"):
            if not line.strip(): continue
            n = sum(len(t.strip()) for t, _ in runs) or 1; bold = sum(len(t.strip()) for t, b in runs if b) / n
            lead = ""
            for t, b in runs:
                if not b and t.strip(): break
                lead += t
            yield ("p", line, {"style": st, "bold": bold > .9, "list": li, "lead": lead.strip()})
    for el in ET.fromstring(z.read("word/document.xml")).find(f"{W}body"):
        if el.tag == f"{W}p": yield from para(el)
        elif el.tag == f"{W}tbl":
            rows = []
            for tr in el.iter(f"{W}tr"):
                rows.append([clean(" ".join("".join(t.text or "" for t in p.iter(f"{W}t")) for p in tc.iter(f"{W}p"))) for tc in tr.findall(f"{W}tc")])
            for bl in el.iter(f"{A}blip"):
                t = rels.get(bl.get(f"{R}embed"))
                if t: yield ("img", z.read("word/" + t.lstrip("/").replace("word/", "")), {})
            yield ("table", rows, {})
        elif el.tag == f"{W}sdt":
            for p in el.iter(f"{W}p"): yield from para(p)


H2 = re.compile(r"^(best|when|what|where|how|why|tips|types|responsible|planning|plan|safety|which|is|are|can|seasonal|spring|summer|fall|winter|getting|beginner|mountain biking (tips|safety)|wildlife (viewing|watching) (tips|by)|hiking (tips|safety)|frequently)\b", re.I)


WIDTH = {("Destination", "Recommended Hiking Areas"): 2, ("Trail", "Location"): 4, ("Season", "Best Hiking Experiences"): 3, ("Experience", "Advantages"): 2}


def text(path):
    """The six articles the connector could only give as plain text. A short line without a full stop is a heading; a
    table is a plain first cell followed by tab-indented cells, so its width is worked out from the cells."""
    raw = open(path, encoding="utf-8-sig").read().replace("\r", ""); L = [re.sub(r"\\([.\-!&+])", r"\1", l) for l in raw.split("\n")]
    L = [l for l in L if l.strip() and not l.strip().startswith("<http")]; i = 0
    while i < len(L):
        s = L[i].strip()
        if i + 1 < len(L) and L[i + 1].startswith("\t") and not L[i].startswith("\t"):
            cells = [clean(s)]; i += 1
            while i < len(L) and L[i].startswith("\t"): cells.append(clean(L[i])); i += 1
            def score(c):
                if len(cells) % c or len(cells) // c < 2: return 1e9
                cols = [[len(x) for x in cells[k::c][1:]] for k in range(c)]
                return sum(sum(abs(v - sum(q) / len(q)) for v in q) / len(q) for q in cols) / c + (0 if max(len(x) for x in cells[:c]) < 34 else 40)
            c = WIDTH.get(tuple(cells[:2])) or min((2, 3, 4), key=score)
            yield ("table", [cells[k:k + c] for k in range(0, len(cells), c)], {}); continue
        i += 1; m = re.match(r"^(#+)\s+(.*)", s)
        if m: yield ("p", m.group(2), {"style": f"Heading{len(m.group(1))}", "bold": True, "list": False, "lead": ""}); continue
        li = bool(re.match(r"^[*\u2022-]\s+", s)); s = re.sub(r"^[*\u2022-]\s+", "", s)
        head = len(s) < 80 and not re.search(r"[.:!,]$", s) and not li and not LABEL.match(s)
        yield ("p", s, {"style": (("Heading2" if H2.match(s) else "Heading3") if head else ""), "bold": head, "list": li, "lead": s.split(":")[0] if LABEL.match(s) else ""})


LABEL = re.compile(r"^([A-Z][A-Za-z0-9 ,'/&()-]{1,38}?)\s*:\s+(\S.*)$")


NAMES = re.compile(r"^([A-Z]{2}|(Anna's|Pacific|Tofino|Ucluelet|Vancouver|Barkley|Broken|Clayoquot|Florencia|Halfmoon|Hotel|Chesterman|Cox|Long Beach|Meares|Victoria|Wild Pacific|Parks|Canada|Lighthouse|Tinwis|Inner|Butchart|Salish|Oak Bay|Garry|Indigenous|First Nations|Olympic|West Coast)\b)")


def sentence(q):
    """A question set in title case, as a sentence: "Should You Take a Guided Tour" reads as a label."""
    w = q.split(" "); long = [x for x in w[1:] if len(x) > 3 and x[0].isalpha()]
    if not long or sum(x[0].isupper() for x in long) < .6 * len(long): return q
    out = [w[0]]
    for i, x in enumerate(w[1:], 1): out.append(x if x.upper() == x and len(x) > 1 and x.isalpha() else x if PROPER.match(x.strip("?,.'\"()")) and not (PLACE.match(x.strip("?,.")) and not (i > 1 and out[-1][0].isupper() and PROPER.match(out[-1])) and not (i + 1 < len(w) and PROPER.match(w[i + 1].strip("?,.")))) else x[0].lower() + x[1:])
    return " ".join(out)


PLACE = re.compile(r"^(Lake|Park|Beach|Bay|Trail|Island|Islands|Sound|Cove|Group|Springs|Gardens|Parks|Harbour|Long|Wild|Hot|Inner|National)$")
PROPER = re.compile(r"^(Park|Lake|Tofino|Ucluelet|Vancouver|Island|Victoria|BC|British|Columbia|Canada|Pacific|Rim|National|Barkley|Sound|Broken|Group|Islands|Clayoquot|Wild|Trail|Meares|Hot|Springs|Cove|Whistler|Squamish|Parks|March|April|May|June|July|August|September|October|November|December|January|February|Nanaimo|Butchart|Gardens|Harbour|Inner|Long|Beach|Cox|Bay|Chesterman|Seattle|Kelowna|Okanagan|Hullo|Ferries|US|USA|I)('s)?$")


# Slips in the documents, and two figures brought in line with the trail's own guide and with the building's age
FIXED = [
    # Dates that have passed, said so that they stay true
    ("For the 2026 season, don't miss the 2-hour", "Don't miss the 2-hour"),
    ('In 2026, midweek guests', 'Midweek guests'),
    ('infrastructure in 2026 to become', 'infrastructure to become'),
    ('Note: For the 2026 season, they have officially added Mondays to their regular rotation.', 'Check the current days before you drive up.'),
    ('For 2025/2026, Sasquatch is a proud member', 'Sasquatch is a member'),
    ('Note: For the 2025/26 season, a BC Parks Day-Use Vehicle Pass is required for parking on weekends and holidays (free, but must be booked online 2 days in advance).', 'Note: BC Parks has required a free day-use vehicle pass for weekend and holiday parking, booked online 2 days ahead, so check before you go.'),
    ('Rideshare Thursdays in 2026, which', 'Rideshare Thursdays, which'),
    ('Every Saturday in 2026 features The Après Series', 'Saturdays feature The Après Series'),
    ('reciprocal program for 2025/26, giving', 'reciprocal program, giving'),
    ('For the 2026 season, they have expanded their shuttle services from Penticton', 'It has expanded its shuttle services from Penticton'),
    ('free and expanded for 2026, encouraging', 'free, encouraging'),
    ('March 2026 will be a highlight as Kimberley hosts the 50th Anniversary of Canadian Adaptive Snowsports, bringing a vibrant, celebratory energy to the slopes.', 'In March 2026 Kimberley hosted the 50th anniversary of Canadian Adaptive Snowsports.'),
    ('For the 2026 season, look for the Monster X', 'Look for the Monster X'),
    ('has officially joined the Ikon Pass family for 2025/2026 as a Bonus Mountain', 'joined the Ikon Pass as a Bonus Mountain in 2025/26'),
    ('The Dandy Glades are new for 2026, expertly', 'The Dandy Glades are expertly'),
    ('For 2026, the West Bowl Express has further', 'The West Bowl Express has further'),
    ('In 2026, many visitors utilize', 'Many visitors use'),
    ('The 2026 summer season runs from May 3 to November 1.', 'The summer season runs from early May to the start of November.'),
    ('(Note: For 2026, the Sunday schedule has shifted to a mid-week evening format at this location)', '(the market moved here from Sundays to a midweek evening)'),
    ('celebrating its 30th season in 2026', 'that marked its 30th season in 2026'),
    ('Mark your calendar for the Christmas Market on Saturday, December 5, 2026, held indoors at the Clarke Theatre for holiday gifts and seasonal treats.', 'A Christmas Market is held indoors at the Clarke Theatre in early December, for holiday gifts and seasonal treats.'),
    ('Look out for special "30 Years" celebrations and limited-edition anniversary events scheduled throughout the 2026 season.', ''),
    ('For 2026, keep an eye out for the Canada Strong Pass, which offers free admission and camping discounts between June 19 and September 7.', 'In the summer of 2026 the Canada Strong Pass gave free admission and camping discounts, so check whether it is offered again.'),
    ('Reservations for the 2026 season open in January.', 'Reservations for the season open in January.'),
    ('quickly during the 2026 summer season', 'quickly in summer'),
    ('Reservations open in early 2026 via', 'Reservations open early in the year via'),
    ('Events Calendar 2026', 'Events Calendar'),
    ('In 2026, it remains one of', 'It is one of'),
    ("In 2026, many of the park's", "Many of the park's"),
    ('exceed $300 CAD in 2026', 'exceed $300 CAD'),
    ('best visibility for the Sea-to-Sky vistas', 'best visibility for the views'),
    ('in case the chain-up light is on', 'in case the chain-up light is on.'),
    ('Harbour paddling', 'Harbor paddling'),
    ("signature west-coast beaches..", "signature west-coast beaches."), ("into the The Cut", "into The Cut"), ("and the The Lions", "and The Lions"), ("the The Brickhouse", "The Brickhouse"), ("standard.The Garibaldi", "standard. The Garibaldi"), ("a sand nchor.If", "a sand anchor. If"), ("Empress Honey honey-lavender", "Empress honey-lavender"), ("Explore three distinct themed gardens:", "Explore three distinct themed gardens."), ("Store Streets..", "Store Streets."), ("international brands like Hudson's Bay and Winners coexist", "international brands like Winners coexist"), ("Between the Festival of Trees and the elaborate window displays at the Hudson's Bay department store, it is", "With the Festival of Trees, it is"), ("As of early 2024, the venue has moved to a cashless system.", "The venue is cashless."), ("Located right at the entrance to the terminal, this local favorite offers", "The Breakwater Bistro, right at the entrance to the terminal, offers"), ("Harbour walk", "Harbor walk"), ("Harbour, rocks", "Harbor, rocks"), ("Harbour, docks", "Harbor, docks"), ("Harbour Tour first", "harbor tour first"), ("Harbour paddles", "Harbor paddles"), ("K\u02b7isitis", "Kwisitis"), ("Long Beach is part of Pacific Rim National Park Reserve. This massive stretch of sand offers numerous peaks. It is iconic for its vastness and the dramatic backdrop of the temperate rainforest.", ""), ("Gorge Waterway, is a", "Gorge Waterway is a"), ("over 130 years old", "over 125 years old"), ("37\u00b0F to 66\u00b0F", "3\u00b0C to 19\u00b0C"), ("2.5 km loop", "2.6 km loop"), ("Serves as an iconic", "It serves as an iconic")]


def shorter(b):
    """A paragraph nobody would read on a phone, set as two or three. Nothing is reworded."""
    if b["type"] == "list" and any(len(i) > 400 for i in b["items"]) and all(re.match(r"\*\*(.+?):\*\*", i) for i in b["items"]):
        return [x for i in b["items"] for m in [re.match(r"\*\*(.+?):\*\*\s*(.*)$", i)] for x in ({"type": "heading", "level": 3, "text": m.group(1)}, *shorter({"type": "paragraph", "text": m.group(2)}))]
    if b["type"] == "list" and any(len(i) > 400 for i in b["items"]): return [x for i in b["items"] for x in shorter({"type": "paragraph", "text": i})]
    if b["type"] != "paragraph" or len(b["text"]) <= 400: return [b]
    S = re.split(r"(?<=[a-z0-9)\"'%][.!?])\s+(?=[A-Z\"'])", b["text"]); out = []
    for i, x in enumerate(S):
        if out and (re.search(r"\b(St|Mt|Dr|No|approx|vs)\.$", out[-1]) or len(out[-1]) + len(x) < 330): out[-1] += " " + x
        else: out.append(x)
    return [{"type": "paragraph", "text": x} for x in out]


def tidy(blocks, id_):
    """What a reader should not see, or could not read, in the documents."""
    out = []; skip = 0
    for b in blocks:
        if b["type"] == "heading":
            if skip and b["level"] <= skip: skip = 0
            if re.match(r"^related ([\w ]+ )?(guides|articles|destinations)", b["text"], re.I) or re.search(r" - replace with ", b["text"]): skip = b["level"]
        if skip or re.match(r"Related guides?:", b.get("text", "")): continue
        if b["type"] == "table":
            b["head"] = [h.rstrip("*") for h in b["head"]]
            notes = [r[0] for r in b["rows"] if len([c for c in r if c]) == 1 and (len(r[0]) > 40 or r[0].endswith("."))]
            b["rows"] = [r for r in b["rows"] if r[0] not in notes]
            out += [b] + [{"type": "paragraph", "text": n} for n in notes]; continue
        if "Could add " in b.get("text", "") or b.get("label") == "Quick Reference": continue
        # "Best time to visit:" as a bullet above its own bullets is a small label
        if b["type"] == "list" and any(re.match(r"^\**[^.*:]{3,48}:\**$", i) or i.lower() == "best time to visit" for i in b["items"]):
            for i in b["items"]:
                if re.match(r"^\**[^.*:]{3,48}:\**$", i) or i.lower() == "best time to visit": out.append({"type": "heading", "level": 4, "text": i.strip("*:")})
                elif out and out[-1]["type"] == "list" and out[-1].get("own"): out[-1]["items"].append(i)
                else: out.append({"type": "list", "items": [i], "own": True})
            continue
        # "Terrace Beach Trail is good for:" and its bullets are one fact
        prev = out[-1] if out else None
        if b["type"] == "list" and prev and prev["type"] in ("paragraph", "heading") and re.search(r"\b(good|best|great|ideal) for:?$", prev["text"], re.I) and len(b["items"]) < 10 and all(len(i) < 60 for i in b["items"]):
            L = [i.rstrip(".") for i in b["items"]]; L = [L[0]] + [i if NAMES.match(i) else i[0].lower() + i[1:] for i in L[1:]]
            out[-1] = {"type": "fact", "label": "Best for" if re.search(r"best for", prev["text"], re.I) else "Good for", "text": ", ".join(L)}; continue
        out.append(b)
    # a numbered or named entry set one level above its neighbors
    num = [b["level"] for b in out if b["type"] == "heading" and re.match(r"\d+\.", b["text"])]
    for b in out:
        if b["type"] == "heading" and b["level"] == 2 and (b["text"] in ("Jiggers Fish and Chips", "Abbondanza Wood Fired Pizza") or b["text"] == "Port Hardy" and id_ == "fishing" or re.match(r"\d+\.", b["text"]) and num.count(3) > num.count(2)): b["level"] = 3
        if "text" in b:
            for x, y in FIXED: b["text"] = b["text"].replace(x, y)
        if b["type"] == "list":
            for x, y in FIXED: b["items"] = [i.replace(x, y) for i in b["items"]]
        # the season section of the same article says when gray whales come
        if b["type"] == "list" and any(i.startswith(("Humpbacks: Known", "**Humpbacks:** Known")) for i in b["items"]):
            k = next(k for k, i in enumerate(b["items"]) if "Humpbacks" in i[:14]); star = "**" if b["items"][k].startswith("**") else ""
            b["items"].insert(k + 1, f"{star}Gray Whales:{star} Most often seen in spring, from March to May, on their migration.")
        if b["type"] == "heading" and b["text"] == "Activities include": b.clear(); b.update(type="paragraph", text="Activities include:")
    # a paragraph cut in two after a comma is one paragraph
    for i in range(len(out) - 1, 0, -1):
        a, b = out[i - 1], out[i]
        if a["type"] == b["type"] == "paragraph" and a["text"].endswith(",") and b["text"][0].islower(): a["text"] += " " + b["text"]; del out[i]
    out = [b for b in out if "quick-reference guide to the beaches" not in b.get("text", "") and not (b["type"] == "fact" and b["label"].lower().startswith("related")) and not (b["type"] == "paragraph" and b["text"] == "Pacific Rim National Park Reserve")]
    out = [x for b in out if b.get("text") != "" for x in shorter(b)]
    for b in out: b.pop("own", None)
    return PATCH.get(id_, lambda x: x)(out)


def no_roar(blocks):
    """The restaurant is replaced by Shelter, which the guide already has; the note to add The Schooner came without a text."""
    B = []
    for b in blocks:
        if b["type"] == "paragraph" and b["text"].startswith("Add The "): continue
        if b["type"] == "list": b["items"] = [i for i in b["items"] if not i.startswith("ROAR")]
        if b["type"] == "table": b["rows"] = [r for r in b["rows"] if not r[0].startswith("ROAR")]
        if "text" in b: b["text"] = re.sub(r"ROAR( Tofino)?, ", "", b["text"])
        B.append(b)
    return B


def budget(blocks):
    """The document sets the three budgets as loose figures; they are a table."""
    i = next(i for i, b in enumerate(blocks) if b.get("text") == "Budget vacation")
    blocks[i:i + 3] = [{"type": "table", "head": ["Trip", "Canadian dollars"], "rows": [["Budget vacation", "$1,800 to $2,800"], ["Mid-range vacation", "$3,000 to $4,500"], ["Premium vacation", "$5,000 to $8,000+"]]}]
    return blocks


def wineries(blocks):
    """A page title copied with its source sits in the list as if it were a winery."""
    for b in blocks:
        if b["type"] == "list": b["items"] = [i for i in b["items"] if i != "Savour Sips & Scenic Views"]
    return blocks


def markets(blocks):
    """The writer asks whether the Granville Island market is still open, so it waits for an answer."""
    i = next(i for i, b in enumerate(blocks) if b["type"] == "heading" and b["level"] == 2 and b["text"].strip() == "Granville Island")
    j = next((j for j in range(i + 1, len(blocks)) if blocks[j]["type"] == "heading" and blocks[j]["level"] == 2), len(blocks))
    return blocks[:i] + blocks[j:]


# The team's own photographs of these restaurants (sources/herm-2026-12/ucluelet-restaurants)
UKEE = {"Cedar Grill": ("cedar-grill", "Fried chicken with coleslaw, dips and cornbread on a slate board at Cedar Grill"), "Ucluelet Brewing Company": ("ucluelet-brewing-company", "A full house under the timber beams of Ucluelet Brewing Company"), "Currents Restaurant": ("currents", "Set tables and sunset windows at Currents Restaurant"), "Heartwood Kitchen": ("heartwood-kitchen", "The orange house and sign of Heartwood Kitchen in Ucluelet"), "Pluvio Restaurant + Rooms": ("pluvio", "The lit entrance and sign of Pluvio Restaurant and Rooms")}


def ukee(blocks):
    out = []
    for b in blocks:
        out.append(b)
        if b["type"] == "heading" and b["text"] in UKEE:
            k, alt = UKEE[b["text"]]; src = f"/prototype/media/ucluelet/restaurants-{k}.webp"; im = Image.open(f"{ROOT}/public{src}"); out.append({"type": "figure", "src": src, "w": im.width, "h": im.height, "alt": alt, "own": True})
    return out


def every_march(blocks):
    """The festival is every March: a year on the page is out of date nine months in twelve."""
    out = []
    for b in blocks:
        if b["type"] == "table":
            rows = [r for r in b["rows"] if not re.match(r"20\d\d dates", r[0])]
            if len(rows) < len(b["rows"]): rows.insert(1, ["When", "Typically around mid-March each year"])
            b["rows"] = rows
        if "text" in b: b["text"] = re.sub(r"The Pacific Rim Whale Festival \(March 14 to 21, 2026\) features", "The Pacific Rim Whale Festival, which typically takes place around mid-March each year, features", b["text"])
        out.append(b)
    return out


PATCH = {"pacific-rim-whale-festival": every_march, "best-places-to-visit-on-vancouver-island": every_march, "farmers-markets-in-vancouver": markets, "best-restaurants-in-ucluelet": ukee, "wine-tasting": wineries, "best-restaurants-in-tofino": no_roar, "how-to-plan-a-bc-trip-from-the-us": budget}
# Photographs of something else than the text beside them: a cormorant for flying to BC, a crop field for wildlife
# and the Parliament Buildings for the gardens of Government House
MISFIT = {("how-to-plan-a-bc-trip-from-the-us", "a9e656506b"), ("wildlife-watching", "786fdabbe7"), ("wildlife-watching", "f5e711e304"), ("garden-visits", "259ec2fdf4"), ("hiking", "259ec2fdf4"), ("birding", "f1e74c4e2b")}


def build(name, path, photos):
    kind, id_, loc, label, title = DOCS[name]; blocks = []; faqs = []; related = []; dek = ""; h1 = ""; want = ""; infaq = False; hero = None; q = None
    level = lambda st: int(st[7]) if re.match(r"Heading[1-6]", st) else 0
    near = name
    for k, v, m in (docx(path) if path.endswith(".docx") else text(path)):
        if k == "img":
            rec = photos.add(v, f"{name}: {near}")
            if not rec: continue
            f = {"type": "figure", **rec}
            if (id_, os.path.basename(f["src"])[:10]) in MISFIT: continue
            if hero is None and not any(b["type"] == "heading" for b in blocks): hero = f
            elif infaq or (blocks and blocks[-1].get("src") == f["src"]): pass
            else: blocks.append(f)
            continue
        if k == "table":
            rows = [r for r in v if any(r)]
            if any(TEAM.match(r[0]) for r in rows if r): continue  # the team's SEO notes
            if len(rows) == 1 and len(rows[0]) == 1: blocks.append({"type": "paragraph", "text": rows[0][0]})
            elif rows: blocks.append({"type": "table", "head": rows[0], "rows": rows[1:]})
            continue
        raw = v.strip(); t = clean(v); lv = level(m["style"])
        if m["style"].lower().startswith("title"): lv = 1
        if want and t: dek = dek or t; want = ""; continue
        md = re.match(r"^meta ?description\s*:?\s*(.*)$", t, re.I)
        if md:
            if md.group(1): dek = md.group(1)
            else: want = "dek"
            continue
        rd = re.match(r"^related destinations?\s*:\s*(.*)$", t, re.I)
        if rd: related.append(re.sub(r"^Explore ", "", rd.group(1)).rstrip(".")); continue
        if TEAM.match(t) or not t or re.match(r"^[\d\W]+$", t): continue
        if PROMO.search(t) and len(t) < 140: continue
        if lv == 1:
            if not h1 or slug(t) != slug(h1): h1 = t if not h1 or len(t) > len(h1) and not blocks else h1
            if blocks: blocks.append({"type": "heading", "level": 2, "text": t})
            continue
        if not lv and m["bold"] and not m["list"] and len(t) < 90 and not re.search(r"[.!]$", t) and not LABEL.match(t): lv = 3 if any(b["type"] == "heading" for b in blocks) else 2
        if lv:
            t = t.rstrip(":"); near = t
            if re.search(r"frequently asked questions|^faqs?\b", t, re.I): infaq = True; q = None; continue
            if infaq and lv <= 2 and not t.endswith("?"): infaq = False
            if infaq: q = {"question": re.sub(r"^(\d+[.)]|Q\d*:)\s*", "", t), "answer": ""}; faqs.append(q); continue
            blocks.append({"type": "heading", "level": min(3, max(2, lv)), "text": t}); continue
        if infaq:
            t2 = re.sub(r"^(\d+[.)]|Q\d*:|A\d*:)\s*", "", t)
            if m["list"] and q: q["answer"] = (q["answer"] + "\n- " + t2).strip(); continue
            if t2.endswith("?") and len(t2) < 140: q = {"question": t2, "answer": ""}; faqs.append(q)
            elif q: q["answer"] = (q["answer"] + "\n" + t2).strip()
            continue
        lab = LABEL.match(t); isl = lab and (m["lead"].rstrip(":").strip() == "" and False or m["bold"] or m["lead"])
        if m["list"]:
            if lab and m["lead"]: t = f"**{lab.group(1)}:** {lab.group(2)}"
            if blocks and blocks[-1]["type"] == "list": blocks[-1]["items"].append(t)
            else: blocks.append({"type": "list", "items": [t]})
        elif lab and len(lab.group(1)) <= 30 and (m["lead"] or m["bold"] or re.match(r"^(Best for|Good to know|Good for|Difficulty|Level|Location|Where|Address|Distance|Length|Time|Skill level|Best time|Tip|Duration|Elevation gain|Best season|Season|Known for|Highlights)\b", t)):
            blocks.append({"type": "fact", "label": lab.group(1), "text": lab.group(2)})
        else: blocks.append({"type": "paragraph", "text": t})
    # bare names in a row (a list of species) are a list, not empty headings
    i = 0
    while i < len(blocks):
        j = i
        while j < len(blocks) and blocks[j]["type"] == "heading" and blocks[j]["level"] == 3 and (j + 1 == len(blocks) or blocks[j + 1]["type"] == "heading"): j += 1
        if j - i >= 3 and not any(re.match(r"\d", b["text"]) for b in blocks[i:j]):
            names = [b["text"] for b in blocks[i:j]]; head = [names.pop(0)] if re.search(r"Wildlife$|^Birds$", names[0]) else []
            blocks[i:j] = [{"type": "heading", "level": 3, "text": h} for h in head] + [{"type": "list", "items": names}]
        i += 1
    # one short bullet above a paragraph is that paragraph's title
    for i, b in enumerate(blocks[:-1]):
        if b["type"] == "list" and len(b["items"]) == 1 and len(b["items"][0]) < 48 and not re.search(r"[.:!*]", b["items"][0]) and blocks[i + 1]["type"] == "paragraph": blocks[i] = {"type": "heading", "level": 3, "text": b["items"][0]}
    # a heading repeated under every place (Features, Seasonal Highlights) is a small label, not a section
    texts = [b["text"] for b in blocks if b["type"] == "heading"]
    for b in blocks:
        if b["type"] == "heading" and texts.count(b["text"]) >= 3: b["level"] = 4
    # tidy: an empty heading says nothing; a heading that repeats the title goes
    out = []
    for i, b in enumerate(blocks):
        nx = blocks[i + 1] if i + 1 < len(blocks) else None
        if b["type"] == "heading" and re.match(r"^(\w+ )*?(in|on) (BC|British Columbia|Vancouver Island)$", b["text"]) and i < 3: continue
        if b["type"] == "heading" and (nx is None or (nx["type"] == "heading" and nx["level"] <= b["level"])): continue
        out.append(b)
    # the title said again above the sections: the page already has it
    bare = lambda t: re.sub(r"^\d+ ", "", re.sub(r"[^a-z0-9 ]", "", t.lower())).strip()
    ttl = bare(title or h1); hs = [i for i, b in enumerate(out) if b["type"] == "heading" and b["level"] == 2]
    if hs and bare(out[hs[0]]["text"]) and (ttl.startswith(bare(out[hs[0]]["text"])) or bare(out[hs[0]]["text"]).startswith(ttl)):
        end = hs[1] if len(hs) > 1 else len(out)
        if not any(b["type"] == "heading" for b in out[hs[0] + 1:end]): out.pop(hs[0])
    if hero is None: hero = next((b for b in out if b["type"] == "figure"), None)
    if hero in out: out.remove(hero)
    out = tidy(out, id_)
    for f in faqs: f["answer"] = re.sub(r"\s*Related guides?:.*$", "", re.sub(r"ROAR, ", "", f["answer"]))
    for f in faqs: f["answer"] = re.sub(r"\n[^\n]*:$", "", f["answer"]); f["question"] = sentence(f["question"])
    faqs = [f for f in faqs if f["answer"]]
    for f in faqs:
        for x, y in FIXED: f["answer"] = f["answer"].replace(x, y)
    first = next((b["text"] for b in out if b["type"] == "paragraph"), "")
    return {"id": id_, "kind": kind, "location": loc, "label": label, "title": title or re.sub(r"\s*\|.*$", "", h1 or clean(name)), "dek": dek or first, "source": name, "hero": {k: v for k, v in (hero or {}).items() if k != "type"} or None, "blocks": out, "faqs": faqs, "related": related}


STOP = set("the and of in on for to a at from near bc british columbia vancouver island park provincial national regional area region day days best top guide visit go take watch enjoy explore walk with your trip getting around what when where how is are you season time summary final thoughts".split())
# "ok": false in alt.json is a picture that says something untrue wherever it stands (a SeaBus for the Hullo ferry)
KEEP_ANYWAY = set()


def words(t): return {w.rstrip("s") for w in re.findall(r"[a-z]+", t.lower().replace("'s", ""))} - {x.rstrip("s") for x in STOP}


def finish(arts, first, alts):
    """Alt text on every photo, mismatched photos out, and photos of the same place or species for articles that came without."""
    lib = [(k, words(first[k].split(": ", 1)[-1]), words(a["alt"]), a) for k, a in alts.items() if a["ok"] or k in KEEP_ANYWAY]
    good = {k for k, *_ in lib}; key = lambda f: f["src"].split("/")[-1][:-5]; size = {}; good |= {f"restaurants-{k}" for k, _ in UKEE.values()}; alts = {**alts, **{f"restaurants-{k}": {"alt": a, "ok": True} for k, a in UKEE.values()}}
    for a in arts:
        for f in [a["hero"]] + [b for b in a["blocks"] if b["type"] == "figure"]:
            if f: size[key(f)] = {k: f[k] for k in ("src", "w", "h")}
    def find(t, used):
        w = words(t)
        if not w: return None
        c = [(2 * (w == n) + (w <= n) + (w <= al) - .02 * len(n), k) for k, n, al, _ in lib if k not in used and k in size and (w <= n or w <= al)]
        return max(c)[1] if c else None
    for a in arts:
        fig = lambda k: {**size[k], "alt": alts[k]["alt"]}
        a["blocks"] = [b for b in a["blocks"] if b["type"] != "figure" or key(b) in good]
        for b in a["blocks"]:
            if b["type"] == "figure": b["alt"] = alts[key(b)]["alt"]
        a["blocks"] = [b for b in a["blocks"] if b["type"] != "figure" or (a["id"], key(b)) not in MISFIT]
        if a["hero"] and (a["id"], key(a["hero"])) in MISFIT: a["hero"] = None
        a["hero"] = fig(key(a["hero"])) if a["hero"] and key(a["hero"]) in good else None
        used = {key(b) for b in a["blocks"] if b["type"] == "figure"} | {k for i, k in MISFIT if i == a["id"]}
        if sum(b["type"] == "figure" for b in a["blocks"]) < 3 and a["kind"] != "activity":
            out = []
            for b in a["blocks"]:
                out.append(b)
                if b["type"] == "heading" and len(used) < 16 and not re.search(r"^(best|how|what|when|why|is|can|do) ", b["text"], re.I):
                    k = find(re.sub(r"^\d+\.\s*|\(.*?\)|,.*$", "", b["text"]), used)
                    if k: out.append({"type": "figure", **fig(k)}); used.add(k)
            a["blocks"] = out
        # a run of species names, or species each with one line, is a set of photo cards (Herm)
        if a["id"] == "wildlife-watching" and a["location"] == "bc":
            i = next(i for i, b in enumerate(a["blocks"]) if b.get("text", "").startswith("What Wildlife")); j = next(j for j, b in enumerate(a["blocks"]) if j > i and b["type"] == "heading" and b["level"] == 2)
            groups = [("Bears", [("Black Bears", "Found in forests and coastal areas across BC."), ("Grizzly Bears", "Found in suitable mainland and mountain habitats."), ("Spirit Bears", "A rare white form of black bear found in parts of BC's coastal rainforest.")]), ("Marine wildlife", [(n, "") for n in ("Orcas", "Humpback Whales", "Gray Whales", "Sea Otters", "Harbor Seals", "Sea Lions")]), ("Forest and mountain wildlife", [(n, "") for n in ("Elk", "Moose", "Mountain Goats", "Bighorn Sheep", "Deer", "Marmots")]), ("Birds", [(n, "") for n in ("Bald Eagles", "Great Blue Herons", "Tufted Puffins", "Black Oystercatchers", "Common Loons", "Ospreys", "Migratory shorebirds and waterfowl")])]
            tail = [b for b in a["blocks"][i:j] if b.get("text", "").startswith("Wolves")]; cards = []; seen = set()
            for g, L in groups:
                items = []
                for n, t in L:
                    k = find(n.replace("Migratory shorebirds and waterfowl", "Shorebirds"), seen)
                    if k: seen.add(k)
                    items.append({"name": n, "text": t, **({"photo": fig(k)} if k else {})})
                cards.append({"type": "cards", "title": g, "items": items})
            a["blocks"][i + 1:j] = cards + tail
        k = HERO.get((a["location"], a["id"])) if a["kind"] != "activity" else None
        if not k and not a["hero"]: k = next((key(b) for b in a["blocks"] if b["type"] == "figure"), None)
        if k:
            was = a["hero"]; a["hero"] = fig(k); f = next((b for b in a["blocks"] if b["type"] == "figure" and key(b) == k), None)
            if f: a["blocks"].remove(f)
            if was and was["src"] != a["hero"]["src"] and not any(b["type"] == "figure" and b["src"] == was["src"] for b in a["blocks"]): a["blocks"].insert(min(2, len(a["blocks"])), {"type": "figure", **was})


def tables(blocks):
    """"Beaches: tofino: long and sandy; ucluelet: rocky" is a row of a table that was flattened into a list."""
    out = []
    for b in blocks:
        R = [re.match(r"^(.+?): ([^:;]+): (.+?); ([^:;]+): (.+)$", i) for i in b["items"]] if b["type"] == "list" else []
        if len(R) > 1 and all(R) and len({(m.group(2), m.group(4)) for m in R}) == 1:
            up = lambda t: t[0].upper() + t[1:]
            out.append({"type": "table", "head": ["", up(R[0].group(2)), up(R[0].group(4))], "rows": [[m.group(1), m.group(3), m.group(5)] for m in R]})
        else: out.append(b)
    return out


def old(path, kind, label):
    """Records written before this importer, whose articles are too large to download: same shape, photos found by place."""
    j = json.load(open(path)); B = []
    for b in j["blocks"]:
        if b["type"] == "figure":
            B.append({"type": "figure", "src": f"https://res.cloudinary.com/du9doarye/image/upload/f_auto,q_auto,c_fill,w_1200,h_800/{b['id']}", "w": 1200, "h": 800, "alt": b["alt"]})
        else: B.append(b)
    h = j.get("hero"); hero = {"src": f"https://res.cloudinary.com/du9doarye/image/upload/f_auto,q_auto,c_fill,w_1200,h_800/{h['id']}", "w": 1200, "h": 800, "alt": h["alt"]} if h else None
    return {"id": j["slug"], "kind": kind, "location": j.get("location", "tofino"), "label": label, "title": j["title"], "dek": j["dek"], "source": j.get("source", ""), "hero": hero, "blocks": tidy(tables(B), j["slug"]), "faqs": j["faqs"], "related": []}


# The opening photograph where an article came without one, or with one another article already opens with
HERO = {
    ("ucluelet", "fishing-in-ucluelet"): "47fee82346", ("vancouver-island", "fishing"): "8b2a26c0e6",
    ("ucluelet", "best-time-to-stay-in-ucluelet-or-tofino"): "88c5e89955", ("vancouver-island", "surfing"): "4e9ea87ec8",
    ("vancouver-island", "wine-tasting"): "9c03d17ea0", ("vancouver-island", "mountain-biking"): "df38b72290", ("victoria", "how-to-get-to-victoria"): "eadbc3ad5d", ("vancouver-island", "vancouver-island-in-fall"): "47e2bbb719",
    ("bc", "best-places-to-visit-in-british-columbia"): "f20747f633", ("vancouver-island", "where-to-stay-on-vancouver-island"): "d564bcdb66",
    ("tofino", "where-to-stay-in-tofino"): "76640bc0c0", ("tofino", "how-to-get-to-tofino"): "544b9b2868",
    ("vancouver-island", "best-stops-between-victoria-and-tofino"): "8fee76d799", ("vancouver-island", "how-to-get-around-vancouver-island"): "319b5a9bf5",
    ("ucluelet", "wild-pacific-trail"): "f67573f3c1", ("vancouver-island", "hiking"): "02227f1423",
    ("vancouver-island", "how-to-choose-a-vacation-rental-on-vancouver-island"): "41d3cb74be", ("vancouver-island", "vancouver-island-in-spring"): "cfdde32ae6",
    ("vancouver-island", "slow-food-restaurants-in-south-vancouver-island"): "6b352e8cbe", ("victoria", "visiting-victoria-without-a-car"): "c9ec98fdae",
    ("bc", "wildlife-watching"): "59c0bcca12", ("bc", "how-to-plan-a-bc-trip-from-the-us"): "3642dbedd5", ("bc", "renting-a-car-in-bc"): "6861af55de",
    ("bc", "mountain-biking"): "3b17aa44e2", ("bc", "hiking"): "21256738ae", ("bc", "what-to-pack-for-a-bc-road-trip"): "0b5049d1d1",
    ("vancouver-island", "best-places-to-visit-on-vancouver-island"): "a91a7a8c20", ("ucluelet", "free-things-to-do-in-ucluelet"): "53c0ffea08",
    ("vancouver-island", "where-to-eat-in-tofino-and-ucluelet"): "aa23e8030f",
}

# Photographs for the place sections that came without one: each was taken at that place. A bare code is an article photo.
AT = {
    ("bc", "fishing"): {"1. Ucluelet": "331323b6a7", "2. Campbell River": "campbell-river/image5.jpg", "3. Port Renfrew": "b28b05eb42", "4. Sooke": "990fc3cfdd", "5. Tofino": "1b37e79c56", "10. The Kootenay Rockies": "nelson/image1.jpg", "11. Okanagan Valley": "okanagan/image8.jpg"},
    ("bc", "hiking"): {"1. Vancouver Island": "0550567d2a", "8. Kootenay Rockies": "1b4f1d2b5d"},
    ("bc", "kayaking"): {"6. Discovery Islands": "386eed5ea0"},
    ("bc", "mountain-biking"): {"7. Nelson": "nelson/image9.jpg"},
    ("bc", "surfing"): {"3. Ucluelet": "55a5796b91", "6. Northern": "5fb28d704a"},
    ("bc", "wildlife-watching"): {"4. Telegraph Cove": "3e055c6e7f", "5. Victoria": "sidney/image5.jpg", "10. Prince Rupert": "562c74eb4a", "11. Whistler and Squamish": "squamish/image11.jpg"},
    ("vancouver-island", "mountain-biking"): {"1. Cumberland": "comox-valley/image1.jpg", "2. Nanaimo": "nanaimo/image38.jpg", "4. Campbell River": "campbell-river/image11.jpg", "5. Parksville": "parksville/image43.jpg"},
    ("vancouver-island", "wildlife-watching"): {"1. Tofino": "718b8a7340", "2. Ucluelet": "694fdba224", "3. Telegraph Cove": "0a8b102c68", "4. Campbell River": "campbell-river/image25.jpg", "5. Port McNeill": "29888194b0", "6. Port Hardy": "d6facdf39d", "7. Victoria": "34ad12ffcc", "8. Cowichan": "66bdda8aba", "9. Parksville": "parksville/image31.jpg", "10. Port Renfrew": "76e226bb8f", "11. Comox": "6e9fc6e510"},
    ("vancouver-island", "storm-watching"): {"Sooke and the Southwest Coast": "7a78c768d2"},
    ("vancouver-island", "garden-visits"): {"2. Government House": "723747e34a"},
    ("bc", "best-places-to-visit-in-british-columbia"): {"14. Kelowna": "a8cedb9346", "16. Osoyoos": "okanagan/image11.jpg", "20. Yoho": "7623db651e", "21. Fernie": "1e0ef7c0ef", "22. Nelson": "nelson/image7.jpg", "24. Southern Gulf": "94622d0062"},
    ("vancouver-island", "best-places-to-visit-on-vancouver-island"): {"8. Cathedral Grove": "parksville/image15.jpg", "16. Horne Lake": "parksville/image23.jpg"},
    ("vancouver-island", "best-stops-between-victoria-and-tofino"): {"11. Cathedral Grove": "parksville/image14.jpg"},
}


# The documents ask for these teasers as picture cards that open the article they name
TEASERS = {
    ("vancouver-island", "hiking"): [("Best Day Hikes on Vancouver Island", "guide", "best-day-hikes-on-vancouver-island"), ("Best Overnight Hikes on Vancouver Island", "guide", "best-overnight-hikes-on-vancouver-island")],
    ("vancouver-island", "wildlife-watching"): [("Best Places for Whale Watching on Vancouver Island", "experience", "whale-watching"), ("Birdwatching on Vancouver Island", "experience", "birdwatching"), ("Hiking on Vancouver Island", "experience", "hiking")],
}


def linked(a, arts):
    """Heading and line of each teaser become one card with the other article's opening photograph. The bear article has not been written, so its teaser is left out."""
    L = TEASERS.get((a["location"], a["id"]))
    if not L: return
    a["blocks"] = [b for b in a["blocks"] if b.get("text") != "Experience Guide"]
    B = a["blocks"]; items = []; at = None
    for title, kind, id_ in L:
        i = next(i for i, b in enumerate(B) if b["type"] == "heading" and b["text"] == title); at = i if at is None else at
        h = next(x for _, x in arts if (x["location"], x["kind"], x["id"]) == ("vancouver-island", kind, id_))["hero"]
        items.append({"name": title, "text": B[i + 1]["text"], "photo": h, "to": {"kind": kind, "location": "vancouver-island", "id": id_}}); del B[i:i + 2]
    if a["id"] == "wildlife-watching": i = next(i for i, b in enumerate(B) if b.get("text") == "Where to See Bears on Vancouver Island"); del B[i:i + 2]
    else: B.insert(at, {"type": "heading", "level": 2, "text": "Hiking guides for Vancouver Island"}); at += 1
    B.insert(at, {"type": "cards", "title": "", "items": items})


def town_alts():
    """What the towns' own records say each of their photographs shows."""
    out = {}
    def walk(o):
        if isinstance(o, dict):
            i = o.get("img") or o.get("src")
            if isinstance(i, str) and o.get("alt"): out.setdefault(i.replace("/prototype/media/", ""), o["alt"])
            for v in o.values(): walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    for f in glob.glob(f"{ROOT}/content/towns/*.json"): walk(json.load(open(f)))
    return out


def place_photos(a, alts):
    """A place section without a photograph gets the one named for it above."""
    out, B = [], a["blocks"]; shown = {b["src"] for b in B if b["type"] == "figure"} | {a["hero"]["src"] if a["hero"] else ""}
    for i, b in enumerate(B):
        out.append(b)
        k = next((v for t, v in AT.get((a["location"], a["id"]), {}).items() if b["type"] == "heading" and b["text"].startswith(t)), None)
        if not k: continue
        end = next((j for j in range(i + 1, len(B)) if B[j]["type"] == "heading" and B[j]["level"] <= b["level"]), len(B))
        src = f"/prototype/media/{k}" if "/" in k else f"/prototype/media/articles/{k}.webp"
        if any(x["type"] == "figure" for x in B[i:end]) or src in shown: print("  photo not used:", a["id"], b["text"], k); continue
        im = Image.open(f"{ROOT}/public{src}"); shown.add(src)
        out.append({"type": "figure", "src": src, "w": im.width, "h": im.height, "alt": alts[k]["alt"] if k in alts else town_alts()[k]})
    a["blocks"] = out

OLD = [("scripts/content/old/best-places-to-visit-in-british-columbia.json", "guide", "Destination guide"), ("scripts/content/old/where-to-stay-on-vancouver-island.json", "guide", "Accommodation guide"), ("scripts/content/old/wildlife-tours-in-tofino.json", "story", "Experience guide")]

if __name__ == "__main__":
    photos = Photos(); os.makedirs(OUT, exist_ok=True); n = 0; miss = []; arts = []
    for name in DOCS:
        path = next((p for d in ("herm-2026-12", "New Articles - 2026") for x in (".docx", ".txt") if os.path.exists(p := f"{ROOT}/sources/{d}/{name}{x}")), None)
        if not path: miss.append(name); continue
        a = build(name, path, photos); f = f"{OUT}/{a['location']}--{a['kind']}--{a['id']}.json"
        arts.append((f, a)); n += 1
        c = lambda t: sum(b["type"] == t for b in a["blocks"])
        print(f"{a['location'][:9]:9} {a['kind'][:5]:5} {a['id'][:44]:44} h{c('heading'):3} p{c('paragraph'):3} l{c('list'):3} f{c('fact'):3} t{c('table'):2} img{c('figure'):3} q{len(a['faqs']):3} {'HERO' if a['hero'] else '----'} {a['title'][:60]}")
    if os.path.exists(f"{OUT}/alt.json"):
        alts = json.load(open(f"{OUT}/alt.json")); keepers = []
        for p, k, l in OLD:
            if os.path.exists(f"{ROOT}/{p}"): a = old(f"{ROOT}/{p}", k, l); arts.append((f"{OUT}/{a['location']}--{a['kind']}--{a['id']}.json", a)); keepers.append(a)
        cloud = [(a, a["hero"], [b for b in a["blocks"] if b["type"] == "figure"]) for a in keepers if a["hero"]]
        finish([a for _, a in arts if not any(a is c[0] for c in cloud)], photos.first, alts)
        for _, a in arts: place_photos(a, alts)
    # Herm uses the Tofino surfing article for the island too: Tofino is where the island surfs
    t = next(a for _, a in arts if a["id"] == "surfing" and a["location"] == "tofino")
    arts.append((f"{OUT}/vancouver-island--experience--surfing.json", {**t, "kind": "experience", "location": "vancouver-island", "label": "Surfing", "title": "Surfing on Vancouver Island"}))
    for _, a in arts: linked(a, arts)
    for f, a in arts: open(f, "w").write(json.dumps(a, ensure_ascii=False, indent=1).replace("MacKenzie Beach", "Mackenzie Beach").replace("K\u02b7isitis", "Kwisitis").replace("Harbour paddles", "Harbor paddles").replace('"ins provide a wide', '"Whistler and Blackcomb mountains provide a wide').replace("Harbour, rocks", "Harbor, rocks").replace("Harbour, docks", "Harbor, docks").replace("Harbour walk", "Harbor walk"))
    json.dump(photos.first, open(f"{OUT}/_photos.json", "w"), ensure_ascii=False, indent=0)
    print(n, "articles,", len(photos.seen), "photos; missing:", miss)
