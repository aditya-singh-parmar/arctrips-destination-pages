<!-- Copied from brand/DESIGN.md at @arctrips/ui 1.18.0 (2026-12-08). Do not edit here: change brand/, then run npm run ds:sync. -->

# ArcTrips design

The visual system. Tokens live in `app/globals.css` and are the only values that exist: Tailwind's default colours, font sizes, radii and shadows are switched off. Every value below is final. Copy the token, never adjust it. If a token feels wrong, say so in your report; never pick a better one.

## Overview

Source: Whale Watching (`ArcTrips Whale Watching`, live at whale-booking-tau.vercel.app). Owner ruling 2026-10-01: the design system follows Whale, the most finished ArcTrips product. Where this file and Whale disagree, Whale wins, except for the owner rulings marked below (no eyebrows, the quote mark, azure header links, navy-tinted shadows).

Calm, clear and specific. White `paper`, `neutral-900` ink headings, one action colour (`azure-600`), the ArcTrips emerald (`ocean`) for wildlife, availability and money actions, a `navy` footer, and real photography of the place. Sections open with the heading itself: no label above it. Buttons are pills. Cards rest on a hairline ring and lift on hover.

Identity test: if a page could belong to any travel marketplace, it is wrong. The marks that make it ArcTrips:

| Mark | Rule |
|---|---|
| The heading | Tight ink type on white; landing sections at `text-section` weight 800, product pages at `text-hero`. |
| Buttons | Pills, `rounded-full`. A default 8px button radius is the loudest wrong detail on a page. |
| The wrap | `max-w-wrap`, 1200px, never 1280. |
| The footer | `navy` ground, paper text. |

## Colors

One palette serves every vertical. Tailwind utilities are the token names: `bg-azure-600`, `text-neutral-900`, `border-neutral-150`.

| Role | Tokens | Use |
|---|---|---|
| Primary: azure | `azure-100` `200` `250` `300` `400` `500` `600` `700` `800`, `azure-deep` | `azure-600` is the action colour: primary buttons, links, prices, focus ring, selected controls. Primary hover `azure-600/80`. Secondary buttons and selected chips `azure-100` with `azure-800` text, hover `azure-200`. Browse action `azure-700`, hover `azure-800`. Search commit (Check availability, the search submit) `azure-deep`. `azure-500` outline accent on badges. `azure-250` links on navy, `azure-300` focus on navy. `azure-400` chart and decoration only. |
| Navy | `navy` | Footer, deep bands, the toast plate, the Instant Book badge ground. Not a heading colour. |
| Secondary: ocean | `ocean-100` `200` `300` `500` `600` `700` `800` | The ArcTrips emerald. Wildlife and availability badges (`ocean-100` with `ocean-800` text), the commit action that takes money (`ocean-600`, hover `ocean-700`), the toast glyph (`ocean-300`), chart series 2. Never a navigation link. |
| Neutrals | `paper` `neutral-50` to `neutral-900` | `paper` the page. `neutral-50` muted bands, side nav rail, outline button hover. `neutral-100` skeleton. `neutral-150` every hairline. `neutral-200` control borders. `neutral-600` muted copy (meta lines, hints, ledes under section heads). `neutral-800` running copy. `neutral-900` ink: headings, nav, input text. |
| Success | `success-100` `600` `700` | Confirmed, completed, available. Ground `success-100`, text `success-700`, solid `success-600`. |
| Warning | `warning-100` `fill` `700` | Payment failed, verification needed, rescheduled. Ground `warning-100`, text `warning-700`; `warning-fill` (amber) for fills, badge borders and rating stars, with `neutral-900` text. |
| Error | `error-100` `600` `700` | Cancelled, failed, invalid. Ground `error-100`, text `error-700`; `error-600` for destructive actions, invalid borders and error text. |

Rules:

