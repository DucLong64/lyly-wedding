import { useCallback, useEffect, useRef, useState } from "react";
import manifest from "../config/gallery.generated.json";
import { useReveal } from "../lib/useReveal";

type Photo = (typeof manifest)[number];
const srcset = (p: Photo) => p.widths.map((w) => `/gallery/${p.name}-${w}.webp ${w}w`).join(", ");
const biggest = (p: Photo) => `/gallery/${p.name}-${p.widths[p.widths.length - 1]}.webp`;

function Lightbox({ index, onClose, onNav }: { index: number; onClose: () => void; onNav: (d: number) => void }) {
  const p = manifest[index];
  const touchX = useRef<number | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNav(1);
      if (e.key === "ArrowLeft") onNav(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.classList.add("locked");
    closeBtn.current?.focus();
    return () => { document.removeEventListener("keydown", onKey); document.body.classList.remove("locked"); };
  }, [onClose, onNav]);

  return (
    <div role="dialog" aria-modal="true" aria-label="Xem ảnh" className="fixed inset-0 z-50 flex items-center justify-center bg-black/95"
      onClick={onClose}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) onNav(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}>
      <img key={p.name} src={biggest(p)} srcSet={srcset(p)} sizes="100vw" alt={`Ảnh cưới ${index + 1}/${manifest.length}`}
        className="max-h-[88svh] max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
      <button ref={closeBtn} onClick={onClose} aria-label="Đóng" className="absolute right-3 top-3 size-12 text-3xl text-white">×</button>
      <button onClick={(e) => { e.stopPropagation(); onNav(-1); }} aria-label="Ảnh trước" className="absolute left-1 top-1/2 size-12 -translate-y-1/2 text-4xl text-white">‹</button>
      <button onClick={(e) => { e.stopPropagation(); onNav(1); }} aria-label="Ảnh sau" className="absolute right-1 top-1/2 size-12 -translate-y-1/2 text-4xl text-white">›</button>
      <p className="absolute bottom-4 text-sm text-white/80">{index + 1} / {manifest.length}</p>
    </div>
  );
}

export default function Gallery() {
  const [open, setOpen] = useState<number | null>(null);
  const ref = useReveal<HTMLElement>();
  const nav = useCallback((d: number) => setOpen((i) => (i == null ? i : (i + d + manifest.length) % manifest.length)), []);
  const close = useCallback(() => setOpen(null), []);
  if (!manifest.length) return null;

  return (
    <section ref={ref} className="reveal px-4 py-16">
      <h2 className="text-center font-script text-4xl text-primary">Khoảnh khắc</h2>
      <div className="mx-auto mt-8 max-w-md columns-2 gap-3">
        {manifest.map((p, i) => (
          <button key={p.name} onClick={() => setOpen(i)} aria-label={`Phóng to ảnh ${i + 1}`}
            className="mb-3 block w-full overflow-hidden rounded-lg bg-cover" style={{ backgroundImage: `url(${p.lqip})`, aspectRatio: String(p.ratio) }}>
            <img src={`/gallery/${p.name}-${p.widths[0]}.webp`} srcSet={srcset(p)} sizes="(max-width: 448px) 50vw, 224px"
              alt={`Ảnh cưới ${i + 1}`} loading="lazy" decoding="async" className="size-full object-cover" />
          </button>
        ))}
      </div>
      {open != null && <Lightbox index={open} onClose={close} onNav={nav} />}
    </section>
  );
}
