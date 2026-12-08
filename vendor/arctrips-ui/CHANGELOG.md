# Changelog

Every release of `@arctrips/ui`. Versions follow semver: a patch fixes, a minor adds components or props, a major removes components or changes props in a way that breaks existing code.

## 1.18.0 (2026-11-17)

- `SiteHeader` `navStyle="segmented"`: the primary links as one bordered capsule of 44px buttons in the true centre of the bar, the current page filled navy. The default `links` is unchanged.

## 1.17.0 (2026-11-17)

- `SiteFooter` `lead`: a closing heading, one sentence and actions that open the footer above the logo and the links, separated by a hairline. For a page that ends on its promise instead of a separate closing band.

## 1.16.1 (2026-11-17)

- `HeroBlock` overlay with the search inside: the search's panels (Where, the calendar, Who) open past the hero's foot instead of being cut off by it. The photograph is clipped in its own layer, and the hero sits above the section after it.

## 1.16.0 (2026-11-17)

- `HowItWorks` showcase: `HowItWorksStep.photo` fills the step's panel with a photograph, edge to edge and uncropped by any card, and the preview floats small and whole at its foot.

## 1.15.0 (2026-11-17)

- `HowItWorks` showcase is a row of equal cards: a tinted panel of one ratio with the step's preview inset and cropped at its foot, then the step number, title and line. The preview is a picture (inert): no focus, no clicks. Cards stack below the 4xl container width, two to a row from xl.

## 1.14.0 (2026-11-17)

- `HowItWorks` showcase is one journey with every step in view: the steps side by side on one rule, each title and line above its preview, set straight on the section ground and aligned across the row. No scrolling or clicking drives it, and it takes about one screen instead of one screen per step. A phone stacks each step above its preview.

## 1.13.1 (2026-11-17)

- `HowItWorks` showcase moves by scrolling, not clicking: the steps form a tall column and the preview panel stays beside them; the step nearest the middle of the window shows its preview. Previews keep their place in the panel, so nothing jumps. A phone still reads each step above its own preview.

## 1.13.0 (2026-11-17)

- `HowItWorks` `variant="showcase"`: numbered steps you can choose on the left, the chosen step as it looks in the product (a card, a price breakdown, a message) on the right. Each step sits above its own preview on a phone. `HowItWorksStep.preview` holds the preview.

## 1.12.0 (2026-11-17)

Owner review of the Stays Home in the Figma layout.

- `HeroBlock` `align="center"` (overlay): the h1, lede, search and actions sit in the middle of the photograph.
- `ReviewCard` `mark={false}` and `ReviewsBand` `mark={false}`: no quote mark; the guest opens the card, then the stars and the words. In the band the cards share one height.
- `FeatureGrid`: `Feature.photo` makes the cards variant lifted photo cards of one height; `photo` on the pillars variant sets the pillars on azure letter tiles beside a photograph. Every cards variant now fills its row height.
- `HowItWorks`: `HowItWorksStep.photo` on every step turns the steps into lifted photo cards with the number on the photograph.
- `NewsletterSignup` (section variant): the email field is the button's height and lines up with it, and the form takes seven of twelve columns.

## 1.11.0 (2026-11-17)

A compact stay card, for guest pages that lay out three stays to a row.

- `ListingCard` takes `arrangement="compact"` (grid layout): place, title, then bedrooms, beds and baths, then the rating on the left and the price on the right. No host block and no call to action; the whole card opens the listing.
- `Listing` takes optional `beds` and `baths`, which the compact card reads.

## 1.10.0 (2026-10-08)

Checkboxes read as checkboxes, and popovers and menus never run off the screen.

- New radius token `rounded-choice` (4px), for checkboxes and multi-select choice boxes only (owner ruling 2026-10-08). At 9px a 16px box read as a radio.
- `Checkbox`, the multi-select box in `ChoiceCardGroup` and the non-refundable box in `PolicyCard` use `rounded-choice`. Radios stay `rounded-full`.
- `Popover`, `DropdownMenu` and `AccountMenu` panels stop at `max-h-popover-max` (the window height less 10rem) and scroll inside, with overscroll contained. A long list of checkboxes in a filter popover now scrolls instead of running past the bottom of the window.
- `Popover` `flush` no longer sets `overflow-hidden`: the panel's own scroll clips to its corners.
- Docs: the radius scale shows four radii.

## 1.9.3 (2026-10-07)

Tile and switch-row titles take the heading ink. Outside the host scope the heading ink is neutral-900, so nothing changes there; inside it they are navy, as the approved listing editor v2 and wizard v3 draw them.

- `ChoiceCardGroup` tile labels: `text-heading` instead of neutral-900.
- `Switch` row variant titles (default emphasis): `text-heading` instead of neutral-900.

## 1.9.2 (2026-10-07)

