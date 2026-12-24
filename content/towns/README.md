# Town page data (content/towns/<slug>.json)

One file per town. The site renders every town page from these files with one set of templates (`app/(site)/_components/templates/TownPages.tsx`)
(the living map, D-50). The activities of Tofino, Ucluelet and Victoria are built from Herm's articles by `scripts/content/build_activities.py`: change them there. Map positions are in `content/places.json`.

Rules for every value:
- Copy comes from `sources/New Articles - 2026/<doc>.docx` (dump with `python3 -I scripts/towns/docx_text.py "<doc>"`) or from the town's extracted current page (`content/towns/extracted/<slug>.json`). Light edits for length and plain English are fine. Never invent facts, numbers, prices, distances or events.
- No em dashes (use comma, colon, parentheses or "to"). No italics. No emoji. No counts used as decoration ("217 places", "63 questions").
- US English (owner, 2026-11-25), proper names as spelled (Inner Harbour, Harbour Air, Cultural Centre). The builder also converts lowercase Canadian forms at render time.

```json
{
  "slug": "whistler",
  "name": "Whistler",
  "inName": "the Okanagan",                 // optional: how the place reads after "in" in headings ("What to do in the Okanagan"); defaults to name
  "region": "mainland",                      // "island" (Vancouver Island) or "mainland"
  "title": "Whistler travel guide | ArcTrips",   // "<Town> travel guide | ArcTrips", unique per town. Brand is spelled ArcTrips.
  "description": "One sentence, under 160 characters, for the meta description.",
  "hero": {
    "img": "/prototype/media/whistler/imageN.jpg",   // a photo OF THE TOWN or its signature view, checked by eye
    "alt": "What the photo shows",
    "caption": "Short place name for the large plate, max 5 words",   // the two small hero plates are picked by the builder from the places in the tabs
    "standfirst": "One or two sentences about the town itself (not about one attraction). Max 30 words."
  },
  "why": {
    "h2": "Short headline, max 8 words, sentence case, no full stop",
    "paras": ["Paragraph 1, 40 to 70 words.", "Paragraph 2, 30 to 60 words."],
    "facts": [
      {"k": "Where it is",   "v": "max 25 words"},
      {"k": "Getting there", "v": "max 25 words, only travel facts the sources state"},
      {"k": "Known for",     "v": "max 25 words"},
      {"k": "When to come",  "v": "max 25 words"}
    ]
  },
  "when": {
    "h2": "Short headline, max 8 words",
    "intro": "One or two sentences: when it is busy, when it is quiet, and that every season has a reason to come. Crowds and activities first, weather only as 'dress for it'.",
    "rows": [
      {"name": "Hiking", "best": [6,7,8,9], "shoulder": [5,10], "note": "max 14 words"}
    ],                                         // 2 to 4 rows, the town's main activities, months 1-12 from the sources
    "crowds": [1,1,2,2,2,3,4,4,3,2,1,2],       // 12 values: 1 quiet, 2 moderate, 3 busy, 4 busiest. From what the sources say about busy and quiet seasons.
    "crowdsNote": "max 18 words, what drives the busy months",
    "seasons": [
      {"h": "Summer, June to August", "p": "max 40 words"},
      {"h": "Fall, September to November", "p": "..."},
      {"h": "Winter, December to February", "p": "..."},
      {"h": "Spring, March to May", "p": "..."}
    ]
  },
  "tabs": [                                  // 2 to 5 activities, most popular first; never a generic "Things to do" tab, each tab is one activity or a named group (Sights and landmarks)
    {
      "id": "hiking", "label": "Hiking",
      "intro": "One sentence, max 25 words.",
      "places": [                            // max 6, the most popular and commonly recommended, source order
        {"name": "Lost Lake Loop", "img": "/prototype/media/whistler/image19.jpg or null", "alt": "...",
         "text": "One paragraph, 35 to 70 words.", "note": "Good to know text or null"}
      ],
      "faqs": [ {"q": "Question?", "a": "Answer, max 60 words."} ]   // 2 to 5 questions about THIS activity, about THIS town
    }
  ],
  "planning": [ {"q": "...", "a": "..."} ],  // 0 to 5 general trip questions (getting there, how many days)
  "nearby": ["squamish"],                    // 2 to 3 genuinely nearby town slugs from the 15 BC towns; [] hides the section (Nelson has none)
  "sources": ["Top Things to See and Do in Whistler.docx"]
}
```

Town slugs: tofino, ucluelet, victoria, sooke, sidney, shawnigan-lake, chemainus, nanaimo, nanoose, parksville, campbell-river, vancouver, whistler, squamish, nelson.
