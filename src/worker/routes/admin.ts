import { Hono } from "hono";
import { adminAuth } from "../middleware/adminAuth";
import { toCsv, vnTime } from "../lib-csv";
import type { Env } from "../types";

export const admin = new Hono<Env>();
admin.use("*", adminAuth);

const RSVP_LIMIT = 500;
const WISH_LIMIT = 200;
const edgeCache = () => (caches as unknown as { default: Cache }).default;

interface RsvpRow { id: number; name: string; guests: number; side: string; attending: number; note: string | null; created_at: number }
interface WishRow { id: number; name: string; message: string; hidden: number; created_at: number }

// Không bao giờ SELECT ip_hash ra ngoài.
const rsvpCols = "id, name, guests, side, attending, note, created_at";
const wishCols = "id, name, message, hidden, created_at";

admin.get("/summary", async (c) => {
  const [r, w] = await c.env.DB.batch([
    c.env.DB.prepare("SELECT side, attending, COUNT(*) AS n, COALESCE(SUM(guests),0) AS guests FROM rsvps GROUP BY side, attending"),
    c.env.DB.prepare("SELECT COUNT(*) AS total, COALESCE(SUM(hidden),0) AS hidden FROM wishes"),
  ]);
  const rows = r.results as { side: "groom" | "bride"; attending: number; n: number; guests: number }[];
  const sum = (f: (x: (typeof rows)[number]) => boolean, k: "n" | "guests") => rows.filter(f).reduce((a, x) => a + x[k], 0);
  const wish = w.results[0] as { total: number; hidden: number };
  return c.json({
    rsvp: {
      responses: sum(() => true, "n"),
      attendingResponses: sum((x) => x.attending === 1, "n"),
      declined: sum((x) => x.attending === 0, "n"),
      guests: sum((x) => x.attending === 1, "guests"),
      guestsBride: sum((x) => x.attending === 1 && x.side === "bride", "guests"),
      guestsGroom: sum((x) => x.attending === 1 && x.side === "groom", "guests"),
    },
    wishes: wish,
  });
});

admin.get("/rsvps", async (c) => {
  const { results } = await c.env.DB.prepare(`SELECT ${rsvpCols} FROM rsvps ORDER BY id DESC LIMIT ${RSVP_LIMIT}`).all<RsvpRow>();
  return c.json({ items: results, limit: RSVP_LIMIT });
});

admin.get("/wishes", async (c) => {
  const { results } = await c.env.DB.prepare(`SELECT ${wishCols} FROM wishes ORDER BY id DESC LIMIT ${WISH_LIMIT}`).all<WishRow>();
  return c.json({ items: results, limit: WISH_LIMIT });
});

admin.patch("/wishes/:id", async (c) => {
  const id = Number(c.req.param("id"));
  const body = (await c.req.json().catch(() => null)) as { hidden?: unknown } | null;
  if (!Number.isSafeInteger(id) || id < 1 || typeof body?.hidden !== "boolean") return c.json({ error: "invalid" }, 400);
  const r = await c.env.DB.prepare("UPDATE wishes SET hidden = ?1 WHERE id = ?2").bind(body.hidden ? 1 : 0, id).run();
  if (!r.meta.changes) return c.json({ error: "not_found" }, 404);
  // Xoá cache trang đầu (colo hiện tại); các trang khác tự hết hạn sau ≤ 60s
  c.executionCtx.waitUntil(edgeCache().delete(new Request(`${new URL(c.req.url).origin}/api/wishes?before=0`)));
  return c.json({ ok: true });
});

const csvResponse = (name: string, body: string) =>
  new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });

admin.get("/export/rsvps.csv", async (c) => {
  const { results } = await c.env.DB.prepare(`SELECT ${rsvpCols} FROM rsvps ORDER BY id`).all<RsvpRow>();
  return csvResponse("rsvps.csv", toCsv(
    ["ID", "Thời gian", "Họ tên", "Phía", "Tham dự", "Số người", "Ghi chú"],
    results.map((r) => [r.id, vnTime(r.created_at), r.name, r.side === "bride" ? "Nhà gái" : "Nhà trai", r.attending ? "Có" : "Không", r.guests, r.note]),
  ));
});

admin.get("/export/wishes.csv", async (c) => {
  const { results } = await c.env.DB.prepare(`SELECT ${wishCols} FROM wishes ORDER BY id`).all<WishRow>();
  return csvResponse("wishes.csv", toCsv(
    ["ID", "Thời gian", "Tên", "Lời chúc", "Đang ẩn"],
    results.map((w) => [w.id, vnTime(w.created_at), w.name, w.message, w.hidden ? "Có" : "Không"]),
  ));
});