1. Navigation and choice are azure. Money is ocean: the one action per page that charges (Confirm and pay, Reserve) is `ocean-600`.
2. Status colours mean status only. Every status carries an icon and a word.
3. No colour identifies a vertical. A stay, a charter, a tour and a rental are named by icon plus label.
4. Text a reader has to read is `neutral-600` or darker.
5. Shadows are navy tinted. Never a grey shadow (owner ruling; Whale's stock component shadows are mapped to `shadow-lift` and `shadow-raise`).

Approved pairings:

| Ground | Body | Headings | Action |
|---|---|---|---|
| `paper` | `neutral-800` | `neutral-900` | `azure-600` |
| `neutral-50` | `neutral-800` | `neutral-900` | `azure-600` |
| `navy` | `paper` | `paper` | `azure-250` links, `paper` buttons |
| `azure-600` | `paper` only | `paper` | n/a |
| `ocean-600` | `paper` only | `paper` | n/a |
| Photography | `paper` over a navy scrim | `paper` | `paper` |

Where the colours come from: azure is the Pacific off Long Beach, ocean the kelp and green water off Ucluelet, navy the deep water past the kelp line.

## Typography

Inter is the only sans family (`font-sans`, loaded with `next/font`). Geist Mono (`font-mono`) is for data and code only. No serif anywhere. `font-serif` is forbidden.

Each tier is one Tailwind utility. Landing tiers are fluid; product tiers are fixed, so a task screen does not retune itself.

| Utility | Size | Weight | Line height | Tracking | Use |
|---|---|---|---|---|---|
| `text-display` | `clamp(2.7rem, 5.6vw, 4.4rem)` | 800 | 1.06 | -0.028em | The h1 of a landing or marketing page. |
| `text-section` | `clamp(1.9rem, 3.2vw, 2.7rem)` | 800 | 1.06 | -0.028em | Landing and listing section headings (h2), and the article h1. |
| `text-hero` | 30px | 700 | 1.15 | -0.02em | The h1 of a product page: results, checkout, trips, bookings, host pages. |
| `text-title-lg` | 24px | caller (700) | 1.33 | -0.012em | The h1 naming a listing on its own page, large subheads, stat values (600). |
| `text-title` | 20px | caller | 1.4 | 0 | Card titles (500), prices (600, `azure-600`), form section heads (600). |
| `text-subtitle` | 18px | caller (600) | 1.56 | 0 | Host and dashboard section heads. |
| `text-panel` | 1.22rem | 700 | 1.28 | -0.012em | Card and panel headings (h3). |
| `text-lede` | `clamp(1.05rem, 1.4vw, 1.22rem)` | 400 | 1.6 | 0 | The line under a landing heading, `neutral-600`, max `max-w-lede`. |
| `text-body` | 17px | 400 | 1.65 | 0 | Running copy, and large buttons and inputs below 768px (500 for buttons). |
| `text-control` | 14px | caller | 20px | 0 | Buttons (500), labels (500), tabs, badges, meta lines, table cells, inputs from 768px (400). |
| `text-control-sm` | 13px | 400 | 20px | 0 | Toast body and the smallest captions. |
| `text-statement` | `clamp(2.5rem, 5vw, 4.5rem)` | 300 | 1.08 | -0.02em | Docs only: the one opening statement on a guideline page. |

Weights: 400 body and inputs, 500 buttons, labels, nav links and card titles, 600 prices, badges and emphasis (in place of italics), 700 product headings, 800 landing headings.

Rules: one h1 per page. At most three type styles inside one section. Prices, dates, counts and anything in a column use `tabular-nums`. Measure: lede 52ch (`max-w-lede`), long copy 66ch (`max-w-measure`). `text-wrap: balance` on headings is in the base layer; never leave an orphaned word in a heading.

## Layout and spacing

Spacing is a 4pt scale. The only spacing steps allowed in `p-*`, `m-*`, `gap-*`, `space-*` and inset utilities: **0, px, 1, 2, 3, 4, 6, 8, 12, 16, 24** (4, 8, 12, 16, 24, 32, 48, 64, 96px). Space siblings with `gap-*` on the parent, never by stacking margins.

| Token | Utility | Value | Use |
|---|---|---|---|
| wrap | `max-w-wrap` | 1200px | Content column maximum. |
| gutter | `px-gutter` | `clamp(20px, 4vw, 40px)` | Horizontal page padding inside the wrap. |
| section | `py-section` | `clamp(64px, 7vw, 104px)` | Vertical padding of every section. Never a fixed value. |
| sidebar | `w-sidebar`, `grid-cols-[var(--spacing-sidebar)_minmax(0,1fr)]` | 248px | Docs sidebar column. |
| tap | `min-h-tap`, `min-w-tap`, `size-tap` | 44px | Minimum touch target. |
| measure | `max-w-measure` | 66ch | Long-form copy. |
| lede | `max-w-lede` | 52ch | Lede lines. |

Responsive is mobile first: design at 375px, enhance at `md:` (768) and `lg:` (1024) up to 1440. No horizontal page scroll at any width.

## Elevation and shape

Radius, three values for surfaces and one for choice boxes, there is no fifth:

| Utility | Value | Use |
|---|---|---|
| `rounded-full` | 999px | Buttons, pills, badges, radios, switches, avatars, the search bar. |
| `rounded-card` | 14px | Cards, inputs, selects, textareas, tab lists, toggle groups, alerts, toasts, photos, dialogs. |
| `rounded-control` | 9px | Tab triggers, side nav items, small tiles and menu items. |
| `rounded-choice` | 4px | Checkboxes and multi-select choice boxes only. A 16px box at 9px reads as a radio (owner ruling 2026-10-08). |

Shadow, three values, all navy tinted:

| Utility | Use |
|---|---|
| `shadow-lift` | A card on hover, menus, popovers, the active tab thumb. |
| `shadow-raise` | The search bar, dialogs, drawers, sheets, the toast. |
| `shadow-media` | Photography: gallery tiles, hero plates, destination and article photos. |

Cards rest on a hairline (`ring-1 ring-neutral-900/10` or `border border-neutral-150`) and take `shadow-lift` on hover. Never a resting border and a shadow together.

## Motion

One curve for every transition: `ease-arc` (`cubic-bezier(.16, 1, .3, 1)`), the default for every `transition` utility at 200ms. 300ms for reveals and overlays. Motion is calm: fades and short (4 to 8px) translations, no bounces, no parallax. Focus is a 3px `azure-600/50` ring. `prefers-reduced-motion` is honoured globally in the base layer; JS-driven motion checks it too. Content is visible by default: never hide content until a script runs.

## Imagery and icons

- Real photography of the listing, the place and the experience. Never a grey box. Demo photos come from `public/photos/`: ArcTrips' own Tofino and Ucluelet photography (cabins, an oceanfront house, charter boats, a salmon catch, grey whales, a canoe, surf, rainforest), reused from the splash, landing and whale-tour repos. Alt text for each is in `lib/fixtures.ts`.
- Media corners `rounded-card`; photography takes `shadow-media`. Crops: `aspect-photo` (4:3) for cards, `aspect-hero` (16:9) for galleries and heroes, `aspect-portrait` (3:4) for destination tiles.
- Loading skeletons mirror the real layout on `bg-neutral-100`.
- Text on photography sits over a navy scrim, never over open sky.
- Alt text: one plain sentence describing the scene, naming the place. Empty alt when an adjacent label already names the thing.
- Icons: `lucide-react` for everything it covers, through the named groups in `lib/icons.ts` (browse them on the Foundations page). For what Lucide lacks (whale, orca fin, kayak, halibut, salmon, crab, float plane, tide, rainforest, cabin, dock, crab pot) use `ArcTripsIcon`, drawn in the same construction. Never a third icon set. Line icons, stroke width 2 at every size, `currentColor`. Sizes 16 (dense UI), 20 (beside a button label), 24 (standalone). `aria-hidden` when labelled by adjacent text.
- Vertical icons, one each, used identically everywhere: stays `BedDouble`, fishing charters `Fish`, whale watching `Waves`, kayaking `Sailboat`, other activities `Mountain`.

## Logo

Files in `public/logo/`: `arctrips-mark-{azure,navy,ink,slate,fog,white}.svg` and `arctrips-icon.svg`. The mark is a single hairline stroke resolving into a mountain on the left and a breaking wave on the right. The wordmark is **ArcTrips**, one word, mixed case, set in 800 weight in `navy` beside the mark (horizontal lockup, the default). Rules: never recolour a file (pick the colourway), never stretch, clearspace equals the wordmark cap height, never on a busy photo without a scrim, white mark only on navy or photography. The emerald colourway is retired.

## Components

The inventory, props, variants, states and acceptance checks for every component are in `docs/plan.md`. The rules every component inherits:

1. **Four states for data.** Any list, table or data-dependent component supports loading (skeleton, not spinner), empty (with a next action), error (what failed, that nothing was lost, a retry), and populated.
2. **Every interactive state is designed**: default, hover, focus-visible, active, disabled, plus loading, selected, invalid where they apply. No layout shift between states.
3. **Accessible by construction**: real labels, WAI-ARIA patterns, 44px targets, visible focus, colour never the only signal.
4. **Vertical-neutral**: components take data (`Listing`, `Booking`, `Host` from `lib/types.ts`), never a `vertical` prop that changes styling.
5. **Buttons**: pills, `text-control` weight 500, 16px icons. Sizes 32px (`sm`), 44px (default), 56px (`lg`, hero). Primary `bg-azure-600 text-paper` hover `bg-azure-600/80`. Secondary `bg-azure-100 text-azure-800` hover `bg-azure-200`. Outline `border border-neutral-150 text-neutral-900` hover `bg-neutral-50`. Ghost `text-neutral-900` hover `bg-neutral-50`. Commit `bg-ocean-600 text-paper` hover `bg-ocean-700` for the one action that takes money. Browse `bg-azure-700`. Search `bg-azure-deep`. Destructive `bg-error-600 text-paper`. Disabled at 50% opacity. One primary per view.
6. **Inputs**: `rounded-card border border-neutral-200 bg-paper text-neutral-900`, 44px tall with 17px text below 768px, 36px tall with 14px text from 768px (44px hit area kept on touch), `px-3`. Focus `border-azure-600` plus a 3px `azure-600/50` ring. Invalid `border-error-600` on an `error-100` tint plus an error message in words with an icon. The label sits above (14px, 500), the hint under the control.
7. **Cards**: `rounded-card bg-paper p-4`, resting on a hairline ring, `shadow-lift` on hover, no translate.
8. **No eyebrows.** Owner ruling 2026-09-30: no small uppercase or wide-tracked label above a heading, anywhere (docs, product, marketing). A section opens with its heading and an optional lede. No `uppercase` + `tracking` label text at all.
9. **Quotes** have no left rule and no indent: a small azure opening quote mark above (lucide `Quote` with `rotate-180`, because the raw icon is a closing mark), ink text closed by the same icon unrotated set inline after the last word (every quote opens and closes; a list of short quotes uses curly quotes on each line instead), and a source line with the name in weight 600 and the place and listing in `neutral-600`. Show them full width, never squeezed into narrow columns.
10. **Prices lead.** Every price renders through `PriceTag` (booking-and-checkout): the amount in `text-title font-semibold text-azure-600 tabular-nums` on cards and summaries (`text-title-lg` for the checkout total), the unit on the same baseline in `text-control text-neutral-600`. On a listing card the price is the most prominent text after the title. Never hide a fee: totals show their lines through `PriceBreakdown`.

## Host scope

The host app has its own scale (owner ruling 2026-10-06: approved designs win on the host side only). Everything under `data-scope="host"` uses it: body and controls 14.88px, page title 43.2px at weight 800 in navy and the lede 19.52px (both at every width), section heads 19.52px at weight 700, headings and names in navy, controls at weight 600, inputs and selects 44px with a 9px radius, buttons 44px with 20px sides, text links without an underline. The guest side never sets the attribute and is unchanged. The scope changes variables, not components: see the Host scope page on the docs site and `packages/ui/CHANGELOG.md` 1.6.0.

## Do's and Don'ts

| Do | Don't |
|---|---|
| Use a token utility for every colour, size, radius, shadow and space. | Arbitrary values (`text-[13px]`, `bg-[#f5f5f5]`, `mt-[7px]`), `style={{}}`, new CSS files. |
| Pill buttons, azure for action, ocean for the one money action. | Rounded-rectangle buttons, ocean on a navigation link. |
| A heading opens the section on its own. | An eyebrow label above the heading, or any uppercase tracked label. |
| Real Tofino and Ucluelet data: "Timber cabin above Big Beach, $245 per night". | Lorem ipsum, "Listing title", "John Doe", grey boxes. |
| Weight 600 for emphasis. | Italics, em dashes, emoji, exclamation marks. |
| A cabin, a charter and a tour side by side in multi-item demos. | Fishing-only or whale-only examples. |
| Navy-tinted shadows, a navy scrim over photography (the hero scrim is a left-to-right navy gradient, as Whale draws it). | Grey shadows, glows, decorative gradients. |
