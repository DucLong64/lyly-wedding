import type { CSSProperties } from "react";

/** Cành lá (SVG nhẹ). `sway`: đung đưa nhẹ quanh gốc cành (CSS, tắt khi prefers-reduced-motion). */
export function Leaf({ className = "", sway = true, delay = 0, duration = 6 }: { className?: string; sway?: boolean; delay?: number; duration?: number }) {
  const leaves = Array.from({ length: 7 }, (_, i) => i);
  const style = { "--d": `${duration}s`, animationDelay: `${-delay}s` } as CSSProperties;
  return (
    <svg viewBox="0 0 120 200" className={`${sway ? "sway " : ""}${className}`} style={style} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
      <path d="M60 195 C58 140 62 80 70 8" />
      {leaves.map((i) => {
        const y = 175 - i * 24;
        const x = 60 + (i % 2 ? 3 : -2) + i * 0.6;
        return (
          <g key={i}>
            <path d={`M${x} ${y} C${x - 30} ${y - 6} ${x - 34} ${y - 24} ${x - 30} ${y - 28} C${x - 10} ${y - 26} ${x - 2} ${y - 12} ${x} ${y}Z`} fill="currentColor" fillOpacity=".12" />
            <path d={`M${x} ${y - 8} C${x + 26} ${y - 14} ${x + 32} ${y - 32} ${x + 28} ${y - 36} C${x + 8} ${y - 34} ${x} ${y - 20} ${x} ${y - 8}Z`} fill="currentColor" fillOpacity=".12" />
          </g>
        );
      })}
    </svg>
  );
}
