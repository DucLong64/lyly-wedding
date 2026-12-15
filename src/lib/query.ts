export type Side = "groom" | "bride";
export const DEFAULT_SIDE: Side = "bride"; // thiệp giấy là lễ Vu Quy nhà gái
export const MAX_TO_LENGTH = 60;

/** Chuẩn hoá tên khách: bỏ ký tự điều khiển/ngoặc nhọn, gộp khoảng trắng, cắt 60 ký tự. Output vẫn được React/HTMLRewriter escape. */
export function sanitizeGuestName(raw: string | null): string {
  if (!raw) return "";
  return raw
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_TO_LENGTH)
    .trim();
}

export function parseSide(raw: string | null): Side {
  return raw === "groom" || raw === "bride" ? raw : DEFAULT_SIDE;
}

export function parseQuery(search: string): { side: Side; to: string } {
  const p = new URLSearchParams(search);
  return { side: parseSide(p.get("side")), to: sanitizeGuestName(p.get("to")) };
}