Two additive props from the approved listing wizard v3. Every default look is unchanged.

New props
- `Switch`: `iconAlways` keeps the row variant's icon below 640px (the wizard's safety rows show it on a phone).
- `FileUpload`: `subtitle` (tint only) adds a second line under the title, moves the hint under the button and puts the upload glyph in the button. `labelHidden` keeps the label for screen readers only.

## 1.9.1 (2026-10-07)

Five co-host variants from the approved listing editor v4. All additive: every default look is unchanged.

New props
- `ComparisonTable`: `fit="dialog"` keeps both columns down to 416px of width (new container token `--container-compare-dialog`, 26rem) instead of 480px, for a dialog panel narrower than the page. Standalone behaviour is unchanged.
- `Dialog`: `leading`, a slot before the title and the description (an Avatar), 16px away and centred on them.
- `PersonRow`: `invited`, the initials on a warning-100 ground. `Avatar` takes `tone="invited"` (warning-100 ground, warning-700 initials) and `size="profile"` (56px).
- `SetupChecklist` (sections): `optional` and `icon` on a step. An optional step is listed but not counted in "N of M complete" or the bar, and its mark is the icon on a neutral-100 disc.
- `ChoiceCardGroup`: `variant="option"`, a full width single choice with an icon circle (40px, 48px from 640px), a description and a radio at the right.

Values with no token, nearest token used
- Avatar 56px had no size: added `profile` (size-14). Its initials use the 24px title-lg step, not the prototype's 19.52px.
- 2px gap between the option label and its description uses 4px (gap-1).
- Chosen option tile radio dot is 12px (size-3), as the prototype.
- The dialog fit width 416px is the nearest rem step (26rem) to the 432px content of a 480px host dialog.

## 1.9.0 (2026-10-07)

The pieces the approved host listing editor v2 and wizard v3 need, so the build uses only the design system. All additive: every existing prop keeps its default and every current consumer renders the same.

New components (4)
- `IconDisc` (foundations): a 32, 44 or 56px circle for one decorative icon. Tone `azure` or `paper`.
- `CounterRow` (forms): a labelled stepper. `appearance="track"` is the pill stepper on a neutral-50 track with a raised minus and an azure plus; `icon` draws an IconDisc.
- `PolicyCard` (host-tools): one selectable cancellation policy with a radio at the right, an inline badge, View details and an optional non-refundable row.
- `StagePills` (navigation): stage pills for a wizard. Width and fill changes run 250ms on `ease-arc`; reduced motion jumps.

New props
- `FileUpload`: `appearance="tint"` (azure-100 ground, 2px azure-300 ring, 56px paper icon disc, 32px by 24px padding), plus `icon`, `title`, `buttonLabel`.
- `RadioGroup`: `variant="chips"`, 44px option pills that fill azure and show a check.
- `MapPanel`: `height` (`strip` for the wizard map, 240px then 264px from 768px, or `48`, `60`, `66`, `80` for 192, 240, 264 and 320px), a draggable pin (`pin`, `onPinMove`, `pinLabel`) and a `hint` chip.
- `SetupChecklist`: `density="roomy"`, 64px nav rows.
- `Container`: `gutter="tight"`, a 16px gutter at every width.
- `DataTable`: `variant="plain"`, a hairline box with a neutral-50 head row.
- `Dialog`: `size="form"`, a 560px panel with 24px padding.
- `ActionBar`: `variant="plain"`, a save bar with a hairline on top only.
- `TextField`, `Select`, `TextArea`: `size="tall"`, 44px at every width (TextArea: 104px minimum height).
- `Text`: `tone="navy"` and `tight`, a 1.375 line height.
- `SiteHeader`: `centre` slot, centred from 1024px, its own row below.
- `PhotoFrame`: `aspect` also takes `3/1`, `5/2` and `free` (the parent sets the height).
- `ChoiceCardGroup`: `columns={4}` and `mark="add"` (a plus until chosen, then a check).
- `Switch`: `emphasis="title"`, a 17px weight 600 navy row title.
- `TextArea` `size="tall"` also pads 8px top and bottom.
- `Chip`: `tone` draws a static 32px summary chip (`azure`, `ocean`, `neutral`, `paper`).

Values with no token, nearest token used
- 20px paddings (policy card, track row, plain table cells, list indent) use 24px.
- 20px gap in the 560px dialog uses 24px.
- Policy checkbox corner 6px uses the 9px control radius.
- Policy badge is the 20px Badge, not the prototype's 28px pill.
- Stage pill left padding 6px uses 4px.
- Stage count hides below a 320px row (the prototype hides it below 330px).
- Line height 1.4 on a 17px title uses `leading-snug` (1.375, 23.4px instead of 23.8px).

## 1.8.1 (2026-10-07)

