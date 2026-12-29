type Invitation = { id: string; email: string };
interface Store {
  lookup(hash: string): Promise<Invitation | null>;
  create(user: Invitation & {
    password: string;
    email_confirm: true;
    app_metadata: { cq_invitation: string };
  }): Promise<boolean>;
}

export async function acceptInvitation(body: unknown, store: Store) {
  if (!body || typeof body !== "object") return false;
  const { email, token, password } = body as Record<string, unknown>;
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token) ||
      typeof email !== "string" || !email || email.length > 254 ||
      typeof password !== "string" || password.length < 12 || new TextEncoder().encode(password).length > 72) return false;

  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  const invitation = await store.lookup(hash);
  if (!invitation || invitation.email !== email.trim().toLowerCase()) return false;
  // Only create a new identity. The database checks the ID, address, issuer
  // and expiry again in the same transaction that grants the stored role.
  return store.create({
    id: invitation.id,
    email: invitation.email,
    email_confirm: true,
    password,
    app_metadata: { cq_invitation: invitation.id },
  });
}
