import { createHmac } from "node:crypto";
import { rollingLimit } from "./request-guard.ts";

const policies = {
  search: [600, 60],
  affiliate: [300, 60],
  signin: [120, 300],
  invite: [40, 300],
  verify: [60, 300],
  writer: [60, 60],
} as const;

export type BudgetArea = keyof typeof policies;
type Config = { url: string; publishableKey: string; secret: string; production: boolean };
type Clock = () => number;

// The edge rule and existing local per-client limits always run first.
// The database enforces the same budget across all active server instances.
export function createBudgetGate(config: Config, send: typeof fetch = fetch, now: Clock = Date.now) {
  const local = new Map<BudgetArea, ReturnType<typeof rollingLimit>>();
  const blockedUntil = new Map<BudgetArea, number>();
  let retryAt = 0;
  let pending = 0;

  return async (area: BudgetArea, client: string): Promise<number> => {
    if (!config.production && !config.secret) return 0;
    const time = now();
    const remaining = (blockedUntil.get(area) ?? 0) - time;
    if (remaining > 0) return Math.ceil(remaining / 1000);
    const [max, seconds] = policies[area];
    if (!local.has(area)) local.set(area, rollingLimit(max, seconds * 1000, 1));
    const wait = local.get(area)!(area, time);
    if (wait) return wait;
    // During a limiter outage, keep local and edge limits. Never relax identity checks.
    if (time < retryAt) return 0;
    if (pending >= 24) return 1;
    pending++;
    try {
      if (!config.secret || !config.publishableKey) throw new Error("Configuration missing");
      const endpoint = new URL("/rest/v1/rpc/claim_request_budget", config.url);
      if (config.production && endpoint.protocol !== "https:") throw new Error("HTTPS required");
      const subject = createHmac("sha256", config.secret).update(area + ":" + client).digest("hex");
      const response = await send(endpoint, {
        method: "POST", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(1800),
        headers: { "Content-Type": "application/json", apikey: config.publishableKey, "X-CQ-Budget": config.secret },
        body: JSON.stringify({ p_area: area, p_subject: subject }),
      });
      if (!response.ok) throw new Error("Budget service unavailable");
      const result = await response.json();
      if (!Number.isInteger(result) || Math.abs(result) > seconds) throw new Error("Invalid budget result");
      // Only a route-wide refusal can be reused for other clients.
      if (result < 0) blockedUntil.set(area, now() - result * 1000);
      return Math.abs(result);
    } catch {
      if (retryAt <= now()) console.warn("Shared traffic budget unavailable. Local and edge limits remain active.");
      retryAt = now() + 10_000;
      return 0;
    } finally {
      pending--;
    }
  };
}
