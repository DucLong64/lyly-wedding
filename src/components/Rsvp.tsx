import { useState, type FormEvent } from "react";
import { rsvpSchema, LIMITS } from "../lib/validate";
import { postRsvp, errorMessage } from "../lib/api";
import type { Side } from "../lib/query";
import { Turnstile } from "./Turnstile";
import { Field, Honeypot, btnCls, inputCls, fieldErrors } from "./formBits";

export default function Rsvp({ side, to }: { side: Side; to: string }) {
  const [name, setName] = useState(to);
  const [sd, setSd] = useState<Side>(side);
  const [attending, setAttending] = useState(true);
  const [guests, setGuests] = useState(1);
  const [note, setNote] = useState("");
  const [hp, setHp] = useState("");
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = rsvpSchema.safeParse({ name, side: sd, attending, guests: attending ? guests : 0, note: note || undefined, website: hp, token });
    if (!parsed.success) return setErrs(fieldErrors(parsed.error.issues));
    setErrs({}); setMsg(""); setBusy(true);
    try {
      await postRsvp(parsed.data);
      setDone(true);
    } catch (err) {
      setMsg(errorMessage(err));
      setToken(""); setResetKey((k) => k + 1); // token Turnstile dùng một lần
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <section className="px-6 py-16 text-center">
        <h2 className="font-script text-4xl text-primary">Cảm ơn bạn!</h2>
        <p className="mt-2 text-muted">{attending ? "Chúng mình đã nhận được xác nhận và rất mong gặp bạn." : "Chúng mình đã nhận được phản hồi của bạn. Rất tiếc không có bạn, hẹn gặp dịp khác nhé!"}</p>
      </section>
    );
  }

  return (
    <section id="rsvp" className="bg-mist px-6 py-16">
      <h2 className="text-center font-script text-4xl text-primary">Xác nhận tham dự</h2>
      <form onSubmit={submit} noValidate className="relative mx-auto mt-8 grid max-w-md gap-4">
        <Honeypot value={hp} onChange={setHp} />
        <Field label="Họ và tên" error={errs.name}>
          <input className={inputCls} value={name} maxLength={LIMITS.name} autoComplete="name" onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Bạn là khách của" error={errs.side}>
          <select className={inputCls} value={sd} onChange={(e) => setSd(e.target.value as Side)}>
            <option value="bride">Nhà gái</option>
            <option value="groom">Nhà trai</option>
          </select>
        </Field>
        <fieldset className="grid grid-cols-2 gap-3">
          <legend className="mb-1 text-sm uppercase tracking-widest text-muted">Bạn sẽ</legend>
          {[{ v: true, t: "Tham dự" }, { v: false, t: "Rất tiếc, vắng mặt" }].map((o) => (
            <label key={String(o.v)} className={`min-h-12 cursor-pointer rounded-xl border px-3 py-3 text-center ${attending === o.v ? "border-primary bg-primary text-paper" : "border-sky bg-paper"}`}>
              <input type="radio" name="attending" className="sr-only" checked={attending === o.v} onChange={() => setAttending(o.v)} />
              {o.t}
            </label>
          ))}
        </fieldset>
        {attending && (
          <Field label={`Số người tham dự (tối đa ${LIMITS.maxGuests})`} error={errs.guests}>
            <input type="number" inputMode="numeric" min={1} max={LIMITS.maxGuests} className={inputCls} value={guests}
              onChange={(e) => setGuests(Math.trunc(Number(e.target.value)) || 0)} />
          </Field>
        )}
        <Field label="Ghi chú (không bắt buộc)" error={errs.note}>
          <textarea rows={3} className={inputCls} value={note} maxLength={LIMITS.note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        <Turnstile onToken={setToken} resetKey={resetKey} />
        {errs.token && <p role="alert" className="text-center text-sm text-red-700">{errs.token}</p>}
        {msg && <p role="alert" className="text-center text-red-700">{msg}</p>}
        <button className={btnCls} disabled={busy}>{busy ? "Đang gửi…" : "Gửi xác nhận"}</button>
      </form>
    </section>
  );
}
