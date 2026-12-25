# Visit Cambodia UX/UI audit

21 December 2026 · English and Khmer · Desktop, tablet and mobile · Local preview

**Keep the current visual direction.** The single white header, restrained red accents, photography and section spacing give visitors a clear hierarchy. The biggest problems happen when visitors look for a province, try to select a place on the map or decide what they can realistically visit next. These can be fixed within the current layouts.

| Order | Visitor problem | Evidence from this preview | First change |
| --- | --- | --- | --- |
| 1 | A known destination appears empty | 17 of 25 English province searches and 11 of 25 Khmer searches returned zero results | Recognize province names in search |
| 2 | The map hides choices | 29 of 42 markers overlapped another marker at phone width. Keyboard users could reach zero individual markers | Put a filtered list and count before the map |
| 3 | Nearby suggestions can mislead | 65 of 252 cards point over 100 km away. Three cards lead to pages carrying the site's access warning | Apply access rules and distance limits before rendering |
| 4 | Visitors have little way to check practical information | 29 places show hours. None of those pages expose the place sources section | Show a relevant verification link and review date next to the fact |

The first four findings are high priority because they affect finding places and making travel decisions. The next group covers recovery, accessibility and clarity. The final group covers visual refinement and content improvements. Links to the site below use the local server on port 4321.

## High priority

### 1. Province searches miss available places

