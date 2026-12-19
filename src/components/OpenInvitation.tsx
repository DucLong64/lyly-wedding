import { useEffect, useState } from "react";
import { wedding } from "../config/wedding";
import { Monogram } from "./Monogram";
import { Leaf } from "./Leaf";
import { Flower } from "./Flower";
import { Decor, Petals } from "./Decor";

/** Màn hình "Mở thiệp". Cú chạm này cũng là user gesture để bật nhạc ở bước 2. */
export function OpenInvitation({ onOpen, onDone }: { onOpen: () => void; onDone: () => void }) {
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    document.body.classList.add("locked");
    return () => document.body.classList.remove("locked");
  }, []);

  const open = () => {
    setClosing(true);
    onOpen();
  };

  return (
    <div
      role="dialog"
      aria-label="Mở thiệp cưới"
      className={`fixed inset-0 isolate z-50 flex flex-col items-center justify-center gap-6 on-dark px-6 text-center transition-all duration-700 ${closing ? "pointer-events-none -translate-y-6 opacity-0" : ""}`}
      onTransitionEnd={() => closing && onDone()}
    >
      <Decor>
        <Leaf className="absolute -left-5 top-0 h-60 w-32 rotate-[22deg] text-primary opacity-40" />
        <Leaf className="absolute -right-5 bottom-0 h-60 w-32 -rotate-[158deg] text-primary opacity-40" delay={2} duration={7} />
        <Flower className="absolute right-6 top-16 size-16 text-primary opacity-40" delay={1} />
        <Flower className="absolute bottom-24 left-6 size-14 text-primary opacity-35" delay={3} />
      </Decor>
      <Petals />
      <p className="pl-[.35em] tracking-[.35em] text-sm uppercase text-muted">Thiệp mời</p>
      <Monogram size={170} />
      <h1 className="font-script text-5xl leading-tight text-primary">
        <span className="block whitespace-nowrap">{wedding.bride.name}</span>
        <span className="block text-3xl text-muted">&amp;</span>
        <span className="block whitespace-nowrap">{wedding.groom.name}</span>
      </h1>
      <button
        onClick={open}
        className="floaty mt-4 min-h-12 rounded-full border border-primary bg-primary px-9 py-3 text-lg tracking-widest text-paper shadow-lg shadow-primary/20 active:scale-95"
      >
        Mở thiệp
      </button>
    </div>
  );
}
