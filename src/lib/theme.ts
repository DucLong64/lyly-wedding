import { wedding } from "../config/wedding";

/** Ghi theme tokens từ wedding.ts thành CSS variables trên :root. */
export function applyTheme(): void {
  const t = wedding.theme;
  const s = document.documentElement.style;
  s.setProperty("--paper", t.paper);
  s.setProperty("--mist", t.mist);
  s.setProperty("--sky", t.sky);
  s.setProperty("--primary", t.primary);
  s.setProperty("--ink", t.ink);
  s.setProperty("--muted", t.muted);
  for (const k of ["paper", "mist", "sky", "primary", "ink", "muted"] as const) s.setProperty(`--dark-${k}`, t.dark[k]);
  s.setProperty("--font-script", t.fontScript);
  s.setProperty("--font-serif", t.fontSerif);
}