On [Explore](http://127.0.0.1:4321/en/explore), type [Siem Reap](http://127.0.0.1:4321/en/explore?q=Siem+Reap). The empty state appears. Choose Siem Reap under Filters and apply. The search still excludes all five places. Clear the text and [use only the province filter](http://127.0.0.1:4321/en/explore?province=siem-reap) to see all five. The Khmer query [សៀមរាប](http://127.0.0.1:4321/km/explore?q=សៀមរាប) finds one.

| Exact province name in the local language | English | Khmer |
| --- | ---: | ---: |
| Queries tested | 25 | 25 |
| Queries returning zero cards | 17 | 11 |
| Queries returning zero places in that province | 17 | 12 |
| Queries missing at least one place in that province | 21 | 17 |
| In-province listings found across all queries | 11 of 42 | 20 of 42 |

A nonempty result can still be misleading. The Khmer name for Kandal returned two places outside Kandal. The English query for Phnom Penh found two of four listings.

[The catalog query](../src/lib/catalog.ts#L111) searches both languages' place names and summaries. [Explore](../src/pages/%5Blang%5D/explore.astro#L15) passes the province as an additional constraint. Recognize an exact province name in either script, normalize it to one province filter and offer the province guide alongside the results. Preserve type and category. If the visitor already chose a different province, surface the conflict with a way to switch.

**Retest** all rows in the [province search evidence](ux-ui-province-search-2026-12-21.csv). In each language the exact name should surface every listing returned by the corresponding filter. Retest with Dining selected, with an ordinary place name and with an unknown term.

### 2. Map locations are difficult to select and inaccessible by keyboard

On [the map](http://127.0.0.1:4321/en/map) at 390 × 844, 29 of 42 circles overlapped at least one other circle in the initial national view. This counts distinct markers whose centers were less than 16 CSS pixels apart. All 42 were 16 px across. None had an accessible name or keyboard focus. Tabbing reached the map, zoom controls and attribution, then skipped the places.

Choose **Stays** and **Kandal**. The empty map recenters on Cambodia. The count begins below the viewport at y = 852 in English and y = 867 in Khmer. There is no clear reset action beside it. Stays in Siem Reap shows “1 places displayed”. Switching language drops the filters and restores all 42 places.

**Change** [the map](../src/pages/%5Blang%5D/map.astro#L51) to show the count, clear filters and an expandable list of linked place names above the canvas. Derive the list and pins from the same filtered records. Group dense markers until zoomed in, enlarge touch areas and store the current filters in the URL so reload and language switching preserve them.

**Retest** by reaching a place detail with Tab and Enter alone. Clear the empty result in one action, switch languages with one match and verify singular wording. At phone width, choose two previously overlapping places independently. Use [W3C keyboard guidance](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) and [target size guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) for evaluation, including spacing and equivalent-control exceptions.

### 3. “Nearby places” can mean a journey of hundreds of kilometers

[Yeak Laom Lake](http://127.0.0.1:4321/en/destinations/yeak-laom-lake) suggests Wat Nokor Bachey about 257 km away and Sambor Prei Kuk about 234 km away. [Angkor Wat](http://127.0.0.1:4321/en/destinations/angkor-wat) suggests Koh Ker Pyramid about 83 km away. Across 42 English pages, 166 of 252 cards exceeded 50 km and 65 exceeded 100 km, affecting 16 pages at the latter threshold.

Three links also omit the [site's access warning](../src/data/travel-essentials.ts#L24) until the visitor opens the detail page.

| Source page | Suggested place | Straight-line distance |
| --- | --- | ---: |
| [Banteay Chhmar](http://127.0.0.1:4321/en/destinations/banteay-chhmar) | Prasat Ta Moan Thom, first card | 36 km |
| [Koh Ker Pyramid](http://127.0.0.1:4321/en/destinations/koh-ker-pyramid) | Prasat Preah Vihear | 69 km |
| [Stung Treng Ramsar Site](http://127.0.0.1:4321/en/destinations/stung-treng-ramsar-site) | Prasat Preah Vihear | 160 km |

[The catalog](../src/lib/catalog.ts#L204) fills six slots without a distance limit. [The grid](../src/components/DestinationGrid.astro#L15) then groups by photo availability, which can change distance order. Apply the access rule first. Show fewer nearby results when necessary, keep distance order and label straight-line distances. Put distant options under “Elsewhere in Cambodia” only if they add value. Exclude missing coordinates from distance-based suggestions.

**Retest** all [252 recommendation pairs](ux-ui-nearby-places-2026-12-21.csv). Verify that no unmarked restricted suggestion appears, no result exceeds the chosen local radius and pages with no qualifying result omit the section. These measurements use the preview's coordinates and a spherical distance calculation. The 50 and 100 km cutoffs describe the sample. Neither is a proposed travel-time rule. Access labels reflect the website's own data.

### 4. Practical details lack a direct way to check them

[Angkor Wat](http://127.0.0.1:4321/en/destinations/angkor-wat) shows hours and an admission amount with a reminder to confirm before visiting. The only attribution visible here concerns the photograph. The [trip planner](http://127.0.0.1:4321/en/plan) already has an official pass link a visitor could use here.

Of 42 English place pages, 29 display hours and 27 have an admission row, including free or unconfirmed entries. All 29 with hours and 16 of the 27 with admission lack the place sources disclosure. None of the 27 rendered a ticket purchase link. A general history source alone would also be insufficient to establish current hours.

**Change** [the facts block](../src/pages/%5Blang%5D/destinations/%5Bslug%5D.astro#L85) to pair time-sensitive information with a relevant operator or authority link and a last-checked date. Reuse [existing verified destinations for links](../src/data/travel-essentials.ts#L69) where applicable. Keep free, paid and unknown states distinct. Provide a way to confirm uncertain information, even when online sales are unavailable.

**Retest** a paid attraction, a free attraction, a venue with unknown terms and a flagged place in both languages. Check that each source actually supports the claim, and that missing information never implies free entry or open access. Recount after loading the complete deployment data.

## Improve recovery and accessibility

### 5. Khmer numerals clear the currency result

In [Khmer Tools](http://127.0.0.1:4321/km/tools) and [English Tools](http://127.0.0.1:4321/en/tools), enter `៤១០០` in the KHR field. The USD field silently empties. A pasted `4 100` also fails. The same value as `4,100` works using the displayed example rate.

[Normalize Khmer digits](../src/pages/%5Blang%5D/tools.astro#L124) and validate common grouping separators before calculating. Reject ambiguous formats visibly. Retest all three equivalent inputs along with an empty value, letters and incorrectly grouped digits. Each valid form should yield the same result. Invalid input needs a localized message beside the field.

### 6. Old page links produce contradictory results

[Page 5](http://127.0.0.1:4321/en/explore?page=5) displays a count of 42, “No places found” and “Page 5 / 4” together. [Siem Reap on page 2](http://127.0.0.1:4321/en/explore?province=siem-reap&page=2) gives a count of five with no cards. [Explore](../src/pages/%5Blang%5D/explore.astro#L34) handles the lower page bound only. Redirect out-of-range requests to a valid page, retaining language and all filters. Retest the two links, browser Back and a genuine zero-match query.

### 7. Keyboard focus can jump or disappear

| Reproduce | Observed result | Acceptance test |
| --- | --- | --- |
| Open Things to Do on desktop and Tab from Culture to Food & Drink | The old panel stays open. Escape sends focus backward | [Close that dropdown](../src/layouts/SiteLayout.astro#L215) on leaving its subtree. Tab advances naturally. Escape inside the panel returns to the trigger. Preserve the current transition |
| Save Angkor Wat and Bayon, then use Space to remove each from [Saved](http://127.0.0.1:4321/en/saved) | The count changes correctly but focus falls to the document body after each removal | [Move focus](../src/pages/%5Blang%5D/saved.astro#L41) to the next or previous item, then the Explore action when empty. Announce removal and offer Undo |
| Inspect an Angkor Wat card in the accessibility tree on Explore or Saved | The link name begins with the photographer and license before the place name | [Label the link from its title and location](../src/components/DestinationGrid.astro#L26). Retain accessible credit and license information separately. Verify with speech output |

### 8. Several useful pages leave visitors to start another search

- **Trip planning** — The [home shortcuts](../src/components/TravelShortcuts.astro#L8) offer six options, including a second Saved Places link. Travel Essentials is missing from this group. Consider using that slot for [Travel Essentials](http://127.0.0.1:4321/en/plan) while keeping Saved in the header and the six-item layout unchanged.
- **Itineraries** — [Four plans](http://127.0.0.1:4321/en/itineraries) provide daily descriptions and budgets. The two general links appear after the entire series. Link named stops within [each day's content](../src/pages/%5Blang%5D/itineraries.astro) to their place pages. A visitor should be able to open a stop, save it and return to that day.
- **Events and guidance** — The [five seasonal event entries](http://127.0.0.1:4321/en/events) and [law summaries](http://127.0.0.1:4321/en/laws/ministry-instruments) ask visitors to confirm details without a direct reference for each item. Add the organizer or issuing authority and review date. Distinguish a typical season from a confirmed year-specific date. Check that a visitor can verify an item from the expanded section in either language.

## Refine the presentation

### 9. Mixed photo coverage breaks the visual rhythm

At 1366 px [Dining](http://127.0.0.1:4321/en/explore?type=restaurant) starts with two photo cards in a three-column row, then switches to three text entries in a two-column grid. A visitor can mistake the text entries for secondary links. [Cuisine Wat Damnak](http://127.0.0.1:4321/en/destinations/cuisine-wat-damnak) moves quickly from a short introduction and facts to other places.

32 of 42 listings have a lead photo. Seven of the ten without a photo also lack an About section. Sixteen of the 25 province filters return only one place. Design the sparse case deliberately.

**Recommendation** — Keep the current photo cards for full grids. For mixed coverage, try a single ordered list with consistent titles, location labels and save controls. Give entries without a photo more useful confirmed information such as an address, contact or directions. Reserve photo slots for verified images of the actual place. Test one, two and five results in both languages, including long Khmer titles.

### 10. Small visual and loading refinements

- **Controls** — Against white, the [base colors](../src/styles/site.css#L27) measure 12.63∶1 for body text, 6.29∶1 for secondary text and 6.12∶1 for red. The default `#aaa` field outline measures 2.32∶1. Where the border is the only cue for the field, try a darker outline and check at high zoom. These are color-pair calculations only.
- **Mobile imagery** — [Plan](../src/pages/%5Blang%5D/plan.astro#L39) and [Laws](../src/pages/%5Blang%5D/laws.astro#L24) request a 909,898-byte riverside image. A 227,828-byte smaller file exists. Supply responsive candidates and accurate sizes. Inspect the selected asset and image sharpness on a phone before and after. No load-time gain was measured.
- **Motion** — Keep the existing reveal and header timings. [Motion styles](../src/styles/motion.css) already gate animation on motion preference and include focus handling. Retest rapid open, close, reopen, keyboard traversal, reduced motion and resizing across the 1024 px breakpoint after changing menu logic.

## Admin

All 23 workflow groups in `npm run test:admin:e2e` pass against an isolated in-memory backend. They cover login and logout, navigation, content search and editing, publish requirements, province creation and filters, access changes, campaigns, media, banners, activity and mobile overflow.

Place and province forms now return submitted values after server-side validation or save failures, including bilingual guide text. New-place validation also reopens optional details so the admin can correct the field without losing other work. The browser suite verifies place create/edit recovery, province create/edit recovery, and a complete retry through publication.

## What passed and how to repeat the audit

The [October audit](ux-ui-audit.md) predates the current layout. Its roughly 4,800-line shared stylesheet has since been separated. The current [base stylesheet](../src/styles/site.css) has 223 lines with home, destination, planning, general page and motion styles in separate files. Preserve the single white navbar, visible focus outline, skip link, photo-led sections and consistent Khmer and English hierarchy.

| Check | Scope and outcome |
| --- | --- |
| Responsive layout | 18 states × 2 languages × 3 viewports, 108 checks. No horizontal page overflow or obviously offscreen headings or controls in the initial layouts |
| Build integrity | 160 static localized documents. 8,334 internal localized links and fragments yielded 568 distinct targets including 66 dynamic path/query requests. No missing targets, duplicate page IDs or pages with a missing or repeated H1 in the static sample |
| Image paths | All 87 distinct local image paths found in image sources and responsive candidates existed in the build. This checks file presence only |
| Navigation and saving | Dining persisted during a Kep search. The [festival link](http://127.0.0.1:4321/en/events#water-festival-bon-om-touk) opened its entry. The Siem Reap gallery updated the photo, alternative text, credit and selected dot. Saved counts and the [planner checklist](http://127.0.0.1:4321/en/plan#checklist) reflected the remaining saved place |
| Province evidence | [25 rows](ux-ui-province-search-2026-12-21.csv) compare each province-filter result set with the two localized name queries. Total counts include unrelated matches. In-province counts use matching place slugs |
| Recommendation evidence | [252 rows](ux-ui-nearby-places-2026-12-21.csv) capture displayed card order on the 42 English place pages. Distance uses the haversine formula with a 6,371 km radius. Flags use unrounded distances and the site's restriction set |

**Viewport sample** — 320 × 700, 768 × 1024 and 1440 × 900 for the geometry checks. Additional visual and interaction checks at 390 × 844 and 1366 × 786. The 18 states per locale were home, Explore, empty search, Angkor Wat, Cuisine Wat Damnak, Prasat Preah Vihear, Siem Reap, Svay Rieng, Food, Itineraries, Events, Discover, Plan, Tools, Map, Laws, Ministry Instruments and empty Saved.

**Limits** — The live Supabase connection timed out. Public checks used a local read-only preview based on [seed data](../supabase/seed.sql). The preview imports initial inserts and can omit subsequent SQL changes. Counts describe this dataset. Recheck editorial coverage, queries and pagination against the complete database before release. The review did not independently verify real-world access, prices, event dates or legal guidance. Real-device testing, a full screen-reader pass, production performance, all admin roles and database migrations remain outside this sample.
