/** CSV an toàn cho Excel: BOM UTF-8, escape dấu ngoặc kép, chặn CSV/formula injection. */
export function csvCell(v: string | number | null | undefined): string {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function toCsv(header: string[], rows: (string | number | null)[][]): string {
  return "\uFEFF" + [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

export const vnTime = (sec: number) =>
  new Date(sec * 1000).toLocaleString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }); // yyyy-MM-dd HH:mm:ss
