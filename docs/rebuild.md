# Rebuild: structure

Scope: the content model, URL map, navigation and page templates for the rebuilt Destination Pages (Next.js, Supabase, `/admin`, as Salmon Eye). Status: draft for owner approval, 2026-12-08. Nothing is built until this is approved (D-28). Design and prototypes come after.

Sources: owner answers 2026-12-08 (D-28); URL PRD, Confluence ADS 117735426; Herm's "Arc Trips BC Destination Pages Recommendations" (three rounds, 2026-11-12 to 2026-11-26); `docs/decisions.md`.

## 1. The problem this solves

| Symptom in Herm's doc | Cause | Fix in the rebuild |
|---|---|---|
| "Apply this across all pages" on spacing, header, tab order, FAQ grouping, Stays links | 106 hand-built pages; a rule is applied page by page | 8 templates render every page; a rule is written once |
| Breadcrumbs and tabs differ page to page | Each page carries its own hand-typed nav | Breadcrumb and tabs are computed from the content tree |
| Towns use invented tab names ("Murals and arts", "Lake days"); Victoria lists sights, not activities | No shared activity list | One activity catalog; a town picks from it |
| Every photo swap, FAQ move or new guide waits on a developer | Content lives in HTML | Content lives in the database; Herm edits and publishes in `/admin` |
| ~200 planned guides, 42 itineraries, more towns coming | No authoring path | Articles, itineraries and towns are records with an editor |

## 2. Content model

Every page is one record. Relationships, not page code, produce navigation.

| Entity | Key fields | Notes |
|---|---|---|
| **Destination** | `kind` (province, region, town, area), `parent`, `slug`, name, hero photo, standfirst, why-go text, facts (where it is, getting there), order | BC is the province. Vancouver Island and Mainland are regions. Towns have a region. Areas (Long Beach, Clayoquot Sound) sit under a town |
| **Activity** (catalog) | name, slug, icon, `section` (things-to-do, whale-watching, kayaking, fishing), default booking path | Owner-managed list, see section 3 |
| **Town activity** | town, activity, intro, order, booking path override | Which activities a town offers, in which order. Drives the Things to do tab |
| **Place** | name, town, activities (one or more), area, photos, short description, long description, `featured` rank, temporarily closed flag | A beach, trail, viewpoint, winery. Shown as photo plus description (Herm). Top 6 per activity on the town page (D-20) |
| **Season** | town, activity (or none for the town overall), 12 monthly levels (Quiet, Moderate, Busy, Busiest, or Off season) | Feeds the calendar charts, which already work and are kept |
| **FAQ** | question, answer, attached to one of: town plus activity, town planning, article, itinerary | Grouped by activity on Things to do, planning-only on Plan your trip (D-24) |
| **Article** | title, slug, location (province or town), `section` (travel-guides, whale-watching, kayaking, stays, fishing), topic tags, hero, rich body, SEO title and description | Herm's guide backlog. URL comes from section plus location (section 4) |
| **Itinerary** | title, slug, length in days, interests, start and end destination, paces (relaxed, fast-paced), days with Morning, Afternoon and Evening stops, time at each stop, travel legs, overnight, other places, tips | Each stop can link a Place. One URL and one card per trip (D-23) |
| **Photo** | Cloudinary ID, alt text, credit, source, focus point | One library; a photo is replaced once and updates everywhere (the Schooner Cove case) |
| **Page text** | named blocks for the BC, Destinations, Travel guides and Itineraries landing pages | As Salmon Eye's Page text |

Every editable record has `status`: draft, published, unpublished. Only published records render publicly.

## 3. Activity catalog (starting list)

Herm, for Ucluelet: Hiking, Wildlife and whale watching, Fishing, Kayaking and paddling, Storm watching. Restaurants and markets are guides, not activities (Herm).

