import type { MiddlewareHandler } from "hono";
import type { Env } from "../types";

const sha256 = async (s: string) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));

/** So sánh thời gian cố định: hash cả hai về 32 byte rồi XOR, không lộ độ dài/đúng sai từng ký tự. */
async function safeEqual(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([sha256(a), sha256(b)]);
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

export const adminAuth: MiddlewareHandler<Env> = async (c, next) => {
  const secret = c.env.ADMIN_TOKEN;
  if (!secret || secret.length < 16) return c.json({ error: "admin_disabled" }, 503); // chưa cấu hình / token quá yếu
  const m = /^Bearer (.+)$/.exec(c.req.header("Authorization") ?? "");
  if (!m || !(await safeEqual(m[1], secret))) return c.json({ error: "unauthorized" }, 401);
  c.header("X-Robots-Tag", "noindex, nofollow");
  await next();
};
