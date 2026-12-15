import { useCallback, useEffect, useRef, useState } from "react";

/** Audio tạo trễ, preload="none": không tốn băng thông 4G cho tới khi khách bấm "Mở thiệp". */
export function useMusic(src: string) {
  const ref = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(true);

  const get = useCallback(() => {
    if (!ref.current) {
      const a = new Audio();
      a.loop = true;
      a.preload = "none";
      a.src = src;
      a.addEventListener("play", () => setPlaying(true));
      a.addEventListener("pause", () => setPlaying(false));
      a.addEventListener("error", () => { setAvailable(false); setPlaying(false); });
      ref.current = a;
    }
    return ref.current;
  }, [src]);

  const play = useCallback(() => { get().play().catch(() => setPlaying(false)); }, [get]);
  const toggle = useCallback(() => {
    const a = get();
    if (a.paused) play(); else a.pause();
  }, [get, play]);

  useEffect(() => () => { ref.current?.pause(); }, []);
  return { playing, available, play, toggle };
}
