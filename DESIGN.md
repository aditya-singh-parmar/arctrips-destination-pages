# ArcTrips Destinations design system

Scope: every page of this site. Tokens in `ds/styles.css`, components in `ds/components/`, the living map in `ds/explore/`, page parts in `app/(site)/_components/`, the specimen at `/design-system`. The look is the owner's approved living map (D-50).

## 1. Principles

| Principle | Rule |
|---|---|
| Photography is the stage | Real photos of the place, large, at 12px corners. No grey boxes, no illustration. |
| Quiet, exact type | Inter, five sizes, 600 for headings. Never 800. |
| Three styles a section | A section uses at most three type styles. Controls (buttons, tabs, nav, breadcrumb, badges) are chrome and do not count. |
| One primary action a screen | Everything else is secondary, quiet or a link. |
| Never a dead end | Every page ends on a way forward: the stay band, a fishing link, or email capture. |
| One design for every destination page | The province (home), Destinations, regions and towns share the month opening or a title with photos, and the list with the map beside it (`Around.tsx`, `Explorer`). A section of that list is two photos side by side, then its places in one column of rows (D-51). |
| One column of words | Text and links run in one column. Only photographs sit side by side, never full width (D-44, D-49). |
| Two clicks | Every page is at most two clicks from any other. There is no search (D-42). |
| Herm's content | Sections, order and copy follow Herm's articles and notes. Design law overrides: no eyebrows or uppercase labels, no italics, no em dashes. |

## 2. Colour

The locked brand hues only. Utility names are the token names (`bg-azure-600`).

| Token | Use |
|---|---|
| `azure-600` | Primary button, focus ring |
| `azure-700` | Links, the current nav item |
| `azure-100` to `azure-400` | Mist band, icon wells, month badges, underlines, map regions and parks |
| `azure-deep` | The stay band |
| `navy` | Footer |
| `azure-200` | Copy on navy and deep azure |
| `neutral-900` / `800` / `600` | Headings / running copy / quiet copy. Nothing a reader must read is lighter than 600. |
| `neutral-150` / `200` / `300` | Hairlines / list rules / input borders |
| `neutral-50` | Sunken band |
| `success-*`, `error-*` | Form status only, always with an icon and a word |

No green anywhere else, the map included (D-47).

## 3. Type

Inter, variable (weight and optical size), loaded by `ds/font.ts`. A page shell applies it with `inter.variable` and `inter.className`.

Five sizes, each a clear step from the next. Nothing else compiles.

| Utility | 1440px | 375px | Weight | Use |
|---|---|---|---|---|
| `text-display` | 64px | 44px | 600 | Every h1, one per page |
| `text-heading` | 40px | 30px | 600 | Section h2 |
| `text-subheading` | 22px | 22px | 600 | Card, tile, panel h3 |
| `text-body` | 17px | 17px | 400, 600 | Copy, ledes, links, buttons, nav, tabs, fields |
| `text-small` | 14px | 14px | 400, 500 | Badges, breadcrumb, hints, map labels, legal line |

Rules: one h1 per page; every component takes `level` so the outline never skips. Ledes are `text-body`; a control never adds a size. Data uses `tabular-nums`. Measure 68ch, ledes 56ch.

## 4. Shape, depth, space

| Token | Value |
|---|---|
| `rounded-control` | 6px: buttons, inputs, badges, icon wells (D-30) |
| `rounded-card` | 12px: photos, panels, the map |
| `shadow-raise` | The one shadow, navy tinted, for what floats: the mobile menu, the map's photo card. Everything else is flat. |
| `max-w-wrap` / `px-gutter` | 1200px / 20 to 40px |
| `py-section` | 48 to 72px (D-30) |
| `h-header` / `h-tabs` | 64px / 52px, both sticky |
| Spacing | 4px steps |
| Motion | `ease-out-expo`; photos ease to 1.04 on hover over 700ms; reduced motion turns it off |

## 5. Components

| Component | File | For |
|---|---|---|
| `Opening` | `ds/explore/Opening.tsx` | A town's top: name, line, buttons, the busy-months curve, and activity photographs that reorder by month. Opens on the reader's current month |
| `Explorer` | `ds/explore/Explorer.tsx` | A list of activity sections with the map beside it. The map follows the section in view |
| `IslandFrame` | `ds/explore/IslandFrame.tsx` | The whole island in a frame, its towns listed at the right |
| `MapBox` | `ds/explore/MapBox.tsx` | The map itself, with zoom, full screen and "Follow the page" |
| `Actions`, `StayStrip`, `StayBand` | `_components/Booking.tsx` | Booking: the buttons under a title, the strip midway, the band at the end |
| `PhotoTiles` | `_components/Parts.tsx` | Photographs that carry their own title: guides, activities. Every row is full |
| `Beside`, `IconList`, `SeasonCards`, `TripCards` | `_components/Parts.tsx` | Words with photographs next to them, at a glance, four seasons, itineraries |
| `ArticleBody` | `ds/components/Article.tsx` | An article from its blocks: headings, copy, lists, tables, facts, photographs, photo cards |
| `PanelHeader`, `Breadcrumb`, `SectionTabs`, `SkipLink` | `_components/nav/`, `ds/components/` | The shell. The header holds the one primary button, "Find a stay" |
| `Section`, `SectionHeader`, `Grid`, `Wrap` | `ds/components/Section.tsx` | Grounds `paper`, `sunken`, `mist`, `navy`, `deep` |
| `DestinationCard` | `ds/components/Cards.tsx` | Region, destination, itinerary |
| `ButtonLink`, `Button`, `ArrowLink`, `Badge` | `ds/components/Button.tsx` | Variants `primary`, `secondary`, `inverse` |
| `Faq`, `Accordion`, `EmptyState`, `Footer`, `EmailCapture`, `Segmented` | `ds/components/` | Questions, nothing yet, footer, coming soon, a two-way switch |

## 6. Map

A real web map on open data, drawn in the brand's blues.

| Part | Source |
|---|---|
| Tiles | OpenFreeMap vector tiles and Mapzen terrain, both without a key. The credit stays visible. |
| `ds/explore/map.ts` | The style and the behavior: pins, photo card, regions, fit to section, wide view |
| `public/map/regions.json` | The regions a reader can pick |
| `content/places.json` | Where each place is, from OpenStreetMap |

- The map follows the page until the reader moves it; "Follow the page" hands it back.
- Whale watching and Fishing open on the whole island in island towns that lead with them. The next activity zooms in.
- Pins carry icons, never numbers. A town without a guide is a quiet dot and says "No guide yet".
- The list is the accessible route: everything on the map is also in the list.
- On a phone the map sits above the list. Without WebGL the photographs show instead.

## 7. Search engines

- Every component takes a heading `level` and real `alt` text.
- Cards, tiles, tabs and the town list are plain links.
- FAQ answers are in the DOM.
- The breadcrumb writes BreadcrumbList data and the FAQ writes FAQPage.
- The specimen route is noindex.
