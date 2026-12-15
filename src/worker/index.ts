import { Hono } from "hono";
import { sanitizeGuestName } from "../lib/query";

import type { Env } from "./types";
import { rsvp } from "./routes/rsvp";
import { wishes } from "./routes/wishes";
import { admin } from "./routes/admin";

const app = new Hono<Env>();

const TITLE = "Thiệp cưới Khánh Ly & Duy Hân";
const DESC = "Trân trọng kính mời bạn đến dự lễ Vu Quy của Khánh Ly & Duy Hân.";

// API cùng origin với trang → không bật CORS (chặn gọi chéo site).
app.use("/api/*", async (c, next) => {
  await next();
  if (!c.res.headers.has("Cache-Control")) c.res.headers.set("Cache-Control", "no-store");
});
app.get("/api/health", (c) => c.json({ ok: true }));
app.route("/api/rsvp", rsvp);
app.route("/api/wishes", wishes);
app.route("/api/admin", admin);
app.notFound((c) => (c.req.path.startsWith("/api/") ? c.json({ error: "not_found" }, 404) : c.env.ASSETS.fetch(c.req.raw)));

// Trang chủ: chèn OG tags vào HTML (crawler Zalo/Facebook không chạy JS).
app.get("/", async (c) => {
  const res = await c.env.ASSETS.fetch(c.req.raw);
  const url = new URL(c.req.url);
  const origin = url.origin; // URL tuyệt đối theo domain đang chạy
  const to = sanitizeGuestName(url.searchParams.get("to"));
  const title = to ? `Thiệp mời gửi ${to} – Khánh Ly & Duy Hân` : TITLE;
  const og = (name: string, content: string) => (el: Element) => {
    if (el.getAttribute("property") === name) el.setAttribute("content", content);
  };
  return new HTMLRewriter()
    .on('meta[property="og:title"]', { element: og("og:title", title) })
    .on('meta[property="og:description"]', { element: og("og:description", DESC) })
    .on('meta[property="og:image"]', { element: og("og:image", `${origin}/og.jpg`) })
    .on("head", {
      element(el) {
        el.append(
          `<meta property="og:url" content="${origin}/">` +
            `<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">` +
            `<meta property="og:locale" content="vi_VN"><meta name="twitter:card" content="summary_large_image">`,
          { html: true },
        );
      },
    })
    .transform(res);
});

export default app;
