import type { ReactNode } from "react";

export const inputCls = "w-full rounded-xl border border-sky bg-paper px-4 py-3 text-lg text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/30";
export const btnCls = "min-h-12 w-full rounded-full bg-primary px-6 py-3 text-lg tracking-wide text-paper active:scale-[.98] disabled:opacity-60";

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block text-left">
      <span className="mb-1 block text-sm uppercase tracking-widest text-muted">{label}</span>
      {children}
      {error && <span role="alert" className="mt-1 block text-sm text-red-700">{error}</span>}
    </label>
  );
}

/** Ô honeypot: ẩn khỏi người dùng và trình đọc màn hình, bot hay điền vào. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>Website<input tabIndex={-1} autoComplete="off" name="website" value={value} onChange={(e) => onChange(e.target.value)} /></label>
    </div>
  );
}

export function fieldErrors(issues: { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of issues) out[String(i.path[0] ?? "_")] ??= i.message;
  return out;
}
