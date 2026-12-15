import type { CSSProperties } from "react";

/** Bông hoa nhiều cánh, nở nhẹ và xoay chậm (CSS). */
export function Flower({ className = "", delay = 0 }: { className?: string; delay?: number }) {
  const outer = Array.from({ length: 8 }, (_, i) => i * 45);
  const inner = Array.from({ length: 8 }, (_, i) => i * 45 + 22.5);
  return (
    <svg viewBox="0 0 100 100" className={`bloom ${className}`} style={{ animationDelay: `${-delay}s` } as CSSProperties} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.1">
      {outer.map((a) => <ellipse key={a} cx="50" cy="26" rx="8" ry="22" transform={`rotate(${a} 50 50)`} fill="currentColor" fillOpacity=".1" />)}
      {inner.map((a) => <ellipse key={a} cx="50" cy="34" rx="5" ry="14" transform={`rotate(${a} 50 50)`} fill="currentColor" fillOpacity=".14" />)}
      <circle cx="50" cy="50" r="5" fill="currentColor" fillOpacity=".35" />
    </svg>
  );
}