- Fix: `Toast` now animates. It fades in and rises 8px over 250ms, and on dismiss (timer, Dismiss button or action) fades out and sinks 8px over 250ms, the stack closes the gap, and `onDismiss` is called after the exit ends, so a list owner removes it only then. The entry used a CSS-only `starting:` style that was skipped when the toast mounted into a live region on the first paint, and there was no exit at all (the item was removed from the list in the same frame). The entry is now a two-frame state change, so it always runs. Under reduced motion it appears and leaves at once.
- The message is `text-body` (was `text-control-sm`), the action matches it, the glyph is 20px, and `ToastRegion` is `max-w-measure` wide (was 420px) so one line fits on desktop. It wraps on a phone.
- The action button now also dismisses the toast. New prop `hold` keeps a toast on screen without a timer (docs specimens).

## 1.8.0 (2026-10-07)

Owner ruling 2026-10-07: approved designs drive the design system. The pieces the approved co-host design (listing editor v4, Listings drawer v4) needs, so the build uses only the design system. New components 2 (total 161); everything else is an opt-in prop or variant.

New components
- `PersonRow` (data-display): avatar, name, meta line, trailing slot, optional chevron. With `onSelect` or `href` the whole row is the target, with designed hover, press and focus; buttons in the trailing slot stay their own targets. `variant="invite"` is the azure tinted "add someone" row with an icon in the avatar spot (a static callout without a target). `onActiveChange` reports pointer and focus entering and leaving. Below 560px of row width the trailing slot moves under the text. Also exports `PersonRowSkeleton`.
- `ComparisonTable` (data-display): columns with a head (name and one line), rows grouped by area, each area a disclosure button that summarises every column when closed (All, None, View only, n of m), marks as an icon and a word (Yes, View only, No), a highlighted column with `value` and a temporary `preview`, `picker` (Compare both plus one option per column), `only` for a single column, `density="compact"`, Expand all and Collapse all. Below 480px of its own width it shows one column.

Props and variants
- `SegmentedControl`: `appearance="track"`, one neutral-100 pill track with 4px padding and the selected option raised on paper (navy text, lift elevation), 36px tall at md and 32px at sm, each with a 44px hit area.
- `StepIndicator`: `variant="segments"`, the dialog progress: one 6px segment per step (azure up to the current one), then "Step n of N" and the step name. A progressbar with a value text.
- `Dialog`: `mobileSheet`. Below 640px the dialog is a bottom sheet (full width, flat bottom edge, grab handle, slides up). `BottomSheet` is unchanged: it is a sheet below 768px and a 512px centred panel above, with no sizes.
- Tokens: `--container-compare` (30rem) and `--container-person` (35rem), the container query widths of the two new components.

## 1.7.6 (2026-10-07)

