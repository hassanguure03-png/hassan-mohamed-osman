import "server-only";

import { cookies } from "next/headers";

import { site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";

/** Only this address may use the dashboard, whoever else manages to register with Netlify Identity. */
const adminEmail = (process.env.ADMIN_EMAIL || site.email).toLowerCase();

export type Session = { state: "signed-out" } | { state: "refused" | "admin"; email: string };

/** Netlify Identity checks the token on every call, so a forged or expired one is never trusted. */
export async function getSession(): Promise<Session> {
  const token = (await cookies()).get("nf_jwt")?.value;
  if (!token) return { state: "signed-out" };

  const response = await fetch(`${siteUrl}/.netlify/identity/user`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!response?.ok) return { state: "signed-out" };

  const user = (await response.json()) as { email?: string; confirmed_at?: string | null };
  if (!user.email) return { state: "signed-out" };
  const allowed = Boolean(user.confirmed_at) && user.email.toLowerCase() === adminEmail;
  return { state: allowed ? "admin" : "refused", email: user.email };
}
