# Visitor planning research

Reviewed 21 December 2026 for Travel Essentials in English (`/en/plan`) and Khmer (`/km/plan`).

## What visitors need

The directory already provides destination search, a map, itineraries, saved places, a currency calculator and a phrasebook. A visitor who found a place still had to work out how to enter Cambodia, what to check before travelling there and how to get help.

[Japan National Tourism Organization](https://www.japan.travel/en/plan/) groups first-time visitor information with transport and accessible travel. [Vietnam Tourism](https://vietnam.travel/faqs/) answers entry, safety, weather and transport questions together. The Cambodia guide puts entry services first, followed by local advice and a checklist. The existing Plan Your Trip menu and footer lead to it.

| Visitor need | Decision |
| --- | --- |
| Know which form to use | Distinguish the free air arrival card from a visa. Send travellers to the official service. Eligibility depends on the traveller and route. |
| Decide if a route is viable | Show dated border guidance at the point of planning. Suppress conflicting hours and admission details at the two temples where closures were reported. |
| Get around with confidence | Explain airport codes, onward travel, weather, payments, SIM registration, accessibility questions, health and temple etiquette. Keep operator links near the relevant advice. |
| Have a useful offline reference | Offer a printable checklist with local phone numbers and saved destinations in both languages, including map coordinates where available. Only checked item IDs and favourite slugs are stored locally. |
| Find urgent help | Provide tap-to-call links. Distinguish hospital emergency lines from general enquiries. |

## Source register

| Topic | References and scope |
| --- | --- |
| Visas and declarations | [Cambodia eVisa](https://www.evisa.gov.kh/) may show a browser challenge. The [Australian government advice](https://www.smartraveller.gov.au/destinations/asia/cambodia) identifies the official host. [Cambodia e-Arrival](https://arrival.gov.kh/), [Air Cambodia](https://www.aircambodia.com/en/page/earrival-application) and [UK entry guidance](https://www.gov.uk/foreign-travel-advice/cambodia/entry-requirements) support the separate air arrival process, timing and fee information. |
| Border access | [UK FCDO](https://www.gov.uk/foreign-travel-advice/cambodia) names Preah Vihear and Ta Moan Thom among reported closures. [Smartraveller](https://www.smartraveller.gov.au/destinations/asia/cambodia) identifies the seven border provinces. Advice varies by issuing country. The province reminder applies to routes near the border. |
| Weather | [Cambodia Department of Meteorology](https://www.cambodiameteo.com/detailwarning?lang=en&menu=116) publishes warnings. [Cambodian Ministry of Labour, section 108](https://www.mlvt.gov.kh/media/k2/attachments/Revised_Environmental_and_Social_Impact_Assessment_Skills_for_Better.pdf#page=39) describes the usual seasonal ranges. |
| Transport | [Techo International Airport operator](https://vinci-airports.com/en/our-airports/cambodia/phnom-penh-airport/), [Siem Reap Angkor International Airport](https://english.sai-airport.com/jcjj/38953.jhtml) and [Royal Railway](https://royalrailway.com.kh/passenger_train) give airport identifiers and rail routes. Confirm departures directly with operators. |
| Money and mobile | [Travel advice from Canada](https://travel.gc.ca/destinations/cambodia.html?wbdisable=true), [UK currency guidance](https://www.gov.uk/guidance/living-in-cambodia) and the [Cambodian National Trade Repository](https://cambodiantr.gov.kh/en/measure/?title=identity-document-requirements-for-the-sale-of-sim-cards). The converter uses the [National Bank of Cambodia daily rate via DataEF](https://data.mef.gov.kh/datasets/pd_66a0cd503e0bd300012638fb4). |
| Province search | Checked the directory against the [Cambodia Geographical List 2025](https://data.mef.gov.kh/datasets/pd_68e370856a965e00074a5e7b) using the [bilingual province list](https://github.com/thesocheadev/cambodia-administrative-data/blob/master/data/province.ts). Explore matches names and slugs in the published catalogue, including Kratié, Takéo, Preah Sihanouk and both Khmer spellings of Kandal. |
| Temple visits | [APSARA National Authority](https://apsaraauthority.gov.kh/our-work/tourism-info/), [Angkor Enterprise](https://www.angkorenterprise.gov.kh/en/available-tickets?tab=temples) and [FCDO local customs](https://www.gov.uk/foreign-travel-advice/cambodia/safety-and-security). |
| Health and access | [FCDO health guidance](https://www.gov.uk/foreign-travel-advice/cambodia/health) covers insurance and evacuation. Accessibility advice gives questions to ask each venue. No individual site has been certified accessible by this review. |
| Emergency short codes | [Cambodian telecom regulator](https://www.trc.gov.kh/en/resources/emergency-numbers/) and [Tourist Police](https://ctp.gov.kh/direct/contacts.php) publish 117 for police, 118 for fire and 119 for ambulance. |
| Visitor support | [Cambodia Tourism Board](https://ctb.gov.kh/travel-tips/49) lists 016 654 736 for the Tourism Police Department. The [Tourist Police contact page](https://ctp.gov.kh/direct/contacts.php) lists 077 788 603 for English assistance. These replace two unconfirmed local listings. |
| Hospitals | [Royal Phnom Penh](https://www.royalphnompenhhospital.com/contactus?lang=en) lists +855 23 991 222 for emergencies. [Royal Angkor](https://royalangkorhospital.com/insurance?lang=en) distinguishes +855 12 235 888 for emergencies from its switchboard. The [FCDO medical directory](https://www.gov.uk/government/publications/cambodia-list-of-medical-and-dental-services--2/medical-and-dental-services-and-psychiatric-care-in-cambodia) lists +855 23 426 948 as Calmette’s general line. Numbers were checked against published information without placing calls. |

## Riel banknotes

On 22 December 2026 we checked the [National Bank of Cambodia gallery](https://nbc.gov.kh/about/currency-gallery/banknotes-in-circulation) and the individual pages for the latest 14 denominations. The latest issues are [50,000 riel](https://nbc.gov.kh/about/currency-gallery/banknotes-in-circulation/50000-2026) and [100,000 riel](https://nbc.gov.kh/about/currency-gallery/banknotes-in-circulation/100000-2026). The [25 September 2026 announcement](https://akp.gov.kh/index.php/post/detail/382173) confirms that earlier designs continue to circulate.

`RielBanknotes.astro` displays the 640-pixel previews hosted by NBC. No bank page or navigation links appear in the gallery. The front is lazy-loaded, and the reverse loads when selected. These are temporary external dependencies. Inspect the front and reverse on the NBC page for each denomination and recheck them when NBC changes its site.

For permanent photography, replace the `front` and `back` entries in `src/data/riel-banknotes.ts` with paths under `/images/riel/`. Document the source and permissions. NBC approval for online reproduction has not been confirmed. See [Article 48](https://cdc.gov.kh/wp-content/uploads/2022/04/LAW-ON-THE-ORGANIZATION-AND-CONDUCT-OF-THE-NATIONAL-BANK-OF-CAMBODIA_FULL-TEXT_960126-.pdf#page=13).

When updating `src/data/riel-banknotes.ts`, check the issue date (បោះផ្សាយ) shown for both sides in the gallery. The year printed on the note and the date of the last page update can be different. Verify both images and update the Tools revision for both languages.

## Cambodian food, culture and places

The [Cambodia Tourism Board](https://ctb.gov.kh/travel-tips) publishes many of its articles in English with Khmer names. The site’s English and Khmer descriptions are original summaries. Each regional dish and traditional art in `src/data/cambodia-guides.ts` links to the Board and a separate Khmer-language account. The Khmer links provide additional context and may describe one family, village or preparation.

| Guide | References and scope |
| --- | --- |
| Discover Cambodia | APSARA’s accounts of [Bayon](https://apsaraauthority.gov.kh/2024/08/31/the-bas-reliefs-at-bayon-temple/) and [Ta Prohm](https://apsaraauthority.gov.kh/2025/11/18/ta-prohm-temple-is-renowned/), the Board’s guides to [Trapeang Sangke](https://ctb.gov.kh/travel-tips/17) and [seasonal weather](https://ctb.gov.kh/travel-tips/55). |
| Regional food | [Siem Reap](https://ctb.gov.kh/travel-tips/29) and [Kampot](https://ctb.gov.kh/travel-tips/35) noodle dishes, [kralan](https://ctb.gov.kh/travel-tips/7) in Kratie and Battambang, and [Bunong bamboo cooking](https://ctb.gov.kh/travel-tips/44) in Mondulkiri. The food guide and province pages share each entry. |
| Khmer Language & Culture | The [Ministry of Culture and Fine Arts](https://mcfa.gov.kh/km/world-heritage/khmer-shadow-theatre/) describes Sbek Thom. [APSARA](https://apsaraauthority.gov.kh/2024/02/19/skill-of-inscribing-palm-leaf-manuscripts/) documents how palm-leaf inscription is taught in Siem Reap. |

Each destination highlight carries its own source. The place page uses this text only when the editor has left the selected language blank. Hours, fees and access restrictions have separate sources.

## Keeping the guide current

- Travel Tools requests `/api/exchange-rate` after rendering. The server fetches the [USD record](https://data.mef.gov.kh/api/v1/realtime-api/exchange-rate?currency_id=USD) without visitor amounts. It uses the average per USD dated today or up to three calendar days earlier in Cambodia. A shared cache can hold the response for an hour. A failed or stale lookup leaves a labelled example. Visitors can enter their own rate at any time.
- Keep the DataEF source links beside the rate and province list when editing those pages. See the [DataEF terms](https://data.mef.gov.kh/terms-of-use). To check the matching and rate rules locally, run `node --test scripts/travel-data.test.mjs` with Node 24.
- Recheck border restrictions and the named temple closures before release and whenever advice changes. Edit `restrictedTemples` in `src/data/travel-essentials.ts` and the dated summary in `src/pages/[lang]/plan.astro` together. Removing a temple from the set restores its catalogue hours and ticket information.
- Review both languages, the official entry links and the contact records in `src/data/tools-data.ts` before advancing the shared review date. These pages are built statically. Rebuild after edits.
- Keep checklist IDs stable across languages and edits. Test a saved place and an empty saved list in both versions of the print view. Emergency numbers must stay available without scripts.
- A further improvement would be verified access information per destination, including step-free routes and contact details, once venue-level evidence is available.
