# UX/UI audit — Visit Cambodia

**Date:** 20 October 2026  
**Scope:** Public site and admin, source review plus local visual review at a 475 px mobile viewport. This is a first pass; desktop and content-heavy detail pages still need a full viewport-by-viewport review.

## Summary

The visual inconsistency is real and mostly comes from the styling structure: public pages have a large, layered custom stylesheet, while admin pages use Bootstrap with a separate override file. Shared layout rules, controls, spacing, card surfaces, and typography therefore drift between pages. The latest rules add a spacing scale, but earlier rules and later overrides remain active alongside them.

The useful part of the PrimeVue reference is its design-token approach: define a small set of shared semantic values and let components use them. PrimeVue itself is design-agnostic and recommends tokens over repeated component-specific overrides. This project can use that approach while keeping Bootstrap and the current Astro stack. [PrimeVue styled-mode documentation](https://v4.primevue.org/theming/styled/)

## Findings

### P1 — No single source of truth for layout and spacing

`src/styles/site.css` is about 4,800 lines. Core selectors such as `.site`, `.columns`, and `.section-head` are declared in multiple distant sections, with new “foundation” and “completion” passes appended after earlier page rules. This makes the final appearance depend on source order and makes a local fix likely to change other pages unexpectedly.

**Effect:** spacing and alignment differ by route even when sections serve the same purpose; small changes are hard to predict.

### P1 — Public site and admin use separate visual systems

The public site uses a bespoke three-column layout and hand-built components. Admin loads Bootstrap 5.3 and defines a separate orange palette and overrides. Typography, control heights, border radii, and surface colors do not share a common token layer. For example, the public system sets a 3 px card radius, while Bootstrap controls and panels retain Bootstrap defaults unless individually overridden.

**Effect:** pages feel like separate products, and similar buttons, filters, tables, and messages do not align or look alike.

### P1 — Mixed surface treatment makes grouping unclear

The public home page mixes image-led hero content, standalone “spotlight” links, bordered place cards, province links, and editorial links. The admin dashboard shows its overview as a plain table, while its attention/activity areas use Bootstrap list groups. Cards appear selectively rather than following a clear rule for when content is grouped into a surface.

**Effect:** users have to infer which items belong together; visual weight varies between sections with similar importance.

### P2 — Mobile catalog browsing requires horizontal scanning

At 475 px, the admin Places page stacks its filters cleanly, but the results table extends into a horizontal scroll area. The visible bottom scrollbar is a sign that key columns and actions require sideways movement on a phone.

**Effect:** comparing a place’s name, province, type, status, and actions takes extra gestures and some actions can be missed.

### P2 — Public page rhythm changes between sections

The homepage hero is full-bleed, while the following content returns to inset gutters. This can work, but the current page combines that transition with several kinds of section spacing and card framing. At the inspected mobile width, the flow changes from a dense full-width image hero to a compact spotlight row and then to a different featured-card pattern.

**Effect:** the page feels stitched from different layouts instead of following one repeatable section rhythm.

### P2 — Type and control density need explicit rules

Public CSS uses Roboto Condensed as its broad default and contains many per-component font-size overrides. Admin mostly follows Bootstrap defaults. Control heights also vary between custom 34–40 px styles and Bootstrap sizing.

**Effect:** paragraph readability and tap targets change by route; forms and filters feel denser in some places than others.

## Recommended design rules

Use a small shared set of semantic tokens for both public and admin surfaces:

- **Spacing:** 4, 8, 12, 16, 24, 32 px; section gaps 24–32 px; card padding 16–20 px.
- **Surfaces:** page background, raised surface, subtle surface, and border. Use a card only when content needs a boundary or independent action; use spacing and headings for simple content groups.
- **Shape:** one compact control radius and one card radius. Avoid mixing sharp 2–3 px corners with Bootstrap’s 6 px defaults.
- **Controls:** standard 40 px height, consistent label-to-control gap, clear focus state, and mobile targets that remain easy to tap.
- **Typography:** shared heading and body scale; keep condensed type for compact labels or display headings, and use a comfortable-width face/line height for long descriptions.
- **Capitalization:** use sentence case; do not apply uppercase styling to labels, headings, or table headers.
- **Layout:** one content max-width and gutter system; predictable page title/header spacing; responsive list/card layouts before resorting to horizontal tables.
- **States:** one style for active tabs, selected filters, badges, alerts, empty states, and loading states.

These rules reflect the PrimeVue token concept without adding PrimeVue or replacing Bootstrap. PrimeVue’s current theming model separates primitive, semantic, and component tokens; semantic tokens are the right layer for this project’s shared surfaces, text, borders, and accent color. [PrimeVue token architecture](https://v4.primevue.org/theming/styled/)

## Suggested correction order

1. Consolidate shared tokens and remove duplicate base/layout declarations from `site.css`.
2. Define shared public/admin values for spacing, type, controls, radii, surfaces, and states; keep brand orange as the accent.
3. Set a clear card rule and apply it consistently to dashboard groups, filters/results, and public feature sections.
4. Replace the narrow-screen Places table with a responsive row/card presentation or prioritize the essential columns and keep actions visible.
5. Review each route at desktop, tablet, and mobile widths, including long Khmer labels and empty/error states.

## Review limits

This pass visually reviewed the public home page and admin Dashboard/Places screens at a 475 px viewport, and inspected the shared layout and stylesheets. It did not review every route, desktop/tablet dimensions, keyboard behavior, color contrast numerically, or the full place-edit form. Those should be included before implementation is considered complete.

## Admin-first implementation

The first admin cleanup pass is now in place:

- Added a shared admin token layer for palette, surfaces, borders, radius, and type, then consolidated the admin overrides into one stylesheet.
- Standardized the admin shell, navigation, headers, panels, alerts, form controls, tables, and save bars.
- Replaced the Dashboard overview table with linked metric cards.
- Converted admin data tables into labeled cards on narrow screens so key fields and actions stay visible without horizontal scrolling.
- Gave place/province forms and content previews a consistent surface and spacing pattern.

The public site has not been changed. The admin screens were rechecked visually at 475 px; desktop and tablet review remains open.

## Admin workflow audit — 20 October 2026

This follow-up inspected the admin at 1440×1000 desktop and 390×844 mobile, focusing on steps that add time or prevent work from being completed.

### Critical — content lists silently appear empty

The Dashboard reports 42 places, while Places and Provinces show 0 records, and the New place province picker has no options. The list pages ignore query errors and render failed queries as empty results. They also select fields introduced by `20261020140000_admin_publishing_media_pipeline.sql`, which is present locally but not applied to the connected database. This strongly suggests a schema/migration mismatch. Apply and verify the migration and access policies in staging, and render a distinct error state when a query fails.

### High — place editing is one long form

At 390 px, the place editor has 34 controls across about 4,686 px of page height; its action row is at the end. At 1440×1000, the page is about 2,844 px tall and the actions begin around 2,668 px. Identity, classification, visitor details, location/media, and guide content all follow one long scroll. Keep save actions reachable, add section navigation, and collapse optional fields such as guide content and secondary visitor details.

### High — creating a draft asks for optional work up front

The New place form has 15 controls and is about 1,968 px tall on mobile, although only English name, Khmer name, slug, and province are needed to create a draft. Summary, image metadata, credit, and sources can be completed later. Start with the four required fields and let the editor add optional details incrementally.

### High — Khmer text is unreadable in the editor

Existing Khmer content appears as mojibake in the place editor, making it unsafe to review or edit. The public catalogue has a mojibake repair helper, while the admin editor displays raw database values. Reuse a safe repair path for admin display and verify that saved and published content remains correct.

### Medium — adding an image interrupts editing

The image field offers a recent-image picker or URL entry, but no inline upload. Editors need to leave the place form to upload to the media library and return. Support upload from the form or preserve the draft while opening the media library separately.

### Medium — dashboard repeats attention links

Missing images, coordinates, and drafts are listed in both the KPI cards and Needs attention. Keep the KPI summary and make the attention area show the actual records/actions, avoiding duplicate navigation.

### Recommended correction order

1. Fix the schema/migration mismatch and show query errors distinctly from empty results.
2. Fix Khmer display in admin forms.
3. Reduce draft creation to the four required fields.
4. Add section navigation, collapsible optional fields, and reachable save actions to the editor.
5. Add an upload path that preserves form state and make Dashboard attention items actionable.

### Review limits

The data query issue currently prevents meaningful review of populated list/filter workflows. Keyboard-only use, role-specific access, and upload performance still need review after the data is available.

## Additional admin audit and corrections — 20 October 2026

The wider pass checked Dashboard, Places, Provinces, New place, Media library, Activity log, and Account details on desktop and a 390 px mobile viewport.

### Additional findings

- The admin layout did not declare UTF-8 or the mobile viewport. Browser inspection showed `windows-1252` and no viewport meta tag, which corrupted Khmer and punctuation and left responsive behavior dependent on browser fallback.
- Several list pages turned database query failures into empty results. Places, Provinces, Activity log, and administrator accounts could look genuinely empty when data could not be loaded.
- New place could show an empty province selector without explaining that its options failed to load.
- New place required users to scan through optional classification and visitor-content fields before reaching the draft action.
- Place and province edit forms put their save/publish actions after every field, requiring a long scroll to reach them; place editing has many sections without direct navigation.
- The dashboard repeated the same missing-image, coordinate, and draft counts in metric cards and the attention list.
- Provinces did not show an initial empty state when there were no results. Media copy feedback could say “Copied” when clipboard access was unavailable. Account settings opened a read-only details page.

### Corrections made

- Added a complete admin document shell with UTF-8, viewport, language, theme color, and page title metadata.
- Added clear query-failure states to Places, Provinces, Activity log, administrator accounts, Dashboard, and the New place province selector; failed queries no longer appear as zero records.
- Changed the dashboard overview to distinct catalogue totals and made its attention list show only outstanding checks.
- Preserved the current province when the province options query fails; blocked editing when guide data fails to load so a partial form cannot overwrite saved guide content.
- Added contextual empty states and next-step links for empty Places, Provinces, and Media lists; clarified Activity log's unfiltered empty state.
- Collapsed optional New place details behind a disclosure and kept its create action visible in a right-aligned sticky bar.
- Kept edit and province actions in the form surface and made them sticky while scrolling; mobile gets one primary action plus a compact More actions menu.
- Automated action coverage caught that a new province draft exposed only Publish, so users could not save an incomplete draft. Added an explicit Save draft action and kept publishing separate until the required guide content is complete.
- Added section jump links to place and province editors so users can go directly to identity, media, visitor information, or guide content.
- Made media search explicit and report clipboard failures honestly; renamed the read-only account page to Account details.

### Follow-up still needed

- Fix and deploy the database schema/migration so populated Places and Provinces workflows can be audited end to end. Unavailable query data must not appear to be an empty catalogue.
- Reduce the full edit form with section navigation or progressive sections; sticky actions reduce scrolling to controls but do not reduce the number of fields.
- Review unsaved-change protection, form error retention, media upload from within the editor, and the full workflow with each administrator role.
- Run `npm run test:admin:e2e` for the local mock-backed browser workflow. It verifies create, read/filter, update, draft, publish, pause, media upload, administrator access, activity, navigation, logout, and mobile/desktop overflow without writing to the configured Supabase project. The admin currently has no delete action/API, so delete behavior is not available to exercise.
