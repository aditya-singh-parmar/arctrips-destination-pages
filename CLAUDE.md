# ArcTrips Destination Pages

Shared rules live in `~/Projects/CLAUDE.md` and `~/Projects/arctrips/CLAUDE.md`. This file holds only what is true of this repo. Read `docs/decisions.md` before changing what a page says or where it lives.

## What this is

Destination and activity guides for British Columbia that send travelers to ArcTrips stays. One Next.js site, one design system, one URL per page (D-36). Every page is rendered from records (towns, regions, activities, guides, itineraries) at the PRD's URLs. No backend, no database, no Supabase yet: the records are JSON files in the repo. The owner reviews the live site, https://arctrips-destination-pages.vercel.app, which deploys from `main`.

## Layout

```
app/(site)/            THE site: the catch-all page, the shell, templates, records
  [[...path]]/page.tsx   one route; switches on the page type from _lib/pages.ts
  _lib/pages.ts          every page and its URL, enumerated from the records (the URL map)
  _lib/urls.ts           how a URL is built from a record; SITE_ORIGIN
  _lib/content.ts        loads the records
  _components/           header, footer, booking buttons, page parts, templates
  _data/faqs.json        FAQs of the British Columbia and Vancouver Island pages
ds/                    the one design system: tokens (styles.css), components, the living map (explore/)
DESIGN.md              its spec
app/design-system/     the specimen, at /design-system
content/towns/         one JSON per town; README.md there is the data rulebook
content/articles/      guides, experiences and activity articles, one JSON each, built from Herm's documents
content/places.json    map position of each place
content/itineraries/   itinerary data
scripts/content/       rebuilds articles and activities from the documents; README.md there
scripts/gate/          the content gate: crawl, checks, clicks, and the documents against the pages
public/prototype/media/  photos the records point at
scripts/lib/legacy-urls.mjs  the retired static site's URLs; each must stay a page (tested)
sources/               gitignored, read-only: the team's article .docx set and review PDFs
```

## Which file to edit

| Change | Edit |
|---|---|
| A town's copy, places, seasons, FAQs | `content/towns/<slug>.json` |
| An itinerary | `content/itineraries/` |
| A guide, story or experience | `content/articles/`; a rebuild from the documents overwrites it, so fix `scripts/content/` too |
| Where a place is on the map | `content/places.json` |
| A page's layout | its template in `app/(site)/_components/templates/` |
| A color, size, component or the map | `ds/`, and `DESIGN.md` with it |
| A URL | `app/(site)/_lib/urls.ts` (the PRD pattern); never break a URL in `scripts/lib/legacy-urls.mjs` |

## Ship a change

```bash
npx tsc --noEmit -p . && npm run lint && npm test && npm run build
npm start              # then, in another shell:
QA_BASE=http://127.0.0.1:3000 npm run qa:runtime
QA_BASE=http://127.0.0.1:3000 npm run gate   # what every page has to carry, and the controls pressed for real
```
Then branch, PR, merge to `main`, and check the change on the live URL. Not done until it shows there. The merge is the production deploy and is pre-approved (D-39).

## Repo rules

1. Links come from `route.*` in `urls.ts`, never typed by hand. A subject has exactly one URL; a guide has exactly one home.
2. Look: `ds/styles.css` tokens only, `ds/` components only. Inter only. No hardcoded hex. No italics. One primary button per screen.
3. Copy: no em dashes, no emoji, US English, brand written "ArcTrips". No counts as decoration (D-20). Facts come from `sources/` or the source cited in the record, never invented.
4. Every page has a way forward: stays to ArcTrips Stays, fishing to the sister brand, other activities "coming soon" with email capture (D-9, D-22).
5. Navigation: sticky header with the Destinations panel (D-29) and "Find a stay", breadcrumb, sticky tabs. No search; every page within two clicks (D-42, D-50).
   Restaurants are "Where to eat" on the town map and a guide, never an activity (D-50).
6. New images go in `public/prototype/media/<town>/`, resized. Cloudinary IDs (cloud `du9doarye`) must be checked to resolve before use.
7. No backend: records are JSON in the repo; forms validate but do not save (D-40).
8. A new page or redesign is approved on a branch served locally on the tailnet URL, recorded in `docs/decisions.md`, then merged. No `/proto` routes (D-41).

## Gotchas

- Scripts call `node node_modules/next/dist/bin/next` directly (Node 25 `.bin/` shim bug).
- The `.env*` files are leftovers; nothing in this repo reads them.
