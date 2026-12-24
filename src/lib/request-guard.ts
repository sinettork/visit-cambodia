// Short-lived, bounded counters for a single server instance. Vercel's
// adapter supplies clientAddress. Never key on a form field or raw IP header.
export function rollingLimit(max: number, windowMs: number, capacity = 4096) {
  const clients = new Map<string, number[]>();
  return (client: string, now = Date.now()) => {
    const cutoff = now - windowMs;
    // Insertion order tracks the most recent accepted request from each client.
    for (const [key, hits] of clients) {
      if (hits[hits.length - 1] > cutoff) break;
      clients.delete(key);
    }
    const recent = (clients.get(client) ?? []).filter(time => time > cutoff);
    if (recent.length >= max) return Math.ceil((recent[0] - cutoff) / 1000);
    clients.delete(client);
    if (clients.size >= capacity) clients.delete(clients.keys().next().value!);
    recent.push(now);
    clients.set(client, recent);
    return 0;
  };
}

export const signInLimit = rollingLimit(8, 5 * 60_000);
export const verificationLimit = rollingLimit(6, 5 * 60_000);
export const searchLimit = rollingLimit(60, 60_000);
export const affiliateClickLimit = rollingLimit(30, 60_000);

export function tooManyRequests(seconds: number, lang: "en" | "km" = "en") {
  return new Response(lang === "km"
    ? `សូមរង់ចាំ ${seconds} វិនាទី រួចសាកល្បងម្ដងទៀត។`
    : `Too many requests. Try again in ${seconds} seconds.`, {
    status: 429,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Retry-After": String(seconds),
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

export function readAdminForm(request: Request) {
  return readUrlEncodedForm(request, 32 * 1024);
}

// Only accept small URL-encoded forms here, never file uploads.
// The stream limit applies even when Content-Length is missing or inaccurate.
export async function readUrlEncodedForm(request: Request, limit: number): Promise<URLSearchParams | Response> {
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/x-www-form-urlencoded") {
    return new Response("Expected a URL-encoded form.", { status: 415 });
  }
  const oversized = () => new Response("Form is too large.", { status: 413 });
  if (Number(request.headers.get("content-length")) > limit) return oversized();
  if (!request.body) return new Response("Missing form.", { status: 400 });
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let body = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        await reader.cancel();
        return oversized();
      }
      body += decoder.decode(value, { stream: true });
    }
    return new URLSearchParams(body + decoder.decode());
  } catch {
    return new Response("Invalid form.", { status: 400 });
  } finally {
    reader.releaseLock();
  }
}
