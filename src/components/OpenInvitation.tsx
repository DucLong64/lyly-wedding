import { useEffect, useState } from "react";
import { wedding } from "../config/wedding";
import { Monogram } from "./Monogram";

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
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-mist px-6 text-center transition-all duration-700 ${closing ? "pointer-events-none -translate-y-6 opacity-0" : ""}`}
      onTransitionEnd={() => closing && onDone()}
    >
      <p className="tracking-[.35em] text-sm uppercase text-muted">Thiệp mời</p>
      <Monogram size={170} />
      <h1 className="font-script text-5xl leading-tight text-primary">
        {wedding.bride.name}
        <span className="mx-2 text-3xl text-sky">&amp;</span>
        {wedding.groom.name}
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
