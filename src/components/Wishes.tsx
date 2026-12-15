import { useEffect, useState, type FormEvent } from "react";
import { wishSchema, LIMITS, type WishItem } from "../lib/validate";
import { getWishes, postWish, errorMessage } from "../lib/api";
import { Turnstile } from "./Turnstile";
import { Field, Honeypot, btnCls, inputCls, fieldErrors } from "./formBits";

const fmt = (s: number) => new Date(s * 1000).toLocaleDateString("vi-VN");

export default function Wishes({ to }: { to: string }) {
  const [items, setItems] = useState<WishItem[]>([]);
  const [next, setNext] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState(false);

  const [name, setName] = useState(to);
  const [message, setMessage] = useState("");
  const [hp, setHp] = useState("");
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const load = async (before?: number | null) => {
    setLoading(true); setLoadErr(false);
    try {
      const p = await getWishes(before);
      setItems((cur) => {
        const seen = new Set(cur.map((i) => i.id));
        return [...cur, ...p.items.filter((i) => !seen.has(i.id))];
      });
      setNext(p.next);
    } catch { setLoadErr(true); } finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = wishSchema.safeParse({ name, message, website: hp, token });
    if (!parsed.success) return setErrs(fieldErrors(parsed.error.issues));
    setErrs({}); setMsg(""); setBusy(true);
    try {
      const r = await postWish(parsed.data);
      if (r.item) setItems((cur) => [r.item!, ...cur]);
      setMessage(""); setMsg("Cảm ơn lời chúc của bạn ♥");
    } catch (err) {
      setMsg(errorMessage(err));
    } finally {
      setToken(""); setResetKey((k) => k + 1); setBusy(false);
    }
  };

  return (
    <section className="px-6 py-16">
      <h2 className="text-center font-script text-4xl text-primary">Sổ lưu bút</h2>
      <form onSubmit={submit} noValidate className="relative mx-auto mt-8 grid max-w-md gap-4">
        <Honeypot value={hp} onChange={setHp} />
        <Field label="Tên của bạn" error={errs.name}>
          <input className={inputCls} value={name} maxLength={LIMITS.name} autoComplete="name" onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Lời chúc" error={errs.message}>
          <textarea rows={4} className={inputCls} value={message} maxLength={LIMITS.message} onChange={(e) => setMessage(e.target.value)} />
          <span className="mt-1 block text-right text-xs text-muted">{message.length}/{LIMITS.message}</span>
        </Field>
        <Turnstile onToken={setToken} resetKey={resetKey} />
        {errs.token && <p role="alert" className="text-center text-sm text-red-700">{errs.token}</p>}
        {msg && <p role="status" className="text-center text-primary">{msg}</p>}
        <button className={btnCls} disabled={busy}>{busy ? "Đang gửi…" : "Gửi lời chúc"}</button>
      </form>

      <ul className="mx-auto mt-10 grid max-w-md gap-4">
        {items.map((w) => (
          <li key={w.id} className="rounded-2xl border border-sky/60 bg-paper p-4">
            <p className="whitespace-pre-wrap break-words">{w.message}</p>
            <p className="mt-2 text-sm text-muted">— <b className="text-ink">{w.name}</b> · {fmt(w.created_at)}</p>
          </li>
        ))}
        {!loading && !items.length && !loadErr && <li className="text-center text-muted italic">Hãy là người đầu tiên gửi lời chúc!</li>}
      </ul>
      <div className="mt-6 text-center">
        {loadErr && <button onClick={() => load(next)} className="text-primary underline">Không tải được, thử lại</button>}
        {next && !loadErr && <button disabled={loading} onClick={() => load(next)} className="min-h-11 rounded-full border border-primary px-6 py-2 text-primary">{loading ? "Đang tải…" : "Xem thêm"}</button>}
      </div>
    </section>
  );
}
