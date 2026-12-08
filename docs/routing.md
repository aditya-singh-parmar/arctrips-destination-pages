# Routing: how a URL is made and served

URLs follow the PRD "URL Structure & Site Taxonomy" (Confluence space ADS, page 117735426):
`/{section}/{country}/{province}/{town}/{page-slug}`, lowercase, hyphenated, no trailing slash.

## The one rule

**A URL is computed from a record, never typed.** `app/(site)/_lib/urls.ts` holds the pattern (`route.*`),
and `app/(site)/_lib/pages.ts` enumerates every page from the records. That table is the URL map:

| Consumer | What it uses the map for |
|---|---|
| `app/(site)/[[...path]]/page.tsx` | the static params (every page is prerendered) and which template renders a path |
| `app/sitemap.ts` | sitemap.xml |
| `app/(site)/_lib/nav.test.ts` | every breadcrumb and tab points at a page; every old URL is still a page |
| `scripts/qa-runtime.mjs` | reads the running server's sitemap.xml and loads every page |

Adding a page means adding a record (a town file, a guide, an itinerary). Its URL follows.

## How a request is served

```
GET /destinations/canada/bc/tofino/things-to-do/hiking
  -> app/(site)/[[...path]]/page.tsx, prerendered at build
  -> pageFor(path) -> { t: "activity", town, ta } -> ActivityPage
```

`/` renders British Columbia; its canonical tag names `/destinations/canada/bc`, so the page has one address.

## The retired static site (D-36)

Until 2026-12-09 the site was static HTML in `public/prototype/`, served at the same URLs by rewrites.
`scripts/lib/legacy-urls.mjs` lists those files and URLs. Every one of those URLs is a page of this site (the
test fails otherwise), and `next.config.ts` sends `/prototype/<file>.html` and the old `/proto/rebuild/...`
prefix to the one URL with a 308.
