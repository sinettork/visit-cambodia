# Visit Cambodia visitor audit

22 December 2026 · Public site · English and Khmer

Start with the nine-page report. The CSV files give the underlying observations so the team can repeat the checks after editorial or product changes. All paths start at the site root. View the CSV files in a UTF-8 compatible spreadsheet.

## Evidence

| File | What one row represents |
| --- | --- |
| page-checks.csv | One of 164 localized routes tested in Chromium at 1440 x 900 and 390 x 844. Height is in CSS pixels at capture time. Accessibility sampling is a separate column. |
| place-inventory.csv | One of 42 places. Flags identify missing lead photos, repeated highlights, access warnings and researched highlights displaced by the seed. Facts reproduce the local preview and require editorial review before use as travel advice. |
| province-coverage.csv | One of 25 regions, with listing counts by type. A restricted attraction counts toward inventory. An empty category means the site lacks a listing. |
| explore-checks.csv | One query, province filter or page request. The last column compares all displayed slugs for province-name queries to the matching filter. Repeated terms occur when one input was used in multiple checks. |
| internal-targets.csv | One deduplicated internal link destination including its query and fragment. Checks covered link paths and the existence of fragment IDs in rendered HTML. Forms, script-created links and offsite content need separate testing. |
| external-checks.csv | One selected non-map URL checked with a direct request. HTTP 200 does not establish factual accuracy. Browser challenges, client errors and timeouts need manual confirmation. |

## Reproduction guide

Repeat with the deployed catalogue and a clean browser profile. Use English and Khmer. Keep a saved session open for the trip and print tests. Use a new session to test the first visit.

| Task | Steps | Likely starting points in the repository |
| --- | --- | --- |
| Status consistency | Open /en/map?province=oddar-meanchey&view=list. Compare Ta Moan Thom with its place page. Save Preah Vihear Temple, visit /en/saved, then preview /en/plan#checklist for printing. | src/components/BorderAdvice.astro, src/components/PlaceCard.astro, src/lib/placeMap.ts, src/pages/[lang]/map.astro, src/data/travel-essentials.ts |
| Admission | Open /en/itineraries and expand Siem Reap. Compare the price labels for Angkor Wat, Bayon and Ta Prohm with the official pass. Inspect /en/destinations/elephant-valley-project-mondulkiri and /en/destinations/koh-ker-pyramid. | src/pages/[lang]/destinations/[slug].astro, src/data/visit-notes.ts, supabase/seed.sql |
| Seed differences | On /en/destinations/bayon-temple compare the summary with About and What to see. Run the same check with the complete seed and with genuine editor-written highlights. Match both languages before treating content as a duplicate. | supabase/seed.sql, src/data/cambodia-guides.ts, src/pages/[lang]/destinations/[slug].astro |
| First arrival and search | Visit / with an English browser. Choose English on mobile and revisit /. Compare /en/explore?q=Siem+Reap+hotels with /en/explore?province=siem-reap&type=accommodation. Search for visa and emergency from the header. | src/pages/index.astro, src/layouts/SiteLayout.astro, src/lib/search.ts, src/lib/catalog.ts, src/pages/[lang]/explore.astro |
| Day plan | Open each itinerary. Try to reach a listed stop from its day, save three stops, switch language, return to Saved and request a map of those stops. Print the plan and check names and warnings. | src/pages/[lang]/itineraries.astro, src/data/itineraries-data.ts, src/lib/tripStorage.ts, src/pages/[lang]/saved.astro, src/pages/[lang]/plan.astro |
| Reduced connectivity | Block map tiles in a test browser and inspect the list alternative. Block the exchange-rate request and verify the example label. Deny local storage, try saving, and check that the heart gives honest feedback. | src/lib/placeMap.ts, src/components/CurrencyConverter.astro, src/lib/tripStorage.ts |
| Street use | Compare toilet and restroom in the phrase search, then prahok and its Khmer spelling. Open a phrase and close with Escape. Check travel law links and event confirmation dates. | src/components/Phrasebook.astro, src/data/tools-data.ts, src/pages/[lang]/laws/[slug].astro, src/data/events-data.ts |

## Limits

The public Supabase endpoint did not resolve in this environment. The app ran against a local, read-only version of the repository seed including the later province update and place-guide insert. The query adapter approximates filtering and pagination. It cannot establish the state of production, database collation or access controls. The browser walkthrough used emulated viewports and test storage. It did not include interviews, a physical-device lab, a full screen-reader audit, administrative pages or actual transactions.
