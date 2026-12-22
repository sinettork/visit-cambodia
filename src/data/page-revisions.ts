// Last substantive edits to the source-authored pages. Update an individual
// entry when its content changes, never just for a rebuild or a layout edit.
const travelRevision = "2026-12-22T07:12:47Z";
const phrasebookRevision = "2026-12-22T10:58:47Z"; // Khmer pronunciation audio and slow playback
const guideRevision = "2026-12-22T01:42:39Z"; // Bilingual travel content, 49ae8a6
const lawRevision = "2026-10-08T02:35:42Z"; // Law article text, 48884d7

export const pageRevisions: Readonly<Partial<Record<string, string>>> = {
  "": "2026-12-22T03:10:28Z", // CamboQuest homepage, eda23bf
  "/travel-budget": travelRevision,
  "/regions/kampot": travelRevision,
  "/regions/siem-reap": travelRevision,
  "/destinations/angkor-wat": travelRevision,
  "/destinations/koh-rong": travelRevision,
  "/discover": guideRevision,
  "/experiences": "2026-12-22T12:04:00Z",
  "/events": travelRevision,
  "/food": guideRevision,
  "/itineraries": travelRevision,
  "/khmer-language-culture": phrasebookRevision,
  "/laws": guideRevision,
  "/laws/road-traffic": lawRevision,
  "/laws/tourism-law": lawRevision,
  "/laws/ministry-instruments": lawRevision,
  "/map": travelRevision,
  "/plan": travelRevision,
  "/saved": guideRevision,
  "/tools": phrasebookRevision,
};