| Activity | Section (URL) | Booking path |
|---|---|---|
| Hiking and trails | things-to-do | Stays |
| Beaches | things-to-do | Stays |
| Wildlife and whale watching | whale-watching | Coming soon, email capture, then Stays |
| Fishing | fishing | Sister brand (Salmon Eye) |
| Kayaking and paddling | kayaking | Coming soon, email capture, then Stays |
| Storm watching | things-to-do | Stays |
| Surfing | things-to-do | Stays |
| Skiing and snowboarding | things-to-do | Stays |
| Mountain biking and cycling | things-to-do | Stays |
| Lakes and swimming | things-to-do | Stays |
| Wineries | things-to-do | Stays |
| Sights and culture (gardens, museums, murals, landmarks) | things-to-do | Stays |

Today's free-form tabs map onto this list during migration (for example, Chemainus "Murals and arts" becomes Sights and culture; "Markets and family days" becomes a guide). The owner can add to the catalog in `/admin`; Herm assigns activities to towns.

## 4. URL map

Every current URL keeps working at the same address (the PRD allows no redirects). Each URL is computed from the record, never typed.

| Page | URL | From |
|---|---|---|
| Destinations hub | `/destinations` | Page text, all regions and towns |
| Province (BC) | `/destinations/canada/bc` | Destination, kind province; also served at `/` |
| Region | `/destinations/canada/bc/{region}` | `vancouver-island`, `mainland` (today's slugs) |
| Town | `/destinations/canada/bc/{town}` | Destination, kind town |
| Things to do | `/destinations/canada/bc/{town}/things-to-do` | Town activities |
| Activity in a town | `/destinations/canada/bc/{town}/things-to-do/{activity}` | Section things-to-do |
| Activity in a PRD section | `/whale-watching/canada/bc/{town}`, `/kayaking/...`, `/fishing/...` | Activity `section` (today's slugs) |
| Area | `/destinations/canada/bc/{town}/{area}` | Destination, kind area (`tofino/long-beach`) |
| Town travel guide (Plan your trip) | `/travel-guides/canada/bc/{town}` | Town |
| Best time to visit | `/travel-guides/canada/bc/{town}/best-time-to-visit` | Town seasons and events |
| Article, common | `/travel-guides/canada/bc/{town}/{slug}`, or `/travel-guides/canada/bc/{slug}` for a BC-wide guide | Article, section travel-guides |
| Article, whale watching, kayaking, stays | `/blog/{section}/canada/bc/{town}/{slug}` | PRD blog rule |
| Article, fishing | `/fishing/blog/canada/bc/{town}/{slug}` | PRD fishing exception |
| Travel guides hub | `/travel-guides` | All articles, filter by place and topic |
| Itineraries | `/travel-guides/canada/bc/itineraries`, `/travel-guides/canada/bc/itineraries/{slug}` | Itinerary (today's slugs) |
| Search | `/search` | All published records |
| Dashboard | `/admin` | noindex |

Slug rule: a slug is editable until first publish. After that only an owner can change it, and the old slug keeps serving the page with a canonical tag naming the new URL (a rewrite, not a redirect).

## 5. Navigation

Three lines, the arrangement the reviewer asked for and D-21 approved, now generated:

| Line | Content | Computed from |
|---|---|---|
| 1. Global nav | ArcTrips, Destinations, Travel guides, Itineraries, Stays (arctrips.com/stays), search | Fixed |
| 2. Breadcrumb | British Columbia / Vancouver Island / Sidney / page | Parent chain. A region shows only where it has `in_breadcrumb` set: Vancouver Island yes, Mainland no, so Whistler reads British Columbia / Whistler (Herm) |
| 3. Page tabs | Depends on the template, section 6 | Template plus the town's activities |

- No sidebar, no breadcrumb dropdowns, destination switching only in search (D-3, D-6 stand).
- Canada is not a visible crumb (D-5). The BreadcrumbList JSON-LD matches the visible breadcrumb.
- "Nearby" links come from the region and a per-town nearby list, never "All of Vancouver Island" (Herm).

## 6. Templates

Eight templates render every page. Each template has one layout, and spacing, tab order and booking path are set once.

| Template | Tabs (line 3) | Sections |
|---|---|---|
| Province | Overview, Regions, Getting around, Plan your trip | Intro; regions with their towns in priority order (D-25, D-26); ferries, roads, airports; links to itineraries, best time, guides (Herm) |
| Region | Overview, Towns, Travel guides, Plan your trip | Intro; towns; guides for the region; when to go for the region (Herm) |
| Town | Overview, Things to do, Plan your trip | Why go with facts; when to go (crowds first, weather last and small, D-20); top activities; nearby; Stays |
| Things to do / activity | the town's activities | Places as photo plus description, top 6 per activity on the town page and the full list on the activity page; activity calendar; activity FAQs; booking path |
| Plan your trip (town travel guide) | Best time to visit, Itineraries, Guides | Planning FAQs; itineraries touching the town; articles for the town; Stays (Herm) |
| Article | none | Title, hero, body, related places, FAQs, related articles, booking path |
| Itinerary and index | none | Pace switch, timed days, other places; index filters Length, Interest, Pace (D-23) |
| Hub (Destinations, Travel guides, Search) | none | Lists and filters over published records |

## 7. Dashboard (`/admin`)

| Area | What Herm can do | Owner only |
|---|---|---|
| Destinations | Edit text, hero, facts, nearby, order; add a town or area; publish, unpublish | Delete; change a published slug |
| Activities | Assign activities to a town, write intros, set order | Edit the catalog |
| Places | Create, edit, photos, featured rank, closed flag, publish | Delete |
| Seasons | Edit monthly levels per town and activity | |
| FAQs | Create, edit, move between town, activity and article, order | |
| Articles | Rich text editor with photos and galleries, SEO fields, preview, publish | |
| Itineraries | Days, stops, paces, filters, publish | |
| Media | Upload, replace, alt text, credit, focus point | |
| Users | | Invite and remove editors |

Roles: owner (Aditya, Sam) and editor (Herm). Editors publish directly (D-28). Every save keeps a revision, so any page can be rolled back by an owner. Publishing refreshes the affected pages within seconds (on-demand revalidation, no redeploy).

Gap checks the build must handle:
- Unpublishing a town that articles, itineraries or places point to: the editor is shown what links to it; the links hide on the public site instead of breaking.
- Deleting a photo in use: blocked, with the list of pages using it.
- Two editors on one record: the second save is refused if the record changed since it was opened.
- A town with no activities, places or seasons yet: its page renders the sections it has and hides the rest; it can be published as soon as it has a name, hero and why-go text.
- Required alt text on every photo; required SEO title and description before an article can be published.

## 8. Stack

| Part | Choice |
|---|---|
| App | Next.js 16 App Router, Tailwind, shadcn/ui, in this repo (`src/`), replacing the static site at cutover |
| Data | Supabase, the shared ArcTrips database, own schema `destinations` (as Salmon Eye uses `salmoneye`) |
| Auth | Supabase Auth, role in `app_metadata` |
| Media | Cloudinary cloud `du9doarye` |
| Hosting | Same Vercel project and URL; the static site stays live until cutover |

## 9. Delivery order

1. This structure, approved by the owner.
2. Design system and navigation as clickable prototypes on a tailnet URL (province, region, town, activity, plan your trip, article, itinerary), on fixtures, for approval.
3. Database schema and `/admin`.
4. Migration of today's content into the database, reshaped to the catalog and Herm's open comments.
5. Cutover on the same URLs; the URL sweep must return 200 for every current route.

## 10. Assumptions

| # | Assumption | Owner |
|---|---|---|
| R-1 | Province-wide articles use `/travel-guides/canada/bc/{slug}`; the PRD names only the town form | Aditya Parmar |
| R-2 | Regions keep the town slot (`/destinations/canada/bc/vancouver-island`); the PRD has no region level | Aditya Parmar |
| R-3 | The activity catalog in section 3 is the starting list | Aditya Parmar |
| R-4 | Canonical origin stays the Vercel URL until arctrips.com serves these pages (A-2) | Aditya Parmar |
