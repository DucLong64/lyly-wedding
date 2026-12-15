import { Hono } from "hono";
import { wishSchema } from "../../lib/validate";
import { guardSubmit } from "../middleware/guard";
import { insertWish, listWishes } from "../db/queries";
import type { Env } from "../types";

export const wishes = new Hono<Env>();

// tsconfig dùng chung lib DOM nên CacheStorage không có .default trong kiểu
const edgeCache = () => (caches as unknown as { default: Cache }).default;
const cacheKey = (origin: string, before: number | null) => new Request(`${origin}/api/wishes?before=${before ?? 0}`);

wishes.get("/", async (c) => {
  const raw = Number(c.req.query("before"));
  const before = Number.isSafeInteger(raw) && raw > 0 ? raw : null;
  const origin = new URL(c.req.url).origin;
  const cache = edgeCache();
  const key = cacheKey(origin, before);

  const hit = await cache.match(key);
  if (hit) return hit;

  const res = c.json(await listWishes(c.env.DB, before));
  res.headers.set("Cache-Control", "public, max-age=30, s-maxage=60");
  c.executionCtx.waitUntil(cache.put(key, res.clone()));
  return res;
});

wishes.post("/", async (c) => {
  const g = await guardSubmit(c, wishSchema);
  if (!g.ok) return g.res;
  const row = await insertWish(c.env.DB, g.data, g.ipHash);
  if (!row) return c.json({ error: "rate_limited" }, 429);
  // Xoá cache trang đầu ở colo hiện tại để lời chúc mới hiện ngay
  c.executionCtx.waitUntil(edgeCache().delete(cacheKey(new URL(c.req.url).origin, null)));
  return c.json({ ok: true, item: { id: row.id, name: g.data.name, message: g.data.message, created_at: row.created_at } }, 201);
});
