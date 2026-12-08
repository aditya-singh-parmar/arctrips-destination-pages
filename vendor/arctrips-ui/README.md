# @arctrips/ui

The ArcTrips design system as a private npm package: the React components, the tokens and the base styles every ArcTrips surface is built from. It ships TypeScript source for Next.js 16 and Tailwind v4 apps, so `"use client"` boundaries stay intact.

- Docs, with every component and its props: https://arctrips-brand.vercel.app
- Setup, updating and releasing: [docs/install.md](https://github.com/ArcTrips/arctrips-brand/blob/main/docs/install.md)
- Changes per version: [CHANGELOG.md](./CHANGELOG.md)

## Install

```bash
npm install @arctrips/ui lucide-react
```

It needs a `.npmrc` pointing `@arctrips` at GitHub Packages and a token with `read:packages`, plus `transpilePackages: ["@arctrips/ui"]` in `next.config` and the styles in your global stylesheet. See docs/install.md.

```tsx
import { Button } from "@arctrips/ui/buttons-and-links";
import { ListingCard } from "@arctrips/ui/listings-and-search";
```

## Entry points

| Import | Holds |
|---|---|
| `@arctrips/ui/booking-and-checkout` | Availability, time slots, price tag and breakdown, booking summary and status, trips, payment, messages |
| `@arctrips/ui/brand` | Brand essence, logo construction, colour story, image direction, app icon, email, social card, welcome card, dock sign |
| `@arctrips/ui/buttons-and-links` | Button, IconButton, ButtonGroup, TextLink, ArrowLink, BackLink, CopyButton, SegmentedControl, SkipLink |
| `@arctrips/ui/data-display` | Accordion, Avatar, Card, DataTable, DefinitionList, RatingStars, ReviewCard, StatCard, Timeline |
| `@arctrips/ui/editorial` | Article header, body and figure, byline, blog index and cards, related posts, share bar, table of contents, topic tags |
| `@arctrips/ui/feedback-and-status` | Alert, Badge, Chip, EmptyState, ProgressBar, Skeleton, Spinner, StatusDot, Toast |
| `@arctrips/ui/forms` | FormField, TextField, TextArea, Select, Checkbox, RadioGroup, Switch, ChoiceCardGroup, FileUpload, ErrorSummary |
| `@arctrips/ui/foundations` | Logo, Icon, ArcTripsIcon, colour, type, spacing, radius and elevation specimens |
| `@arctrips/ui/host-tools` | Booking requests, co-hosts, earnings, listing rows, payouts, photo uploader, pricing editor, setup checklist |
| `@arctrips/ui/layout-and-surfaces` | Container, Section, Stack, Cluster, Grid, Split, Surface, Divider |
| `@arctrips/ui/listings-and-search` | ListingCard, SearchBar, FilterBar, SortMenu, DateRangePicker, GuestCounter, PlaceCombobox, gallery, map, amenities, host card |
| `@arctrips/ui/marketing-sections` | HeroBlock, FeatureGrid, HowItWorks, Testimonial, DestinationCard, FaqSection, CtaBand, NewsletterSignup |
| `@arctrips/ui/navigation` | SiteHeader, SiteFooter, SideNav, MobileMenu, AccountMenu, Breadcrumbs, Tabs, Pagination, StepIndicator, CommandSearch, anchors |
| `@arctrips/ui/overlays` | Dialog, ConfirmDialog, Drawer, BottomSheet, Popover, DropdownMenu, Tooltip |
| `@arctrips/ui/typography` | Display, Heading, Lede, Text, Caption, Blockquote, SectionIntro |
| `@arctrips/ui/lib/*` | Shared types, formatters (`format`), category meta, the icon registry, editorial types and demo fixtures |
| `@arctrips/ui/styles.css` | The `@theme` tokens and base layer, for your global stylesheet |
| `@arctrips/ui/tokens.json` | Every token as JSON, for design tooling |
| `@arctrips/ui/assets/*` | The logo SVGs (`assets/logo/*.svg`); copy them to `public/logo/` |

This folder's `src/` is generated from `components/ds` and `lib` by `scripts/build-package.mjs`. Edit the source there, never here.
