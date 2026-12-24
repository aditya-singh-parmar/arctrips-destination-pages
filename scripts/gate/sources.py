"""Compares the team's documents (sources/, not in the repo) with the pages built from them: every sentence, list item
and photograph has to be on its page, or be on the list of things left out on purpose (LEFT_OUT, with the reason).

usage: python3 scripts/gate/sources.py <folder from crawl.mjs> [part of a document's name]"""
import glob, hashlib, io, json, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../content"))
from import_articles import FIXED, TEAM, PROMO, clean, docx, text  # noqa: E402
from manifest import DOCS  # noqa: E402
from PIL import Image  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../.."))
DIR, ONLY = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else "")
# Section titles the page says in its own words, and pictures of maps the page draws itself
SAID = re.compile(r"^(best (places|surf beaches|scenic walks|beaches|nature|long walks)|public viewing points|map of |a guide to|frequently|skill level$|key info$|highlight$|location$|\d+ (best|free)|understanding mountain|victoria to tofino road trip map|looking for somewhere)", re.I)
LEFT_OUT = json.load(open(f"{ROOT}/scripts/gate/left-out.json")) if os.path.exists(f"{ROOT}/scripts/gate/left-out.json") else {}
norm = lambda s: re.sub(r"[^a-z0-9]+", " ", clean(s).lower().replace("harbour", "harbor").replace("k\u02b7", "kw").replace("**", "")).strip()
pages = {}
for f in glob.glob(f"{DIR}/*.txt"):
    L = open(f).read().split("\n", 1); pages[re.sub(r"^https?://[^/]+", "", L[0])] = L[1]


def url(kind, id_, loc):
    w = "" if loc == "bc" else f"/{loc}"
    if kind == "guide": return f"/travel-guides/canada/bc{w}/{id_}"
    if kind == "story": return f"/blog/whale-watching/canada/bc{w}/{id_}"
    if id_ in ("whale-watching", "kayaking", "fishing"): return f"/{id_}/canada/bc{w}"
    return f"/destinations/canada/bc{w}/things-to-do/{id_}"


def bits(im):
    g = list(im.convert("L").resize((17, 16), Image.LANCZOS).tobytes())
    return [g[r * 17 + c] > g[r * 17 + c + 1] for r in range(16) for c in range(16)]


store = {os.path.basename(f): bits(Image.open(f)) for f in glob.glob(f"{ROOT}/public/prototype/media/articles/*.webp")}
bad = tot = 0
for name, (kind, id_, loc, label, title) in sorted(DOCS.items()):
    if ONLY and ONLY.lower() not in name.lower(): continue
    path = next((p for d in ("herm-2026-12", "New Articles - 2026") for x in (".docx", ".txt") if os.path.exists(p := f"{ROOT}/sources/{d}/{name}{x}")), None)
    u = url(kind, id_, loc); also = {"victoria/landmarks": ["/destinations/canada/bc/victoria/things-to-do/arts-and-history"], "ucluelet/whale-watching": ["/destinations/canada/bc/ucluelet/things-to-do/bear-watching"]}.get(f"{loc}/{id_}", [])
    raw = "\n".join(pages.get(x, "") for x in [u, *also]); page = norm(raw); on = set(re.findall(r"articles/(\w+\.webp)", raw)); near = name; skip = meta = False; miss = []; pics = []
    if not page: print(f"NO PAGE {name} -> {u}"); bad += 1; continue
    for k, v, m in (docx(path) if path.endswith(".docx") else text(path)):
        if k == "table" and any(TEAM.match(r[0]) or r[0].strip("* ") in ("SEO element", "Field") for r in v if r): continue  # the team's search notes
        if k == "p" and (m["style"] in ("Title", "Heading1") or title and norm(v) == norm(title)): continue  # the page has its own title
        if k == "p" and re.match(r"meta ?description", v, re.I): meta = not re.sub(r"^meta ?description\s*:?", "", v, flags=re.I).strip(); continue
        if k == "p" and meta and v.strip(): meta = False; continue
        if k == "img":
            im = Image.open(io.BytesIO(v))
            if min(im.size) < 240: continue
            h = bits(im.convert("RGB")); b = min(store, key=lambda s: sum(x != y for x, y in zip(h, store[s]))); d = sum(x != y for x, y in zip(h, store[b])); tot += 1
            if d > 36 or b not in on: pics.append((b if d <= 36 else "not in the store", near))
            continue
        for line in ([c for r in v for c in r] if k == "table" else [v]):
            t = clean(line)
            if re.search(r"\b(good|best|great|ideal) for:$", t, re.I) or re.match(r"(related|frequently asked|final (thoughts|word)|quick reference)", t, re.I): skip = t.lower().startswith(("related", "final")) or skip; continue
            if k == "p" and (m["style"].startswith("Heading") or m["bold"]): skip = False
            if skip: continue
            if not t or SAID.match(t) and len(t) < 80 or TEAM.match(t) or (PROMO.search(t) and len(t) < 140): continue
            if k == "p" and (m["style"].startswith("Heading") or m["bold"]) and len(t) < 90: near = t
            for s in re.split(r"(?<=[.!?])\s+", t):
                for x, y in FIXED: s = s.replace(x, y)  # slips corrected on the page
                n = norm(s); tot += 1
                if len(n) > 3 and n not in page and not (len(n) > 60 and n[:55] in page): miss.append(s.strip())
    out = LEFT_OUT.get(name, {}); miss = [s for s in miss if not any(x in s for x in out.get("text", {}))]; pics = [p for p in pics if p[0] not in out.get("photos", {})]
    if miss or pics:
        bad += 1; print(f"\n{name} -> {u}")
        for s in miss: print(f"   text  {s[:170]}")
        for p in pics: print(f"   photo {p[0]} under {p[1][:60]}")
print(f"\n{tot} sentences, cells and photographs compared; {bad} documents with something missing"); sys.exit(1 if bad else 0)
