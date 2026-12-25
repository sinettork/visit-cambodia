# CamboQuest Admin design guide

Use [AdminLayout](../src/layouts/AdminLayout.astro) for the page shell and
[admin.css](../src/styles/admin.css) for shared styles. The public site and
Admin both take their red from [brand.css](../src/styles/brand.css).

## Give each task a clear home

- Start each screen with one page title and a primary action when there is one. For example, Places starts with **New place**. The search, status tabs and results belong together in one `.admin-panel`.
- Use a new panel when the task changes. In the media library, uploading an image, checking design sizes and finding an asset are separate tasks.
- Keep the navigation, heading and content aligned. The desktop shell is at most 1380 px wide including navigation. Editing pages use up to 1000 px and account pages use up to 820 px.
- Use `--admin-gap` between groups and `--admin-inset` inside a group. Keep labels close to their fields. The grey page background provides separation without outlines around every element.

## Show priority with type and colour

| Purpose | Treatment |
| --- | --- |
| Primary action | Solid CamboQuest red, white label |
| Current navigation item | Red label and icon on pale red, with `aria-current="page"` |
| Selected filter | White label on charcoal |
| Secondary actions | Dark text on light grey |
| Status | Text badge with green for published, amber for draft and grey for paused |
| Reading order | One 24–30 px page heading, 18–20 px group headings, 16 px body and form text |

Use [AdminIcon](../src/components/admin/AdminIcon.astro) for navigation and dashboard links. Pair icons with visible text whenever space allows. Give icon-only controls an accessible name and a visible keyboard focus state.

## Keep the work in reach

- On phones, stack panels in task order. For data lists, use `.admin-mobile-table` and put the column name in each value cell's `data-label`. Keep the record name, status and actions easy to find with long English and Khmer names.
- Use a sticky `.admin-save-bar` for long forms. Keep Save visible when secondary actions move into **More actions**. Separate destructive actions from Save.
- In the place and province editors, [EditorToolbar](../src/components/admin/EditorToolbar.astro) builds the section selector from headings. Each section needs a unique ID beginning with `editor-section-` and an `h2`. Keep all fields inside the same form so switching sections retains unsaved values.
- Check keyboard navigation, short screens, magnified text, empty results and long names. At 320, 390, 768, 992 and 1440 px, check that actions stay visible, the page fits horizontally and sticky controls leave the focused field visible.
