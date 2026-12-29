import { createHash, randomBytes } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

type Client = SupabaseClient<Database>;
type Result = { error: string } | { sent: true } | { email: string; link: string; mailto: string; deliveryFailed: boolean };

export function automaticDelivery() {
  return !!(process.env.RESEND_API_KEY && process.env.STAFF_INVITE_FROM);
}

export async function createInvitation(client: Client, form: URLSearchParams, origin: string): Promise<Result> {
  const email = (form.get("email") ?? "").trim().toLowerCase();
  const name = (form.get("display_name") ?? "").trim();
  const role = form.get("role");
  if (!name || name.length > 100 || /[\r\n]/.test(name) || email.length > 254 ||
      !/^[a-z0-9._%+'-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(email) ||
      (role !== "editor" && role !== "admin")) {
    return { error: "Enter a name, a valid email address and a staff role." };
  }

  const token = randomBytes(32).toString("hex");
  const { error } = await client.from("staff_invitations").insert({
    email, display_name: name, role, token_hash: createHash("sha256").update(token).digest("hex"),
  });
  if (error?.message.includes("existing_account")) return { error: "This email already has an account. Check the staff list below." };
  if (error?.code === "23505") return { error: "This email has a pending invitation. Revoke the old link to issue a new one." };
  if (error) return { error: "Could not create an invitation. Refresh and try again." };

  const link = origin + "/admin/accept-invite#" + token;
  const subject = "Your CamboQuest staff invitation";
  const text = [
    "You’ve been invited to join CamboQuest as an " + (role === "editor" ? "Editor" : "Admin") + ".",
    "Use this link within 48 hours to set a password and connect an authenticator app.",
    link,
    "Enter this email address when you join. Keep the link private. It works only once.",
    "If you weren’t expecting this invitation, ignore this email.",
  ].join("\r\n\r\n");

  if (automaticDelivery()) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ from: process.env.STAFF_INVITE_FROM, to: [email], subject, text }),
        signal: AbortSignal.timeout(8000),
        redirect: "error",
      });
      if (response.ok) return { sent: true };
    } catch {
      // Offer the same one-time link if the mail provider is unavailable.
    }
  }
  const mailto = "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
  return { email, link, mailto, deliveryFailed: automaticDelivery() };
}
