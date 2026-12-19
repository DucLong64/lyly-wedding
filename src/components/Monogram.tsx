import { wedding } from "../config/wedding";
import { Leaf } from "./Leaf";

export function Monogram({ size = 160 }: { size?: number }) {
  return (
    <div className="relative mx-auto grid place-items-center text-primary" style={{ width: size, height: size }}>
      <Leaf className="absolute -left-2 top-0 h-full w-1/2 -rotate-12 opacity-70" />
      <Leaf className="absolute -right-2 top-0 h-full w-1/2 rotate-12 -scale-x-100 opacity-70" />
      <span className="relative flex items-center justify-center font-script text-primary" style={{ fontSize: size * 0.5, transform: "translateX(-0.1em)" }} aria-label={wedding.monogram}>
        {wedding.monogram.replace(/\s+/g, "").split("").map((ch, i) => (
          <span key={i} aria-hidden="true" className={`inline-block leading-none ${i > 0 ? "opacity-90" : ""}`} style={{ marginLeft: i > 0 ? "-0.28em" : 0 }}>{ch}</span>
        ))}
      </span>
    </div>
  );
}
