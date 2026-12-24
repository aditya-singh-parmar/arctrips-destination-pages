# Content scripts

Herm's articles become records in three steps. Sources are the .docx files in `sources/` (gitignored, from the team's Drive).

1. `python3 scripts/content/import_articles.py` writes `content/articles/*.json` and the photos in `public/prototype/media/articles/`. `manifest.py` says where each article goes. Takes about two minutes.
2. `python3 scripts/content/build_activities.py` rebuilds the activities of Tofino, Ucluelet and Victoria in `content/towns/` from those articles.
3. `content/places.json` holds the map position of every place, by town and name, from OpenStreetMap. Add a line when you add a place; a place without one is listed but not pinned.

4. `python3 scripts/content/prune_photos.py` deletes article photos nothing points at.

The opening photo of an article can be set in `HERO` in `import_articles.py`. `old/` holds the three earlier articles that have no document. Port Hardy, Port McNeill and Telegraph Cove, and the introductions, getting there and FAQs of all towns, are edited directly in `content/towns/`.

`content/articles/alt.json` holds each photo's alt text. A new photo without an entry is left out until it has one, and `scripts/gate/sources.py` reports it. A photo that is wrong beside one text goes in `MISFIT`; `"ok": false` hides it everywhere.

`build_activities.py` turns the articles' quick reference tables into facts under each place, and `FACTS` holds the ones the text gives inside its sentences. What is left out of a page on purpose is in `scripts/gate/left-out.json`, with the reason.

A town's `go` (why go), `best` (best places), `bestFor`, `getting` and `photos` are edited directly in `content/towns/`. All itineraries are in `itineraries-paced.json` and `itineraries-more.json`, two paces each.
