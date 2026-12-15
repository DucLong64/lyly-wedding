import type { RsvpInput, WishInput, WishItem } from "../../lib/validate";

export const PAGE_SIZE = 20;
export const RATE = {
  rsvp: { max: 3, windowSec: 3600 },
  wish: { max: 3, windowSec: 600 },
} as const;

const now = () => Math.floor(Date.now() / 1000);

/**
 * INSERT có điều kiện: chỉ ghi nếu ip_hash chưa vượt giới hạn trong cửa sổ thời gian.
 * 1 lệnh D1 duy nhất (đếm bằng index ip_hash+created_at, nguyên tử, không race).
 * Trả null nếu bị chặn.
 */
export async function insertRsvp(db: D1Database, v: RsvpInput, ipHash: string): Promise<number | null> {
  const t = now();
  const r = await db
    .prepare(
      `INSERT INTO rsvps (name, guests, side, attending, note, ip_hash, created_at)
       SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7
       WHERE (SELECT COUNT(*) FROM rsvps WHERE ip_hash = ?6 AND created_at > ?8) < ?9`,
    )
    .bind(v.name, v.attending ? v.guests : 0, v.side, v.attending ? 1 : 0, v.note || null, ipHash, t, t - RATE.rsvp.windowSec, RATE.rsvp.max)
    .run();
  return r.meta.changes ? r.meta.last_row_id : null;
}

export async function insertWish(db: D1Database, v: WishInput, ipHash: string): Promise<{ id: number; created_at: number } | null> {
  const t = now();
  const r = await db
    .prepare(
      `INSERT INTO wishes (name, message, ip_hash, created_at)
       SELECT ?1, ?2, ?3, ?4
       WHERE (SELECT COUNT(*) FROM wishes WHERE ip_hash = ?3 AND created_at > ?5) < ?6`,
    )
    .bind(v.name, v.message, ipHash, t, t - RATE.wish.windowSec, RATE.wish.max)
    .run();
  return r.meta.changes ? { id: r.meta.last_row_id, created_at: t } : null;
}

/** Keyset pagination theo id giảm dần; lấy PAGE_SIZE+1 để biết còn trang sau. Không bao giờ trả ip_hash. */
export async function listWishes(db: D1Database, before: number | null): Promise<{ items: WishItem[]; next: number | null }> {
  const sql = before
    ? `SELECT id, name, message, created_at FROM wishes WHERE hidden = 0 AND id < ?1 ORDER BY id DESC LIMIT ${PAGE_SIZE + 1}`
    : `SELECT id, name, message, created_at FROM wishes WHERE hidden = 0 ORDER BY id DESC LIMIT ${PAGE_SIZE + 1}`;
  const stmt = before ? db.prepare(sql).bind(before) : db.prepare(sql);
  const { results } = await stmt.all<WishItem>();
  const more = results.length > PAGE_SIZE;
  const items = more ? results.slice(0, PAGE_SIZE) : results;
  return { items, next: more ? items[items.length - 1].id : null };
}
