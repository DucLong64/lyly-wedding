import type { CSSProperties, ReactNode } from "react";
import { Leaf } from "./Leaf";
import { Flower } from "./Flower";

/** Lớp trang trí nằm SAU nội dung. Section cha cần `relative isolate overflow-hidden`. */
export function Decor({ children }: { children: ReactNode }) {
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">{children}</div>;
}

/** Hoa lá ở hai góc chéo của một khối. `flip` đổi bên. */
export function Corners({ flip = false }: { flip?: boolean }) {
  return (
    <Decor>
      <div className={`absolute top-0 ${flip ? "right-0 -scale-x-100" : "left-0"} text-primary`}>
        <Leaf className="-ml-6 -mt-4 h-32 w-[4.5rem] rotate-[28deg] opacity-40" delay={0} />
        <Flower className="absolute left-5 top-3 size-9 opacity-45" delay={1} />
      </div>
      <div className={`absolute bottom-0 ${flip ? "left-0 -scale-x-100" : "right-0"} text-primary`}>
        <Leaf className="-mb-4 -mr-6 h-32 w-[4.5rem] -rotate-[152deg] opacity-40" delay={2} duration={7} />
        <Flower className="absolute bottom-3 right-5 size-9 opacity-40" delay={3} />
      </div>
    </Decor>
  );
}

// Thông số cố định (không random) để render ổn định: [left %, kích thước px, thời lượng s, trễ s, lệch ngang px, góc xoay]
const PETALS: [number, number, number, number, number, number][] = [
  [8, 14, 13, 0, 40, 300], [20, 10, 17, 4, -30, -240], [33, 16, 15, 9, 50, 360], [46, 11, 19, 2, -45, -300],
  [58, 13, 14, 7, 35, 280], [70, 9, 18, 11, -40, -360], [82, 15, 16, 5, 30, 320], [92, 11, 20, 13, -35, -260],
];

/** Cánh hoa/lá rơi chậm. Chỉ animate transform + opacity. */
export function Petals() {
  return (
    <Decor>
      {PETALS.map(([left, size, dur, delay, dx, rot], i) => (
        <svg key={i} viewBox="0 0 20 28" className="petal text-primary" aria-hidden="true"
          style={{ left: `${left}%`, width: size, height: size * 1.4, animationDuration: `${dur}s`, animationDelay: `${-delay}s`, "--x": `${dx}px`, "--rot": `${rot}deg` } as CSSProperties}>
          <path d="M10 1 C17 8 18 19 10 27 C2 19 3 8 10 1Z" fill="currentColor" fillOpacity=".5" />
          <path d="M10 5 V24" stroke="currentColor" strokeOpacity=".4" strokeWidth=".8" />
        </svg>
      ))}
    </Decor>
  );
}
