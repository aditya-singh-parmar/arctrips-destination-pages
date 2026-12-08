# ArcTrips Destination Pages

Destination and activity guides for British Columbia that send travelers on to ArcTrips stays.
Live: https://arctrips-destination-pages.vercel.app (deploys from `main`).

It is a static site: 106 HTML files in `public/prototype/`, served on clean URLs by a thin Next.js shell.
There is no backend and no database.

## Layout

```
public/prototype/      the site: every page, _system.css, _nav.js, data JSON, brand, media. Edit here.
content/towns/         one JSON per generated town page, and README.md (the data rules)
content/itineraries/   itinerary data for the itinerary pages
scripts/towns/         builds the generated town pages from content/towns/
scripts/itineraries/   builds the itinerary pages from content/itineraries/
scripts/lib/routes.mjs the URL map: file -> route. Everything that needs a URL reads it.
scripts/nav-rebuild.mjs, canonical-rebuild.mjs   write the shared header and canonical tags into every page
scripts/qa-*.mjs       the gates
app/                   Next shell: rewrites (next.config.ts), sitemap, robots, 404
docs/decisions.md      owner rulings, newest last
docs/routing.md        how URLs are served and what breaks them
sources/               gitignored team files: the article .docx set, review PDFs
```

## Commands

```bash
npm ci
npm run dev           # http://127.0.0.1:3000
npm run pages         # regenerate town and itinerary pages, then nav and canonical passes
npm test              # URL contract
npm run qa            # every page: links, anchors, images, assets, hard rules
npm run build
npm run qa:runtime    # every route in Chromium; needs a running server (QA_BASE=<origin> for another)
```
