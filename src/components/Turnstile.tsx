import { useEffect, useRef } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, o: Record<string, unknown>) => string;
      reset: (id?: string) => void;
      remove: (id?: string) => void;
    };
  }
}

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;
let scriptPromise: Promise<void> | null = null;
const loadScript = () =>
  (scriptPromise ??= new Promise<void>((res, rej) => {
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = () => res();
    s.onerror = () => { scriptPromise = null; rej(new Error("turnstile")); };
    document.head.appendChild(s);
  }));

/** Chỉ nạp script + render khi khối nằm gần viewport (tiết kiệm 4G). `resetKey` đổi → widget reset. */
export function Turnstile({ onToken, resetKey }: { onToken: (t: string) => void; resetKey: number }) {
  const box = useRef<HTMLDivElement>(null);
  const id = useRef<string | undefined>(undefined);
  const cb = useRef(onToken);
  cb.current = onToken;

  useEffect(() => {
    const el = box.current;
    if (!el || !SITE_KEY) return;
    let dead = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      loadScript().then(() => {
        if (dead || !window.turnstile) return;
        id.current = window.turnstile.render(el, {
          sitekey: SITE_KEY,
          language: "vi",
          callback: (t: string) => cb.current(t),
          "expired-callback": () => cb.current(""),
          "error-callback": () => cb.current(""),
        });
      }).catch(() => {});
    }, { rootMargin: "300px" });
    io.observe(el);
    return () => { dead = true; io.disconnect(); if (id.current) window.turnstile?.remove(id.current); };
  }, []);

  useEffect(() => { if (resetKey && id.current) window.turnstile?.reset(id.current); }, [resetKey]);

  if (!SITE_KEY) return <p className="text-sm text-red-700">Thiếu VITE_TURNSTILE_SITE_KEY</p>;
  return <div ref={box} className="flex min-h-[65px] justify-center" />;
}
