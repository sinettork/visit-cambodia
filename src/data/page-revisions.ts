// Last substantive edits to the source-authored pages. Update an individual
// entry when its content changes, never just for a rebuild or a layout edit.
const travelRevision = "2026-12-22T07:12:47Z";
const phrasebookRevision = "2026-12-22T10:58:47Z"; // Khmer pronunciation audio and slow playback
const guideRevision = "2026-12-22T01:42:39Z"; // Bilingual travel content, 49ae8a6
const lawRevision = "2026-10-08T02:35:42Z"; // Law article text, 48884d7

export const pageRevisions: Readonly<Partial<Record<string, string>>> = {
  "": "2026-12-23T09:45:15Z", // Two-night routes
  "/about": "2026-12-23T09:43:40Z",
  "/contact": "2026-12-23T09:43:40Z",
  "/destinations/jaan-bai-restaurant": "2026-12-23T09:45:15Z",
  "/destinations/bou-sra-waterfall": "2026-12-23T09:45:15Z",
  "/destinations/wat-nokor-bachey": "2026-12-23T09:45:15Z",
  "/travel-budget": travelRevision,
  "/privacy": "2026-12-23T10:38:36Z",
  "/regions/kampot": travelRevision,
  "/regions/siem-reap": travelRevision,
  "/regions/phnom-penh": "2026-12-23T04:12:08Z", // Palace, museum and riverside walk
  "/destinations/angkor-wat": travelRevision,
  "/destinations/koh-rong": travelRevision,
  "/discover": "2026-12-23T04:13:54Z",
  "/experiences": "2026-12-22T12:04:00Z",
  "/events": travelRevision,
  "/food": guideRevision,
  "/itineraries": "2026-12-23T04:14:34Z", // Day-by-day stops now link to their guides
  "/khmer-language-culture": phrasebookRevision,
  "/laws": guideRevision,
  "/laws/road-traffic": lawRevision,
  "/laws/tourism-law": lawRevision,
  "/laws/ministry-instruments": lawRevision,
  "/map": "2026-12-23T10:38:36Z",
  "/plan": travelRevision,
  "/saved": guideRevision,
  "/tools": phrasebookRevision,
};
