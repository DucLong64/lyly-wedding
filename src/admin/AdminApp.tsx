import { useCallback, useEffect, useState } from "react";

const KEY = "admin_token"; // sessionStorage: mất khi đóng tab
interface Summary {
  rsvp: { responses: number; attendingResponses: number; declined: number; guests: number; guestsBride: number; guestsGroom: number };
  wishes: { total: number; hidden: number };
}
interface Rsvp { id: number; name: string; guests: number; side: string; attending: number; note: string | null; created_at: number }
interface Wish { id: number; name: string; message: string; hidden: number; created_at: number }

class Unauthorized extends Error {}

async function api<T>(token: string, path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(`/api/admin${path}`, { ...init, headers: { ...init?.headers, Authorization: `Bearer ${token}`, "Content-Type": "application/json" } });
  if (r.status === 401) throw new Unauthorized();
  if (r.status === 503) throw new Error("Admin chưa được cấu hình (thiếu ADMIN_TOKEN).");
  if (!r.ok) throw new Error(`Lỗi ${r.status}`);
  return r.json() as Promise<T>;
}

async function download(token: string, path: string, filename: string) {
  const r = await fetch(`/api/admin${path}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok) throw new Error(`Lỗi ${r.status}`);
  const url = URL.createObjectURL(await r.blob());
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

const fmt = (s: number) => new Date(s * 1000).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
const btn = "min-h-11 rounded-lg border border-primary px-4 py-2 text-primary disabled:opacity-50";

function Login({ onLogin, error }: { onLogin: (t: string) => void; error: string }) {
  const [t, setT] = useState("");
  return (
    <form className="mx-auto mt-24 grid max-w-sm gap-4 px-6" onSubmit={(e) => { e.preventDefault(); onLogin(t.trim()); }}>
      <h1 className="text-2xl font-bold">Quản trị thiệp</h1>
      <input type="password" autoComplete="current-password" value={t} onChange={(e) => setT(e.target.value)} placeholder="Admin token"
        className="rounded-lg border border-sky px-4 py-3" />
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button className="min-h-12 rounded-lg bg-primary px-4 py-3 text-paper">Đăng nhập</button>
    </form>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-sky/60 bg-paper p-4 text-center">
      <p className="text-3xl font-bold text-primary">{value}</p>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

function Dashboard({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [tab, setTab] = useState<"rsvp" | "wishes">("rsvp");
  const [sum, setSum] = useState<Summary | null>(null);
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [err, setErr] = useState("");

  const fail = useCallback((e: unknown) => { if (e instanceof Unauthorized) onLogout(); else setErr(e instanceof Error ? e.message : "Lỗi"); }, [onLogout]);

  const load = useCallback(async () => {
    setErr("");
    try {
      const [s, r, w] = await Promise.all([
        api<Summary>(token, "/summary"),
        api<{ items: Rsvp[] }>(token, "/rsvps"),
        api<{ items: Wish[] }>(token, "/wishes"),
      ]);
      setSum(s); setRsvps(r.items); setWishes(w.items);
    } catch (e) { fail(e); }
  }, [token, fail]);
  useEffect(() => { void load(); }, [load]);

  const toggle = async (w: Wish) => {
    const hidden = !w.hidden;
    try {
      await api(token, `/wishes/${w.id}`, { method: "PATCH", body: JSON.stringify({ hidden }) });
      setWishes((cur) => cur.map((x) => (x.id === w.id ? { ...x, hidden: hidden ? 1 : 0 } : x)));
      setSum((s) => (s ? { ...s, wishes: { ...s.wishes, hidden: s.wishes.hidden + (hidden ? 1 : -1) } } : s));
    } catch (e) { fail(e); }
  };
  const exp = (p: string, f: string) => download(token, p, f).catch(fail);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Quản trị thiệp</h1>
        <div className="flex gap-2"><button className={btn} onClick={load}>Làm mới</button><button className={btn} onClick={onLogout}>Thoát</button></div>
      </div>
      {err && <p role="alert" className="mt-3 text-red-700">{err}</p>}
      {sum && (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Stat label="Tổng khách tham dự" value={sum.rsvp.guests} />
          <Stat label="Khách nhà gái" value={sum.rsvp.guestsBride} />
          <Stat label="Khách nhà trai" value={sum.rsvp.guestsGroom} />
          <Stat label="Lượt xác nhận" value={sum.rsvp.responses} />
          <Stat label="Vắng mặt" value={sum.rsvp.declined} />
          <Stat label="Lời chúc" value={sum.wishes.total} />
        </div>
      )}
      {sum && <p className="mt-2 text-sm text-muted">Đang ẩn {sum.wishes.hidden} lời chúc.</p>}

      <div className="mt-8 flex flex-wrap items-center gap-2" role="tablist">
        {(["rsvp", "wishes"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`min-h-11 rounded-lg px-4 py-2 ${tab === t ? "bg-primary text-paper" : "border border-sky"}`}>
            {t === "rsvp" ? `RSVP (${rsvps.length})` : `Lời chúc (${wishes.length})`}
          </button>
        ))}
        <button className={`${btn} ml-auto`} onClick={() => exp(tab === "rsvp" ? "/export/rsvps.csv" : "/export/wishes.csv", tab === "rsvp" ? "rsvps.csv" : "wishes.csv")}>Xuất CSV</button>
      </div>

      {tab === "rsvp" ? (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-base">
            <thead className="text-sm text-muted"><tr><th className="p-2">Tên</th><th className="p-2">Phía</th><th className="p-2">Tham dự</th><th className="p-2">Số người</th><th className="p-2">Ghi chú</th><th className="p-2">Lúc</th></tr></thead>
            <tbody>
              {rsvps.map((r) => (
                <tr key={r.id} className="border-t border-sky/50 align-top">
                  <td className="p-2 font-bold">{r.name}</td>
                  <td className="p-2">{r.side === "bride" ? "Nhà gái" : "Nhà trai"}</td>
                  <td className="p-2">{r.attending ? "Có" : "Không"}</td>
                  <td className="p-2">{r.guests}</td>
                  <td className="max-w-[16rem] break-words p-2">{r.note}</td>
                  <td className="whitespace-nowrap p-2 text-sm text-muted">{fmt(r.created_at)}</td>
                </tr>
              ))}
              {!rsvps.length && <tr><td colSpan={6} className="p-4 text-center text-muted">Chưa có xác nhận nào.</td></tr>}
            </tbody>
          </table>
        </div>
      ) : (
        <ul className="mt-4 grid gap-3">
          {wishes.map((w) => (
            <li key={w.id} className={`rounded-xl border p-4 ${w.hidden ? "border-dashed border-sky bg-mist/60 opacity-70" : "border-sky/60 bg-paper"}`}>
              <p className="whitespace-pre-wrap break-words">{w.message}</p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="text-sm text-muted"><b className="text-ink">{w.name}</b> · {fmt(w.created_at)}</p>
                <button className={btn} onClick={() => toggle(w)}>{w.hidden ? "Hiện lại" : "Ẩn"}</button>
              </div>
            </li>
          ))}
          {!wishes.length && <li className="p-4 text-center text-muted">Chưa có lời chúc nào.</li>}
        </ul>
      )}
    </div>
  );
}

export default function AdminApp() {
  const [token, setToken] = useState(() => sessionStorage.getItem(KEY) ?? "");
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Quản trị";
    const m = Object.assign(document.createElement("meta"), { name: "robots", content: "noindex, nofollow" });
    document.head.appendChild(m);
    return () => { m.remove(); };
  }, []);

  const logout = useCallback((msg = "") => { sessionStorage.removeItem(KEY); setToken(""); setError(msg); }, []);
  const login = async (t: string) => {
    if (!t) return;
    try {
      await api<Summary>(t, "/summary"); // kiểm tra token trước khi lưu
      sessionStorage.setItem(KEY, t); setError(""); setToken(t);
    } catch (e) { setError(e instanceof Unauthorized ? "Token không đúng." : e instanceof Error ? e.message : "Lỗi"); }
  };

  return token ? <Dashboard token={token} onLogout={() => logout("Phiên đã hết hạn hoặc token sai.")} /> : <Login onLogin={login} error={error} />;
}
