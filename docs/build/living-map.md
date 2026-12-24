# Living map build: plan and tickets

Working list for moving the whole site to the living map design (D-50). One ticket at a time. A ticket closes only when its checks pass and Gemini has reviewed it. Status lives in the table; delete this file once everything is live and D-50 records the result.

## Sources, in order of authority

1. Owner rulings: `docs/decisions.md` and the three answers of 2026-12-24 below.
2. The approved design: artifact "Tofino, with a living map" (https://claude.ai/artifact/R4rW6Lkfk1HEdQ7wpZiAqx).
3. Sam's video of 2026-12-23 (S1 to S6), tickets at https://claude.ai/artifact/WctS2AoNs8zRqTYkbTE5yK, and Sam's email the same day.
4. Herm's notes of 2026-12-16 to 12-23 (H1 to H44): Drive document "ArcTrips Destinations _ContentGuide/Comments/Notes", with "Suggested Town/City Page" and "Suggested Itineraries Page".

Owner, 2026-12-24: Tofino uses Sam's activity order. Restaurants stay on the map as "Where to eat", are not an activity, and link to a Best Restaurants guide. Stay buttons open ArcTrips Stays.

## Design contract

Anything not listed here is not added.

- Look: the artifact's CSS on the `ds/styles.css` tokens. Inter, five sizes, azure and navy. 6px controls, 12px cards, 1200px wrap.
- No green, italics, em dashes, emoji, uppercase labels, eyebrows, counts as decoration, search, full-width photos, custom guide.
- Text and links run in one column. Only photos sit side by side. No large empty areas.
- One primary button a screen. Any page within two clicks.
- Map: real web map beside the list, follows the reader, regions are clickable, a pin opens a photo card, "Follow the page" gives control back. No number bubbles.
- Existing copy is kept unless Herm's articles replace it. Facts come from Herm's articles or the source in the record.
- Every URL that works today still works. No new URL patterns outside `route.*`.
- Herm's mock-ups give sections, order and copy. The living map gives the look.

## Page anatomy

| Page | Sections, top to bottom |
|---|---|
| Town | Crumbs; h1, line, busy-months curve; activity photo tiles; Find your way around (tabs, list, map, stay strip midway, Where to eat last); Discover (longer intro, at a glance, photos); When to go (four seasons); Getting there; Itineraries; Travel guides; Questions; Nearby; Stay band |
| Activity | Crumbs; h1, line, booking buttons, two photos; list with map, grouped by subheading, facts on their own lines; Tips; Related guides; Questions; Stay band |
| Vancouver Island | h1, line; framed map with towns on the right; Discover and at a glance; What to do cards (the magazine's tall cards); Itineraries; Seasons; Getting there; Travel guides; Questions; Stay band |
| British Columbia | As today, restyled: regions, experiences, seasons, itineraries, guides, questions, stays |
| Experience | Title, line, photo, buttons; article with its own photos; species as photo cards; related places as links at the end; Questions; Stay band |
| Guide | Title, line, photo, stay button; article with its own photos, contents list; stay button midway and at the end; related guides |
| Itineraries | Title, line, photo; four filters (Destination, Interest, Duration, Pace); cards with place, days, name |
| Itinerary | As today, restyled, with one to five booking buttons |

## Tickets

| # | Ticket | Covers | Status |
|---|---|---|---|
| 1 | Import Herm's articles with their photos as records | H3, H12 to H41 content | open |
| 2 | Shared shell: header with Find a stay, no search, footer, booking buttons, tokens without green | H1, H7, S0 | open |
| 3 | The map component on live tiles, for all of BC | S1, H26 | open |
| 4 | Coordinates for every place we list | S1, S3 | open |
| 5 | Town page | S1, S2, H5, H34, H36 | open |
| 6 | Activity page, readable content | H31 to H33, H37, H38 | open |
| 7 | Tofino content | H30 to H35 | open |
| 8 | Ucluelet content, with bear watching | S5, S6, H37 to H41 | open |
| 9 | Victoria content | H42 to H44 | open |
| 10 | The other towns, and Port Hardy, Port McNeill, Telegraph Cove | H5, H27 | open |
| 11 | Vancouver Island page | S3, S4, H25 to H29 | open |
| 12 | British Columbia, region, area and destinations pages | H6, H10 | open |
| 13 | Experience pages and index | H4, H8 to H20, H28 | open |
| 14 | Guides index and guide pages | H2 to H4, H21 to H24, H35, H41, H44 | open |
| 15 | Itineraries index and pages | H7, H11, H29 | open |
| 16 | Things to do, plan and best time pages | H32, H39 | open |
| 17 | Remove what the new site no longer uses; rewrite `DESIGN.md` | D-41 | open |
| 18 | Whole-site check: links, widths, accessibility, speed, metadata | all | open |
| 19 | Go live and check the live URL | all | open |

## Sam (S) and Herm (H) requests

| Id | Request |
|---|---|
| S1 | Tofino: Whale watching and Fishing show the whole island; the map zooms in at Surfing |
| S2 | Birding goes after Restaurants |
| S3 | Vancouver Island: the new map in a frame with the towns on the right; region links under it go |
| S4 | Vancouver Island: the same cards as the travel magazine, and activities on the page |
| S5 | Ucluelet like Tofino: Fishing first, Whale watching second |
| S6 | Nature tours in Ucluelet (Herm names it: Bear Watching) |
| H1 | Remove the search button |
| H2 | Photos missing across pages; more photos in Travel Guides |
| H3 | Use the photos in each article |
| H4 | Better designed guide and experience articles |
| H5 | Longer introductions on town pages |
| H6 | Organize itineraries, guides and other content by region |
| H7 | Booking buttons: stays top, middle and bottom of destination pages; Find a Fishing Charter on fishing pages; Ucluelet's four; one to five on itineraries; stays on guides |
| H8 | BC wine tasting uses its own article |
| H9 | BC experiences: three columns; Whale Watching, Fishing, Wildlife, then Hiking, Surfing, Kayaking |
| H10 | BC page: Wildlife beside Fishing |
| H11 | Itineraries index: Destination, Interest, Duration, Pace; cards with place, days, name |
| H12 to H20 | BC whale watching, fishing, wildlife (species as photo cards), mountain biking (own article), hiking, kayaking, surfing, wine tasting, skiing: article photos in place, place links at the end |
| H21 | BC in spring, summer, fall, winter: same, and no meta description in the text |
| H22 | BC guides: best places, best time, where to stay, whale watching, top 20 ski, without a car |
| H23 | New BC guides: renting a car, what to pack, planning from the US |
| H24 | New island guides: stops between Victoria and Tofino, trip cost, choosing a rental, slow food, top 10 slow food, first-time tips, where to eat in Tofino and Ucluelet |
| H25 | Remove the region sections; no page for each region |
| H26 | Remove the numbers on the island map |
| H27 | Add Port Hardy, Port McNeill and Telegraph Cove |
| H28 | Island experiences: all twelve from their articles, hiking restored, Winter Harbour and Nootka Sound under fishing, no Explore All link |
| H29 | Island itineraries to feature (five named); getting there is one guide with ferry and getting around below; guide list replaced as named |
| H30 | Tofino order: superseded by the owner's answer |
| H31 | Tofino things to do: short sections, facts on their own lines, tips |
| H32 | Restaurants out of activities, into a guide |
| H33 | Tofino surfing schools apart from spots; storm safety; wildlife in three parts; birds apart from places |
| H34 | Tofino best time: visitors and activities separated |
| H35 | Tofino guides: nine named |
| H36 | Town page top, at a glance, when to go, getting there, itineraries, questions |
| H37 | Ucluelet order: Salmon and Halibut Fishing, Wildlife and Whale Watching, Bear Watching, Hiking, Kayaking, Storm watching, Birdwatching |
| H38 | Ucluelet hiking split short and multi-day; kayaking by difficulty; storm comparison, safety and clothing |
| H39 | Ucluelet restaurants into a guide |
| H40 | Ucluelet questions |
| H41 | Ucluelet guides: nine named; the whale migration page redone with its own photos |
| H42 | Victoria like Tofino and Ucluelet |
| H43 | Victoria order: Landmarks, Whale Watching, Kayaking, Arts and History, Hiking, Birdwatching |
| H44 | Victoria guides: ten named |

## Closing a ticket

1. `npx tsc --noEmit -p . && npm run lint && npm test`
2. Look at it at 375, 768 and 1440 beside the artifact.
3. Gemini reviews screenshots and the diff against the design contract. Findings are checked, fixed or rejected with a reason.
4. Commit, and mark the ticket here with the review result.
