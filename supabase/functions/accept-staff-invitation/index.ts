import { createClient } from "npm:@supabase/supabase-js@2.117.3";
import { acceptInvitation } from "./redeem.ts";

// No JWT exists yet. The single-use invitation authenticates this request.
// The privileged key stays in Supabase and is never sent to the Astro app.
Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const size = Number(request.headers.get("content-length"));
  if (!size || size > 4096 || !request.headers.get("content-type")?.startsWith("application/json")) {
    return new Response(null, { status: 400 });
  }
  try {
    const key = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default
      ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const client = createClient(Deno.env.get("SUPABASE_URL")!, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const accepted = await acceptInvitation(await request.json(), {
      async lookup(hash) {
        const { data, error } = await client.from("staff_invitations")
          .select("id,email").eq("token_hash", hash).gt("expires_at", new Date().toISOString()).maybeSingle();
        if (error) throw error;
        return data;
      },
      async create(attributes) {
        const { data, error } = await client.auth.admin.createUser(attributes);
        return !error && data.user?.id === attributes.id;
      },
    });
    return Response.json({ accepted }, { status: accepted ? 200 : 400 });
  } catch {
    return Response.json({ accepted: false }, { status: 503 });
  }
});
