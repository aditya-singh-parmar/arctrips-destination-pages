# ArcTrips Destinations design system

Scope: every rebuild page of this repo (`app/proto/...`). One system. Tokens in `ds/styles.css`, components in `ds/components/`, the map in `ds/map/`, the specimen at `/proto/design-system`. Nothing here imports `@arctrips/ui`; after owner approval it replaces `@arctrips/ui` and the brand `DESIGN.md` copy in this repo (D-33).

## 1. Principles

| Principle | Rule |
|---|---|
| Photography is the stage | Real photos of the place, large, at 12px corners. No grey boxes, no illustration. |
| Quiet, exact type | Inter at 600 for headings, display cut above 32px. Never 800. |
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

| Utility | Size | Weight | Line height | Tracking | Use |
|---|---|---|---|---|---|
| `text-display` | 40 to 72px | 600 | 1.02 | -3.2% | The landing h1 |
| `text-title` | 36 to 56px | 600 | 1.05 | -3% | Every other h1 |
| `text-heading` | 28 to 40px | 600 | 1.1 | -2.6% | Section h2 |
| `text-subheading` | 19 to 22px | 600 | 1.3 | -1.4% | Card, tile, panel h3 |
| `text-lede` | 18 to 21px | 400 | 1.55 | -0.8% | The sentence under a page h1 |
| `text-body` | 17px | 400, 600 | 1.65 | -0.4% | Copy, section ledes, card lines, links |
| `text-label` | 15px | 500 | 1.4 | 0 | Buttons, tabs, nav, breadcrumb, field labels |
| `text-caption` | 13px | 400, 500 | 1.5 | 0 | Badges, hints, the legal line |

Rules: one h1 per page; every component takes `level` so the outline never skips. Section ledes are `text-body`, not `text-lede`. Data uses `tabular-nums`. Measure 68ch, ledes 56ch.

## 4. Shape, depth, space

| Token | Value |
|---|---|
| `rounded-control` | 6px: buttons, inputs, badges, icon wells (D-30) |
| `rounded-card` | 12px: photos, panels, the map |
| `shadow-lift` / `shadow-raise` | Navy tinted. A surface takes a hairline or a shadow, never both. |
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
| `PhotoHero` | `Hero.tsx` | Province landing: photo, navy panel, h1, two actions |
| `SplitHero` | `Hero.tsx` | Destination: words left, photo right, `PhotoStrip` below |
| `Section`, `SectionHeader`, `Block`, `Grid`, `Wrap` | `Section.tsx` | Grounds `paper`, `sunken`, `mist`, `navy`, `deep`; Hermelie's closing button |
| `DestinationCard` | `Cards.tsx` | Region, destination, itinerary; "Coming soon" without a link |
| `Tile` | `Cards.tsx` | Activity, season, species |
| `GuideRow` | `Cards.tsx` | A guide in a list |
| `FeatureList` | `Cards.tsx` | Three or four reasons on hairlines |
| `FactGrid` | `Content.tsx` | At a glance, seasons, getting there |
| `Directory` | `Content.tsx` | Every destination by area |
| `StayBand` | `Content.tsx` | The way forward to ArcTrips Stays |
| `Faq` | `Content.tsx` | Native disclosure; `schema` writes FAQPage data |
| `Prose` | `Content.tsx` | Guide copy at reading measure |
| `EmptyState` | `Content.tsx` | Nothing yet, with the nearest way on |
| `EmailCapture` | `EmailCapture.tsx` | Coming soon: idle, invalid, submitting, success |
| `ButtonLink`, `Button`, `ArrowLink`, `Badge` | `Button.tsx` | Variants `primary`, `secondary`, `quiet`, `inverse`, `inverseOutline` |
| `Footer` | `Content.tsx` | Hermelie's footer |
| `IslandMap`, `Locator` | `map/IslandMap.tsx` | Regions of the island; one place on the island |

## 6. Map

The coastline is the Discover Vancouver Island outline (Website-Builder `survey/island.ts`), copied verbatim to `ds/map/island.ts`. Hermelie's five regions are polygons clipped to it: the coast is exact, and the inland borders are drawn by hand for reading, not navigation. Towns place with `TOWN_MARKERS` or `projectLatLon`.

## 7. Search

Every component is search-ready by contract:
- It takes a heading `level`.
- It takes real `alt` text.
- Cards, tiles, tabs, the map and the directory are plain links.
- FAQ answers are in the DOM.
- The breadcrumb writes BreadcrumbList structured data, and the FAQ writes FAQPage.
- The specimen route is noindex.
