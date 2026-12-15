import type { Context } from "hono";
import type { z } from "zod";
import type { Env } from "../types";

const MAX_BODY = 4096;

async function ipHash(ip: string, salt: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}|${ip}`));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function verifyTurnstile(token: string, secret: string, ip: string): Promise<boolean> {
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const j = (await r.json()) as { success?: boolean };
    return j.success === true;
  } catch {
    return false;
  }
}

export type GuardResult<T> =
  | { ok: true; data: T; ipHash: string }
  | { ok: false; res: Response };

/**
 * Thứ tự chống spam: kích thước body → Zod → honeypot → Turnstile.
 * (Rate-limit theo ip_hash nằm trong câu INSERT ở db/queries.ts.)
 */
export async function guardSubmit<S extends z.ZodType<{ website?: string; token: string }>>(
  c: Context<Env>,
  schema: S,
): Promise<GuardResult<z.infer<S>>> {
  const json = (body: unknown, status: number) => ({ ok: false as const, res: c.json(body as object, status as 400) });

  const len = Number(c.req.header("content-length") ?? 0);
  if (len > MAX_BODY) return json({ error: "too_large" }, 413);

  let raw: unknown;
  try {
    raw = JSON.parse(await c.req.text());
  } catch {
    return json({ error: "bad_json" }, 400);
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fields = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0] ?? "_"), i.message]));
    return json({ error: "invalid", fields }, 400);
  }

  // Honeypot: bot điền → giả vờ thành công, không ghi gì.
  if (parsed.data.website) return { ok: false, res: c.json({ ok: true }) };

  const ip = c.req.header("CF-Connecting-IP") ?? "";
  if (!(await verifyTurnstile(parsed.data.token, c.env.TURNSTILE_SECRET, ip))) {
    return json({ error: "turnstile" }, 403);
  }
  return { ok: true, data: parsed.data, ipHash: await ipHash(ip || "local", c.env.IP_SALT) };
}
