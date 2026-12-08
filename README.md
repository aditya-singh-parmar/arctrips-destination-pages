# ArcTrips Destination Pages

Destination and activity guides for British Columbia that send travelers on to ArcTrips stays.
Live: https://arctrips-destination-pages.vercel.app (deploys from `main`).

One Next.js site on one design system. Every page is rendered from records (JSON in the repo) at the URL the
taxonomy PRD gives it. There is no backend and no database yet.

## Layout

```
app/(site)/            the site: one catch-all route, the shell, page templates, records (_lib, _data)
ds/                    the design system: tokens, components, the Vancouver Island map
DESIGN.md              the design system spec; the specimen is at /design-system
content/towns/         one JSON per town, and README.md (the data rules)
content/itineraries/   itinerary data
public/prototype/media/  photos
scripts/qa-runtime.mjs every page in Chromium at 375 and 1440, plus every old URL
docs/decisions.md      owner rulings, newest last
docs/routing.md        how URLs are made and served
sources/               gitignored team files: the article .docx set, review PDFs
```

## Commands

```bash
npm ci
npm run dev           # http://127.0.0.1:3000
npm test              # URLs and navigation from the records; every old URL still a page
npm run lint
npm run build
npm run qa:runtime    # needs a running server (QA_BASE=<origin> for another)
```
