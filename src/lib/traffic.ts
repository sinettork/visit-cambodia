import { createBudgetGate } from "./shared-budget";

// Server-only. Do not forward client cookies or headers to the budget RPC.
export const sharedLimit = createBudgetGate({
  url: import.meta.env.PUBLIC_SUPABASE_URL,
  publishableKey: import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  secret: process.env.CQ_BUDGET_KEY?.trim() ?? "",
  production: process.env.VERCEL_ENV === "production",
});