- Fix: `Drawer`, `Dialog` and `BottomSheet` bodies are positioned, so absolutely positioned content inside them (screen reader text such as a field's character count, timeline marks) stays inside the scrolling body. Before, it was placed against the panel and made the whole panel scroll, so a drawer slid out of view while scrolling.

## 1.7.5 (2026-10-07)

- `Container width="page"` (host app pages) fills the space beside the rail instead of stopping at 1120px. With the rail collapsed the page no longer leaves an empty band on the right (owner, 2026-10-07).

## 1.7.4 (2026-10-07)

- `DateRangePicker` panel footer: Clear dates sits at the left edge and Done at the right edge in one row at every width. In `mode="single"` the date line under the calendar is gone (it repeated the field value); a visually hidden live region still announces the picked date. Range mode keeps the line, above the row, because it carries the night count.

## 1.7.3 (2026-10-07)

- `DateRangePicker`: `caption` (single mode, field variant). Default "Date", unchanged. `null` drops the caption and shows only the value line in the same 48px field; the aria-label stays `label, value or "not chosen"`.
- `DateRangePicker` with `panelInFlow`: the opened panel scrolls into view (`block: "nearest"`, no smooth scroll under reduced motion), so Done is not left under a sticky bar.

## 1.7.2 (2026-10-07)

- `bg-hatch` and `bg-hatch-strong` utilities: the diagonal hatch for blocked and synced calendar nights.
- Fix: the package build now ships every `@utility` block (`count-nums`, `field-grow`, `link-decoration`, `bg-hatch`); before, `styles.css` had none, so those utilities did nothing in consuming apps.
- Fix: `Icon` drew every glyph solid black since 1.7.0 (it passed `fill={undefined}`, which overrides lucide's `fill="none"`). It now passes `fill` only with `filled`.

## 1.7.1 (2026-10-07)

Owner ruling 2026-10-07: approved designs drive the design system. The options the approved host prototypes still needed. Every change is an opt-in prop or a scope value; guest rendering is unchanged except as noted.

Props
- `TextArea`: `variant="composer"` (one row that grows to 140px, 14px radius, 14px by 12px padding, 48px in the host scope, 44px elsewhere). `rows` below 3 is honoured and drops the 64px floor. Fix: the host scope's 12px vertical padding measured 0 because the input recipe's own vertical padding won; a textarea now sets its own. The base padding is 4px, as it always rendered.
- `MessageThread`: `meta="time"` shows the time only under a run. The meta line reads the `hint` colour (neutral-500 in the host scope).
- `Dialog`: `size="wide"` (520px) and `size="reader"` (680px); with md 480px and lg 580px in the host scope that is every width the host prototypes use. `closeVariant="paper"`. `BottomSheet` puts `role="dialog"` and `aria-modal` on its panel.
- `Text` and `Caption`: `tone="hint"`, the meta ink (neutral-500 in the host scope).
- `ConfirmDialog`: `size`, as `Dialog`.
- `IconButton`: `variant="paper"`, a ghost on a paper ground with 6px sides.
- `Select`: `ink="content"` reads the scope ink (neutral-800 in the host scope) instead of navy.
- `Drawer`: the title carries the 8px padding itself (same position, the header's geometry is unchanged).
- `Timeline` interactive: `bodyTone="muted"` on an event, for a "Set up by" line.
- `Split`: `stretch` makes the columns take the height of the taller and each column's child fill it, so a child can push a sticky save bar to the bottom with `mt-auto`.
- `Badge`: `marker` draws the numbered stage chip (32px paper pill, 20px azure-600 number circle, navy 14px label, lift shadow).
- `TextField`: `size="amount"` (88px tall, 30px weight 700 value) and `prefix`.
- `Heading`: `step="stage"` (hero, 24px on 32px below 768px).
- `PhotoFrame`: `radius="control"` (9px) for a 40px row thumbnail.

Tokens (new, default values only)
- `container-dialog-wide`, `container-dialog-reader`, `spacing-bare-x`, `spacing-amount-x`, `spacing-amount-suffix`, `text-amount`, `text-hero-stage`.
- `spacing-area-y` default is 4px (it was documented as 8px but never took effect).

## 1.7.0 (2026-10-06)

Host scope, second round: the gaps the Stays 1:1 gates found against the approved host prototypes. Everything is an opt-in prop or a host-scope value; guest rendering is unchanged except that `Dialog` now puts `role="dialog"` on its visible panel.

New components
- `MessageBubble` (booking-and-checkout): `side`, `content`, `as`; `MessageThread` renders it.
- `RatingBreakdown` (data-display): selectable star rows, 32px from 1024px, 44px below.
- `ListRow` (layout-and-surfaces): whole-row target, hover wash, hairline.

Props
- `Text`: `tone` strong, accent, success, warning, error; `single`.
- `Heading`: `size="title"` on h1, `leading="none"`, `step="compact"` (34px below 1024px). `Lede`: `step="compact"`.
- `Container`: `width="page"` (16px gutter, 40px from lg, 1120px content).
- `Tabs`: `panels`, `trailing`, `hairline`, `spacing="roomy"`, `size="panel"`.
- `Select`: `shape="pill"`, `fit="longest-option"`. `TextField`: `shape="pill"`.
- `Button`: `padding="compact"`, `iconSize`.
- `Icon`: `filled`. `Chip`: `variant="count"`, `onSelect`, `attention`.
- `Timeline` interactive: `badges`, `marker="waiting"`. `DefinitionList`: `valueWeight`. `ArticleFigure`: `aspect="square"`.
- `AvatarStack`: `initials`; `Avatar`: `text`.
- `Dialog`: `count`, `initialFocus="panel"`. `Drawer`: `size`, `count`. `BottomSheet`: `footerFill`, `count`.

Host scope values
- The scope root sets `font-variation-settings: "opsz" 32`, the optical size of the static Inter cuts the host prototypes load. Load Inter with the `opsz` axis for it to apply.
- Lede default measure is 52ch (the prototype lede) through the new `container-page-lede` token, 672px outside the scope.
- Select value navy; TextArea 12px padding, line height 1.6, rows honoured; FormField label navy.
- Link button square with 4px sides; primary button 1px azure-600 border.
- Proportional digits and count weight 600 on badges, chips and tabs; SideNav count and attention pills per the prototype shell.
- Panel title 19.52px/700 navy on Drawer and BottomSheet; Dialog 480px and 580px, close 12px from the edge, footer without a band; RadioGroup 20px outlined ring with a 10px dot.

Build
- `build-package` merges every `@theme` block.

## 1.6.0 (2026-10-06)

The host scope. Put `data-scope="host"` on the host layout root and every component under it takes the owner-approved host app scale (14.88px text, navy headings, weight 600 controls, 44px inputs). Nothing outside the attribute changes: each semantic token defaults to the value its component always used, and the scope overrides it in the base layer of `styles.css`. Owner ruling 2026-10-06: approved designs win on the host side only, the listing editor uses the same scale, the guest side is unchanged. New docs page: Host scope.

Colour tokens (new, read only through the scope)
- `host-success-100` #DBF5DF, `host-success-700` #026A2E, `host-warning-100` #FBEBCB, `host-warning-700` #584101, `host-error-100` #FEF4F3, `host-error-600` #C42D31, `host-error-700` #9F2024. Every other colour in the prototype is an existing step (navy, neutral-150 to 800, azure-100, 200, 250, 600, 800, warning-fill). The audit lists the error ground as #FCEAEA; the prototype CSS uses #FEF4F3 on every page, so that is what is added.

Type tokens (new)
- `text-host-body` 0.93rem (14.88px), `text-host-title` 1.22rem (19.52px, 700, -0.012em), `text-host-display` 2.7rem (43.2px, 800, 1.06, -0.028em), `text-host-caption` 0.75rem (12px). Used only by the scope.
- `text-wordmark` 1.375rem (22px, 800, -0.028em), for `Logo variant="wordmark"`.
- `text-chip` (13px, scope 12px), `text-dialog-title` (17px/500, scope 19.52px/700).
- `--text-title` and `--text-subtitle` now also carry `--letter-spacing: 0em` so the scope can set -0.012em. Rendered output is unchanged.
- Font weights: `font-heading` (600, scope 700), `font-avatar` (400, scope 600), `font-count` (400, scope 500), `font-chip` (500, scope 600), `font-menu` (500, both). The scope also sets `--font-weight-medium` to 600, so every `font-medium` control (links, tabs, buttons, badges, sidebar rows, row names) is 600 inside it.

Semantic tokens (new, default to today's value, set by the scope)
- Colour: `heading` (neutral-900, scope navy), `content` (neutral-900, scope neutral-800), `hint` (neutral-600, scope neutral-500, input hint text), `link-line` (currentColor, scope transparent: the link underline), `outline-line` (neutral-150, scope neutral-200), `tint-line` (transparent, scope azure-250), `avatar-ground` and `avatar-ink`, `badge-neutral-ground`, `-ink` and `-line`, `chip-ink`, `chip-on-line`, `chip-on-ink`, `bubble-mine` and `bubble-mine-ink`.
- The scope also remaps `success-100/700`, `warning-100/700` and `error-100/600/700` to the host colours above, so every status badge, alert and error text inside it matches the prototype.
- Radius: `radius-input` (14px, scope 9px), `radius-link` (9px, scope 0), `radius-tab` (9px, scope 0: the underline tab).
- Spacing: `input-h` (36px from md, scope 44px), `input-icon` and `input-icon-x`, `select-x`, `button-x`, `chip-x`, `badge-x`, `badge-y`, `badge-h`, `link-x`, `nav-x`, `count`, `count-x`, `count-attn-x`, `tab-gap`, `header-bar` (64px, scope 63px so the bar plus its hairline is 64px), `header-x`, `header-md-x`, `header-lg-x`, `bubble-x`, `bubble-y`, `composer-x`, `composer-y`, `composer-h`.
- `container-header-row` (the 1200px wrap, scope none), `leading-bubble` (1.65, scope 1.5).
- Line heights: `leading-ctrl` (1.65, scope normal: buttons, `DefinitionList` values and large side nav rows set in `text-body`), `leading-field` and `leading-field-md` (1.65 and 1.4286, scope normal: TextField and Select, below and from md). The scope also sets `text-control` to line height normal, so controls, rows, links, tabs and badges are normal and paragraphs stay 1.6.
- Others: `border-width-badge` (1px, scope 0: no badge border), `border-width-ghost` (1px, scope 0: the transparent border of a ghost icon button), `decoration-link` (underline, scope none, through `link-decoration`), `font-select` (400, scope 600: the select trigger), `spacing-input-y` (4px, scope 0), `spacing-select-chevron` and `spacing-trigger-chevron` (8px and 9px, scope 11px: the select chevron), `spacing-header-gap` (16px, scope 12px: logo to menu button).
- Scope overrides of existing text tokens: `text-body` and `text-control` to 14.88px (line heights 1.6 and normal), `text-title` and `text-subtitle` to 19.52px, `text-hero` to 43.2px/800 and `text-lede` to 19.52px, at every width: the page title and lede do not step down below 1024px.
- The scope root sets the base text itself: 14.88px, the `content` colour and line height `normal`, so text with no component around it matches the prototype body.
- `app/globals.css` base: `h1` to `h4` colour reads `heading`.

Component props (new, defaults unchanged)
- Tabs: `variant="segmented" | "underline"` (underline is the host tab row: weight 600, a 2px azure bar, count in neutral-500) and `size="md" | "sm" | "lg"` for underline (48, 44 and 64px).
- SiteHeader: `logo="lockup" | "wordmark"` and `mobileMenuPlacement="end" | "start"` (`start` puts the menu slot left of the logo and shows it only below 1024px). MobileMenu: `trigger="outline" | "ghost"` (ghost has no border and no ground; with a ghost IconButton the scope drops the transparent 1px border too). Logo: `variant="wordmark"` (ArcTrips as 22px navy type, no tagline).
- AccountMenu: `trigger="pill" | "avatar"` (avatar is a 44px navy round with white initials, no chevron, no border; the unread dot stays).
- Avatar: `tone="default" | "group" | "solid"` and `shape="round" | "square"`.
- TextLink: `tone="name"` (heading colour, never underlined, azure-800 on hover). In the scope a default text link has no underline, no radius and 4px sides when `standalone`.
- Chip and ChipGroup: `check={false}` drops the check on a selected chip (host filter pills).
- DefinitionList: `layout="inline"` (term and value on one row, value right aligned, 44px rows).
- Timeline: `variant="interactive"` (2px line, filled 24px markers, rows that open with the chevron at the right edge) with event fields `marker` (`sent`, `next`, `skipped`, `failed`), `meta`, `onSelect`, `selected` and `actions`. New type `TimelineMarker`.

Components that read the new tokens (output unchanged outside the scope)
- Button (outline and ghost text, outline and secondary border, md padding and line height), Text, Display and Blockquote (content and heading ink), TextLink (underline, through `link-decoration`), TextField and Select (radius, height, icon padding, text and hint colour, line height, the trigger weight, padding and chevron), TextArea (through the shared input recipe), Heading (ink colour, title and subtitle weight), Badge (height, padding, neutral tone), Avatar and AvatarStack, Chip and ChipGroup, Tabs, SideNav (row padding, count pill), SiteHeader (bar height and padding), AccountMenu rows, DefinitionList value colour, Dialog title, MessageThread (bubble padding, line height, host bubble colour, composer padding), the calendar bar text (`calendarTones`).

Breaking
- `formatTime` writes a space before the suffix everywhere: "8:05 am", not "8:05am" (owner ruling 2026-10-06). It is a function, so this is not scoped: the guest side changes too. Strings typed by hand in copy are not touched.

Portals
- RailTooltip and NightPricePopover now render into the nearest `[data-scope]` element instead of `document.body`, so a tooltip or popover opened inside the host scope keeps the scope. With no scope they still render in `document.body`.

Docs and tooling
- New page Host scope: the main components drawn outside and inside the scope, every token with its default and scope value, and the new colours.
- `scripts/build-package.mjs` groups `leading-*` tokens in `tokens.json`.

Not covered by the scope (see the Host scope page and the Stays integration note): the message sender line above a bubble, the FormField label colour, the dialog photo grid, and the calendar chip tone colours.

## 1.5.0 (2026-10-06)

The host sidebar and the account menu, from the Stays host app and guest header. Owner approved 2026-10-06. No new category; `ModeSwitchScreen` ships with AccountMenu.

SideNav `frame="rail"`
- `tone="paper" | "subtle"`: the rail ground. Default is now `paper` (white); `subtle` is the 1.4.0 neutral-50.
- `inset="none" | "header"`: `header` puts the rail under a 64px header. It sticks at `top-16`, fills the screen below it and keeps its own right hairline. Sticky is on by default with it.
- `togglePlacement="edge" | "footer"`: `footer` is a 64px "Collapse sidebar" or "Expand sidebar" row at the bottom of the rail with a hairline above, a panel left icon and a swapping `aria-label`. `edge` (default) is the 1.4.0 round button.
- `NavGroup.hideLabel`: keeps a group's name for screen readers and drops the visible heading, for a rail of one flat list.
- Width is 248px (`w-sidebar`), was 288px. Collapsed is 80px. Rows use the same side padding in both widths, so icons never move. The width change is 220ms `ease-arc` and stops with reduced motion.
- Rows: hover is `neutral-50` with navy text (was azure-100), weight 600, text `neutral-700`. The current row is unchanged.
- Collapsed tooltips render in a portal with fixed placement, so the scrolling rail cannot clip them. They show on hover and keyboard focus and name the row and its count.
- Collapsed badges: every count is a 10px dot with a 2px ring (amber for attention, `neutral-600` otherwise). Expanded: an amber pill for attention, a plain `neutral-600` count otherwise.
- Breaking for rail consumers: the default width (288 to 248), the default ground (neutral-50 to paper) and the row hover change. Pass `tone="subtle"` to keep the ground. `plain` is unchanged.

AccountMenu (redesigned, breaking)
- The pill is a menu icon and an avatar (a generic avatar when signed out) with a 12px azure dot when there are unread items. Its name carries the count.
- Signed in: a profile card (avatar or initials, name truncated with a title, "View profile"), groups of rows with an icon, a label and an optional count, a hairline between groups, `modeSwitch` and Sign out. Signed out: Sign in, Create account, a hairline, Help centre.
- New props: `profileHref`, `groups: AccountMenuItem[][]` (each row `label`, `icon`, `href` or `onSelect`, `count?: number | "loading"`, `countLabel?`), `modeSwitch?: { to: "hosting" | "travelling"; onSwitch }`, `sheetBelow?: "md" | "lg" | "always" | "never"` (default `md`), `open`, `onOpenChange`, and for signed out `createAccountHref` and `helpHref`. New type `AccountMenuItem`.
- Removed: `role`, `items` (a `DropdownItem[]`), `roleSwitch` (the Viewing as radios; nothing in this repo used them outside the docs) and `signInLabel`. The menu is its own panel with the APG menu keyboard model (arrows, Home, End, typeahead, Escape returns focus, Tab leaves), not DropdownMenu, because rows carry counts and a profile card.
- Below `md` the same rows open in a `BottomSheet` titled "Menu" with a close button and 48px rows.
- New `ModeSwitchScreen` (`to`, `onDone`, `hold`, `contained`): the full screen "Switching to hosting" moment with a thin progress bar, 1 second (0.5 seconds with reduced motion), a polite status message.

Tokens
- `--spacing-below-header` (`h-below-header`): `calc(100dvh - 4rem)`, the height left under a 64px header.

## Unreleased

Breaking (major): the design system now follows Whale Watching, owner ruling 2026-10-01. Stays and every consumer must re-check their screens after `ds:sync`.

Tokens
- Font: Inter replaces Geist. Load it with `next/font` as `--font-inter` (see `docs/install.md`). Geist Mono stays for data and code.
- Colour: `ocean-100` to `ocean-800` (the ArcTrips emerald) replace `spruce-*` and `seaglass-*`, which are removed. New `azure-500` and `azure-deep`.
- Status colours are Whale's three values each: `success-100/600/700`, `warning-100/fill/700`, `error-100/600/700`. Steps 50, 200, 500 and 900 are removed.
- Headings are `neutral-900` ink, not navy. Navy is the footer, deep bands, the toast and the Instant Book badge.
- Type: new product tiers `text-hero` (30px), `text-title-lg` (24px), `text-title` (20px), `text-subtitle` (18px). `text-control` is 14px, `text-control-sm` 13px.
- Shadows: `shadow-lift`, `shadow-raise` and `shadow-media` replace `shadow-card` and `shadow-plate`. Cards rest on a hairline ring and lift on hover.
- Inputs, selects, textareas, alerts and toasts use `rounded-card` (14px). Focus is a 3px azure ring at half strength.

Props renamed or changed
- `tone="spruce"` is now `tone="ocean"`, `tone="seaglass"` is now `tone="brand"` (Badge, Card, ArticleBody callouts, availability meta).
- Button `secondary` is Whale's azure tint; the old white bordered look is `outline`. New variants `commit` (money actions, ocean), `browse`, `search`, `destructiveSolid`, `onMedia`, `link`. Sizes are xs 24, sm 32, md 44 (default), lg 56px.
- TripCard defaults to `layout="row"`; pass `layout="card"` for the photo card.
- Avatar sizes are 24, 32, 40, 44 and 96px (md is now 32, lg 40).
- PriceBreakdown shows cents by default (`cents={false}` to drop them).
- `toastDurationMs` is an object `{ short, long, action }`.
- BookingStatus keys: 14 statuses including expired, declined, staying, failed, noshow and verification.
- ArticleHeader drops `topicHref`. PricingEditor `initial` is a record of field values. Every marketing `eyebrow` prop is gone.

New components (15, total 152)
- PageShell, PasswordField, CodeInput, RatingInput, ChipGroup, NotificationBell, NotificationPanel, NotificationRow, BottomNav, ActionBar, ViewToggle, ActiveFilters, ReviewsBand, ScrollRow, and PhotoFrame now exported from brand. AvatarStack is exported from data-display.

Components rebuilt to Whale's anatomy
- ListingCard (rating line, pin line, icon facts, host block, footer price band, `footer`, `showAvailability`), SearchBar (lg pill with azure-deep submit; phone rows each open a sheet), FilterBar (data-driven groups, filters rail, view toggle, active chips), MapPanel (pins from lat and lng), ListingGallery, SortMenu (custom keys, no double colon), SiteHeader, SiteFooter (navy), SideNav (rail and collapsed icon rail), Tabs, every overlay, every form control, Card, DataTable, BookingSummary (`totalLabel`, `showPrice`, flat, MobileBar), TimeSlotPicker rows, MessageThread (grouped runs, Enter sends, fill mode), Toast (bottom centre navy plate), EmptyState, HeroBlock (overlay with navy scrim), host tools densities and layouts, EmailTemplate slots.

- SiteHeader: primary navigation links are azure-600 (hover azure-700 on an azure-100 ground), matching every other link. Owner ruling, 2026-10-01.

## 1.4.0 (2026-10-06)

Four pieces for the Stays listing wizard and listing editor. No new components: each extends one that already did the job.

New props
- StepIndicator `variant="stages"`: stage pills for a long flow. The active pill shows its name and "k of n" and fills as the reader moves, done stages collapse to an ocean check, upcoming stages are numbered. A plain list, never links. `current` equal to `steps.length` is the all done state. `Step` gains `progress?: { current, total }`.
- ChoiceCardGroup `variant="tile"`: a tall tile with the icon in a tinted circle and a check badge. `variant="row"`: the compact row for long multi select lists such as amenities. Single select keeps native radio arrow keys, multi select keeps checkbox behaviour. `variant="card"` is the default and unchanged.
- Switch `variant="row"` with `icon`: a bordered 72px row with a tinted icon circle, title, one-line description and a 48 by 28px switch. The whole row is the button.
- SetupChecklist `variant="sections"`: the grouped section rail of a long editor. Steps gain `group`, `summary` (one line under the label) and `attention` (a warning mark that wins over done). Rows are borderless, 56px, the selected row in azure; the bar is ocean.

## 1.3.0 (2026-10-06)

Overlay fixes and a toolbar button size, from the Stays host calendar.

New props
- Button `size="control"`: 44px tall, 14px text, 16px padding, 16px icons. For toolbars of outline buttons, where `md` (17px text) is too loud.

Fixes
- Popover `width="sm"` is 288px again. It was capped at the trigger's width (`max-w-full` of an inline wrapper), so a popover under a short button came out narrow.
- NightPricePopover renders in a portal with fixed placement and stays inside the viewport. It was placed inside the nearest scroll container, which cropped it in a short calendar grid.

## 1.2.0 (2026-10-05)

Night price explanation for the host calendar, in `host-tools`.

New components (2, total 159)
- NightPriceStack: the explanation of one night's price: the default price, each rule set that touches the night with its effect (fixed, percent, override or no change, with replaced layers struck through) and the price tonight. A description list. `flat` drops the surface for a section of a sheet on a phone.
- NightPricePopover: shows a NightPriceStack from a calendar cell or any trigger on hover and keyboard focus, closes on Escape, toggles on touch tap, and places itself inside the nearest scroll container.

New props, types and constants
- `ResourceTimeline` and `MonthGrid` take `renderNightPrice(night)`, which shows the popover from each cell. Without it nothing changes.
- `CalendarRuleTone` and `CALENDAR_RULE_TONES` (azure-100, azure-250, azure-300, ocean-100, ocean-300, warning-100), `NightPriceLayer` and `NightPriceEffect`.

No existing prop, component or token changed.

## 1.1.0 (2026-10-02)

Host calendar components, in `host-tools`. Whale Watching has a calendar of its own that was never shared; this is the shared version.

New components (5, total 157)
- ResourceTimeline: rows of listings by columns of nights with a price in every cell, bars for stays, requests, bookings synced from other sites and blocks, conflict markers, a "+N more" chip, and range selection by drag, Shift click and keyboard.
- MonthGrid: one listing and one month with bars that wrap across week rows, same selection and markers.
- YearOverview: twelve compact months shaded by what fills each night, each tile with its occupancy in words.
- CalendarAgenda: the phone pattern, a week strip and a list of days.
- CalendarLegend: the swatch and word key for the calendar colours.

New hook and constants
- `useNightSelection` (drag, click, Shift and keyboard selection of contiguous open nights), `CALENDAR_MAX_LANES`, and the calendar types (`CalendarBar`, `CalendarMarker`, `CalendarNight`, `CalendarResource`, `NightRange` and the rest).

No existing component or token changed.

## 1.0.0 (2026-09-30)

First release, matching design system v1.0.0.

- 137 components in 15 categories: booking and checkout, brand, buttons and links, data display, editorial, feedback and status, forms, foundations, host tools, layout and surfaces, listings and search, marketing sections, navigation, overlays, typography.
- `styles.css`: the ArcTrips tokens (azure, navy, spruce, sea glass, neutrals, status colours, type scale, three radii, two shadows, layout and motion) and the base layer. Tailwind's default colours, font sizes, radii and shadows are switched off.
- `tokens.json`: every token as JSON.
- Shared `lib` entry points: types, formatters, category meta, icon registry, editorial types and demo fixtures.
- Logo SVGs under `assets/logo`.
