import type { APIRoute } from "astro";

const dataEF = "https://data.mef.gov.kh/api/v1/realtime-api/exchange-rate?currency_id=USD";
const unavailable = () => Response.json({ rate: null }, {
  status: 503,
  headers: { "Cache-Control": "no-store" },
});

export const GET: APIRoute = async () => {
  try {
    const response = await fetch(dataEF, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(4500),
    });
    if (!response.ok) return unavailable();
    const { data } = await response.json();
    if (data?.currency_id !== "USD" || data.symbol !== "USD/KHR" || data.unit !== 1 ||
        !Number.isFinite(data.average) || data.average <= 0) return unavailable();

    // Validate the published day in Cambodia, allowing for weekends and bank holidays.
    const date = data.valid_date;
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return unavailable();
    const timestamp = Date.parse(date);
    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) return unavailable();
    const ageDays = Math.floor((Date.now() + 7 * 3_600_000 - timestamp) / 86_400_000);
    if (ageDays < 0 || ageDays > 3) return unavailable();

    return Response.json({ rate: data.average, date }, {
      headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" },
    });
  } catch {
    return unavailable();
  }
};
