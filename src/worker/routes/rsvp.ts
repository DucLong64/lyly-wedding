import { Hono } from "hono";
import { rsvpSchema } from "../../lib/validate";
import { guardSubmit } from "../middleware/guard";
import { insertRsvp } from "../db/queries";
import type { Env } from "../types";

export const rsvp = new Hono<Env>();

rsvp.post("/", async (c) => {
  const g = await guardSubmit(c, rsvpSchema);
  if (!g.ok) return g.res;
  const id = await insertRsvp(c.env.DB, g.data, g.ipHash);
  if (id === null) return c.json({ error: "rate_limited" }, 429);
  return c.json({ ok: true }, 201);
});
