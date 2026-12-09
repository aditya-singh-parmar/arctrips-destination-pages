# ArcTrips Destinations design system

Scope: every rebuild page of this repo (`app/proto/...`). One system. Tokens in `ds/styles.css`, components in `ds/components/`, the map in `ds/map/`, the specimen at `/design-system`. It replaced `@arctrips/ui` and the brand `DESIGN.md` copy in this repo (D-33, D-35). The static pages in `public/prototype/` keep `_system.css`.

## 1. Principles

| Principle | Rule |
|---|---|
| Photography is the stage | Real photos of the place, large, at 12px corners. No grey boxes, no illustration. |
| Quiet, exact type | Inter, five sizes, 600 for headings. Never 800. |
| Three styles a section | A section uses at most three type styles. Controls (buttons, tabs, nav, breadcrumb, badges) are chrome and do not count. |
| One primary action a screen | Everything else is secondary, quiet or a link. |
| Never a dead end | Every page ends on a way forward: the stay band, a fishing link, or email capture. |
| Hermelie's layouts | Sections, order and copy follow her designs. Design law overrides: no eyebrows or uppercase labels, no italics, no em dashes. |

## 2. Colour

The locked brand hues only. Utility names are the token names (`bg-azure-600`).

| Token | Use |
|---|---|
| `azure-600` | Primary button, focus ring |
| `azure-700` | Links, the current nav item |
| `azure-100` to `azure-400` | Mist band, icon wells, map zones, underlines |
| `azure-deep` | The stay band |
| `navy` | Footer, the hero panel, the south map zone |
| `azure-200` | Copy on navy and deep azure |
| `neutral-900` / `800` / `600` | Headings / running copy / quiet copy. Nothing a reader must read is lighter than 600. |
| `neutral-150` / `200` / `300` | Hairlines / list rules / input borders |
| `neutral-50` | Sunken band |
| `ocean-100`, `ocean-600`, `ocean-800` | Wildlife and availability only |
| `success-*`, `error-*` | Status only, always with an icon and a word |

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
| `shadow-raise` | The one shadow, navy tinted, for what floats: the mobile menu, the map card. Everything else is flat. |
| `max-w-wrap` / `px-gutter` | 1200px / 20 to 40px |
| `py-section` | 48 to 72px (D-30) |
| `h-header` / `h-tabs` | 64px / 52px, both sticky |
| Spacing | 4px steps |
| Motion | `ease-out-expo`; photos ease to 1.04 on hover over 700ms; reduced motion turns it off |

## 5. Components

| Component | File | For |
|---|---|---|
| `Header` | `Navigation.tsx` | Global header, Hermelie's order; mobile menu works without JavaScript |
| `Breadcrumb` | `Navigation.tsx` | Trail; with `origin` it writes BreadcrumbList data |
| `SectionTabs` | `SectionTabs.tsx` | Sticky page sections, marks the one in view |
| `TabNav` | `Navigation.tsx` | Sticky page tabs, each its own URL, the current one marked |
| `SkipLink` | `Navigation.tsx` | First focusable element, jumps to the content |
| `PhotoHero` | `Hero.tsx` | Home: one full-bleed photo with the h1, one line and two actions on it, at the content edge, over a navy fade |
| `SplitHero` | `Hero.tsx` | Destination: words left, photo right, `PhotoStrip` below |
| `PageIntro` | `Hero.tsx` | A list page's h1 and one line, no photo |
| `Section`, `SectionHeader`, `Block`, `Grid`, `Wrap` | `Section.tsx` | Grounds `paper`, `sunken`, `mist`, `navy`, `deep`; Hermelie's closing button |
| `DestinationCard` | `Cards.tsx` | Region, destination, itinerary; "Coming soon" without a link |
| `Tile` | `Cards.tsx` | Activity, season, species: photo, when to go, name, one line, "Explore" |
| `GuideRow` | `Cards.tsx` | A guide in a list |
| `ListRow` | `Cards.tsx` | A dense row: thumbnail, name, one line; for long lists |
| `FeatureList` | `Cards.tsx` | Three or four reasons on hairlines |
| `FactGrid` | `Content.tsx` | At a glance, seasons, getting there. Full width under its words; four facts make one row of four, otherwise rows of three |
| `Directory` | `Content.tsx` | Every destination by area |
| `StayBand` | `Content.tsx` | The way forward: ArcTrips Stays, or the sister brand's charters |
| `Faq`, `Accordion` | `Content.tsx` | Native disclosure; `schema` writes FAQPage data |
| `Prose` | `Content.tsx` | Guide copy at reading measure |
| `ArticleBody` | `Article.tsx` | A guide's body from its blocks, set as prose |
| `Chips`, `Segmented`, `fieldClass` | `Controls.tsx` | Filters, a two-way switch, the 48px text field |
| `EmptyState` | `Content.tsx` | Nothing yet, with the nearest way on |
| `EmailCapture` | `EmailCapture.tsx` | Coming soon: idle, invalid, submitting, success |
| `ButtonLink`, `Button`, `ArrowLink`, `Badge` | `Button.tsx` | One size (48px, body 600). Variants `primary`, `secondary`, `inverse`; a second action on dark is an `ArrowLink` in paper |
| `Footer` | `Content.tsx` | Hermelie's footer |
| `IslandMap` | `map/IslandMap.tsx` | The Discover Vancouver Island map |
| `Locator` | `map/Locator.tsx` | One place on the island |

## 6. Map

The Discover Vancouver Island map (Website-Builder `feat/dvi-closeout`, `survey/sections/islandmap.ts`), ported to React on these tokens.

| Part | Source |
|---|---|
| `map/island.ts` | Copied verbatim: the OpenStreetMap coastline, places at real coordinates, firs. Must show the attribution. |
| `map/imap.ts` | The behaviour: drag and pinch, Ctrl or Cmd and scroll to zoom, buttons and keys, region chips, search, clusters, label decluttering, the place card, the place in the URL hash. |
| `map/regions.ts` | Hermelie's five regions. DVI files places under seven; Cowichan joins South, each Gulf Island joins the region it lies in. |
| `map/island-map.css` | The look: azure water, white land, pale firs, azure pins, navy clusters. |

A place with a guide is a filled pin and a link; a place without one is an open pin, shown once zoomed in. The place list beside the map is the accessible route.

## 7. Search

Every component is search-ready by contract:
- It takes a heading `level`.
- It takes real `alt` text.
- Cards, tiles, tabs, the map and the directory are plain links.
- FAQ answers are in the DOM.
- The breadcrumb writes BreadcrumbList structured data, and the FAQ writes FAQPage.
- The specimen route is noindex.
