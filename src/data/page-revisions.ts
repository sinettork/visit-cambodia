import { fieldGuides } from "./field-guides.ts";

// Last substantive edits to the source-authored pages. Update an individual
// entry when its content changes, never just for a rebuild or a layout edit.
const travelRevision = "2026-12-22T07:12:47Z";
const phrasebookRevision = "2026-12-22T10:58:47Z"; // Khmer pronunciation audio and slow playback
const guideRevision = "2026-12-22T01:42:39Z"; // Bilingual travel content, 49ae8a6
const editorialRevision = "2026-12-29T04:35:00Z";

export const pageRevisions: Readonly<Partial<Record<string, string>>> = {
  ...Object.fromEntries(Object.keys(fieldGuides).map(slug => ["/destinations/" + slug, editorialRevision])),
  "": "2026-12-30T01:54:00Z", // Bilingual guide directory and linked trip stops
  "/about": "2026-12-23T09:43:40Z",
  "/contact": "2026-12-23T09:43:40Z",
  "/travel-budget": travelRevision,
  "/privacy": "2026-12-23T10:38:36Z",
  "/regions/kampot": editorialRevision,
  "/regions/siem-reap": editorialRevision,
  "/regions/phnom-penh": editorialRevision,
  "/discover": "2026-12-23T04:13:54Z",
  "/experiences": "2026-12-22T12:04:00Z",
  "/events": editorialRevision,
  "/food": editorialRevision,
  "/itineraries": editorialRevision,
  "/khmer-language-culture": phrasebookRevision,
  "/laws": editorialRevision,
  "/laws/road-traffic": editorialRevision,
  "/laws/tourism-law": editorialRevision,
  "/laws/ministry-instruments": editorialRevision,
  "/map": editorialRevision,
  "/plan": editorialRevision,
  "/saved": guideRevision,
  "/tools": phrasebookRevision,
};
