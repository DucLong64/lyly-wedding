import type { RsvpInput, WishInput, WishItem, WishPage } from "./validate";

export class ApiError extends Error {
  constructor(public status: number, public code: string, public fields?: Record<string, string>) {
    super(code);
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(path, init);
  const j = (await r.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string> };
  if (!r.ok) throw new ApiError(r.status, j.error ?? "error", j.fields);
  return j as T;
}

const post = (path: string, body: unknown) =>
  call<{ ok: true; item?: WishItem }>(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export const postRsvp = (v: RsvpInput) => post("/api/rsvp", v);
export const postWish = (v: WishInput) => post("/api/wishes", v);
export const getWishes = (before?: number | null) => call<WishPage>(`/api/wishes${before ? `?before=${before}` : ""}`);

export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.status === 429) return "Bạn gửi hơi nhanh, vui lòng thử lại sau ít phút nhé.";
    if (e.code === "turnstile") return "Xác minh chưa thành công, vui lòng thử lại.";
    if (e.code === "invalid") return "Thông tin chưa hợp lệ, vui lòng kiểm tra lại.";
  }
  return "Không gửi được, vui lòng thử lại.";
}
