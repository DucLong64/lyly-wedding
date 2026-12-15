import { useState } from "react";
import { wedding } from "../config/wedding";
import { Corners } from "./Decor";
import { useReveal } from "../lib/useReveal";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback cho trình duyệt/webview (Zalo, Messenger) chặn Clipboard API
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

export function QrGift() {
  const g = wedding.gift;
  const ref = useReveal<HTMLElement>();
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  if (!g.enabled) return null;

  const copy = async () => {
    setState((await copyText(g.accountNumber)) ? "ok" : "fail");
    setTimeout(() => setState("idle"), 2000);
  };

  return (
    <section ref={ref} className="reveal relative isolate overflow-hidden px-6 py-16 text-center">
      <Corners flip />
      <h2 className="font-script text-4xl text-primary">Mừng cưới</h2>
      <p className="mx-auto mt-2 max-w-xs text-muted italic">Sự hiện diện của bạn là niềm vui lớn nhất. Nếu muốn gửi lời chúc qua quà mừng, bạn có thể quét mã dưới đây.</p>
      <img src={g.qrImage} alt={`Mã QR chuyển khoản mừng cưới tới ${g.accountName}`} width={600} height={600}
        loading="lazy" decoding="async" className="mx-auto mt-6 w-64 rounded-xl border border-sky/60 bg-white p-2" />
      <p className="mt-4 text-muted">{g.bank}</p>
      <p className="font-bold">{g.accountName}</p>
      <p className="text-2xl tracking-widest">{g.accountNumber}</p>
      <button onClick={copy} className="mt-3 min-h-11 rounded-full border border-primary px-6 py-2 text-primary active:scale-95">
        {state === "ok" ? "Đã sao chép ✓" : state === "fail" ? "Không sao chép được" : "Sao chép số tài khoản"}
      </button>
      <span aria-live="polite" className="sr-only">{state === "ok" ? "Đã sao chép số tài khoản" : ""}</span>
    </section>
  );
}
