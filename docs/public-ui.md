# Public UI

[SiteLayout](../src/layouts/SiteLayout.astro) loads [public.css](../src/styles/public.css) once for each visitor page. This includes the site tokens, shared component styles, general layouts, destination layouts and motion. The admin layout has its own Bootstrap theme.

## Where to make a change

| Change | Edit |
| --- | --- |
| Font, text color, accent, control height, corner radius or page width | [site.css](../src/styles/site.css) |
| Appearance of a reusable field, button, heading, disclosure or card | [components.css](../src/styles/components.css) |
| Shared HTML, semantics, ARIA attributes or component options | [UI components](../src/components/ui) |
| Banner photo, placement and crop | [GuideHeader](../src/components/GuideHeader.astro) and its props on the page |
| Card content or fallback when a photo is missing | [PlaceCard](../src/components/PlaceCard.astro) |
| Grouping photo cards and text listings | [DestinationGrid](../src/components/DestinationGrid.astro) |
| Composition of a particular page | [pages.css](../src/styles/pages.css), [destinations.css](../src/styles/destinations.css), [home.css](../src/styles/home.css) or [plan.css](../src/styles/plan.css) |
| Entrance, scroll and reduced-motion behavior | [motion.css](../src/styles/motion.css) and [scrollMotion.ts](../src/lib/scrollMotion.ts) |

## Reusing the components

- Use `SectionTitle` for a heading with a red rule. The default is a centered H2. Use `align="start"` for a left-aligned title and `as="h1"` for the page title when there is no banner.
- Use `ActionLink` for navigation. The default arrow points forward. Options include `prev`, `down` and `none`. Use `variant="primary"` for a filled link.
- Use `Button` for an action. It defaults to `type="button"`. Set `type="submit"` for form submission. Use `quiet` for secondary actions and `preset` for quick amounts.
- Use `SearchField` with a localized `label`. Pass `name="q"` and `submitLabel` for an inline submit button. For live filtering, pass an `id` and listen for the input event. A form with a separate submit button can also omit `submitLabel`.
- Use `FilterBar` with `navigation` for links with `aria-current="page"`. For in-place filtering use the default group and buttons with `aria-pressed`.
- Use `GuideRow` for an image beside an article or section. `reverse` changes the desktop order. Use `Topic` for a native expandable section. Keep the destination ID on the Topic so incoming links keep working.
- Use `Breadcrumb` with localized links and a current title. Use `EmptyState` with a title, explanatory text and a relevant action.
- Render lists through `DestinationGrid`. The saved page updates each group's `data-count` when cards are hidden. The grid uses that count to size one or two visible cards.

## Scroll motion

Add `data-reveal` to each section or card that should enter on scroll. Keep its default state visible. The shared observer groups elements on the same row and skips the initial viewport, focused items and anchor targets. Supported browsers tie photo reveals to scroll progress. Other browsers use a short timed reveal.

Use `data-reveal="row"` for the shorter entrance on dense lists and footer groups. Use `data-reveal="intro"` for short articles and empty states that may fit above the fold. Keep inputs and the interactive map steady. On touch devices with a coarse primary pointer, one finger scrolls the page and two fingers pan or zoom the map.

[SiteLayout](../src/layouts/SiteLayout.astro) cycles through lift, glide and unfold on successive visits. Local storage holds only the last motion style for each layout variant. With storage blocked, the page picks a style at random. Back and Forward preserve the current view and rearm entrances for later sections. Reduced motion disables these effects.

## Checks

Run `npm run check` and `npm run build` with the project's Node version. With a local server running, `node scripts/verify-routes.mjs` checks localized pages, search labels, heading counts and save controls. Set `BASE_URL` for a different preview address.

For visual changes check both languages at phone, tablet and desktop widths. Include an empty list, one card, mixed photo coverage, the search dropdown, keyboard navigation and a direct link to a disclosure.
