"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient, type User } from "@supabase/supabase-js";

type Membership = {
  id: string;
  plan_months: number;
  amount_mnt: number;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  expires_at: string | null;
};

const PLANS = [
  { months: 1, amount: 8900 },
  { months: 2, amount: 15900 },
  { months: 3, amount: 21900 },
  { months: 6, amount: 35900 },
];

export default function MembershipPage() {
  const supabase = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    return url && key ? createClient(url, key) : null;
  }, []);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [months, setMonths] = useState(1);
  const [receipt, setReceipt] = useState<File | null>(null);
  const [active, setActive] = useState<Membership | null>(null);
  const [pending, setPending] = useState<Membership | null>(null);
  const [history, setHistory] = useState<Membership[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadMembership(token: string) {
    const response = await fetch("/api/membership", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Гишүүнчлэлийн мэдээлэл авахад алдаа гарлаа.");
    setActive(data.active || null);
    setPending(data.pending || null);
    setHistory(Array.isArray(data.history) ? data.history : []);
  }

  useEffect(() => {
    let alive = true;
    async function init() {
      if (!supabase) { setError("Supabase тохиргоо олдсонгүй."); setLoading(false); return; }
      const { data } = await supabase.auth.getSession();
      if (!alive) return;
      const current = data.session?.user || null;
      setUser(current);
      if (data.session?.access_token) {
        try { await loadMembership(data.session.access_token); }
        catch (e) { setError(e instanceof Error ? e.message : "Мэдээлэл уншихад алдаа гарлаа."); }
      }
      setLoading(false);
    }
    void init();
    const listener = supabase?.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      if (session?.access_token) void loadMembership(session.access_token).catch(() => {});
    });
    return () => { alive = false; listener?.data.subscription.unsubscribe(); };
  }, [supabase]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setMessage("");
    if (!supabase || !receipt) { setError("Банкны шилжүүлгийн баримтын зургаа оруулна уу."); return; }
    if (!receipt.type.startsWith("image/") || receipt.size > 5 * 1024 * 1024) {
      setError("5MB-аас бага JPG, PNG эсвэл WebP зураг оруулна уу."); return;
    }
    setBusy(true);
    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Эхлээд нэвтэрнэ үү.");
      const form = new FormData();
      form.append("months", String(months));
      form.append("receipt", receipt);
      const response = await fetch("/api/membership", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Хүсэлт илгээхэд алдаа гарлаа.");
      setMessage("Төлбөрийн баримт амжилттай илгээгдлээ. Админ шалгаж баталгаажуулах хүртэл хүлээнэ үү.");
      setReceipt(null);
      await loadMembership(token);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Алдаа гарлаа.");
    } finally { setBusy(false); }
  }

  const selected = PLANS.find((x) => x.months === months)!;
  const statusText = (status: Membership["status"]) => status === "approved" ? "Баталгаажсан" : status === "pending" ? "Шалгаж байна" : "Татгалзсан";

  if (loading) return <main className="page"><div className="panel">Уншиж байна...</div><style jsx>{styles}</style></main>;
  if (!user) return <main className="page"><div className="panel"><h1>KINOplus гишүүнчлэл</h1><p>Гишүүнчлэлийн багц авахын тулд эхлээд бүртгүүлж нэвтэрнэ үү.</p><a className="button" href="/">Нүүр хуудас руу буцах</a></div><style jsx>{styles}</style></main>;

  return (
    <main className="page">
      <header><a href="/" className="logo">KINO<span>plus</span></a><a href="/">← Сайт руу буцах</a></header>
      <section className="intro"><span>PREMIUM MEMBERSHIP</span><h1>Гишүүнчлэлээ идэвхжүүлээрэй</h1><p>Багцаа сонгож, банкны шилжүүлгийн баримтаа илгээнэ үү.</p></section>
      {active && <section className="notice success"><strong>Таны гишүүнчлэл идэвхтэй байна.</strong><p>Дуусах хугацаа: {new Date(active.expires_at!).toLocaleString("mn-MN")}</p></section>}
      {pending && <section className="notice"><strong>Төлбөрийн хүсэлт шалгагдаж байна.</strong><p>{pending.plan_months} сарын багц · {pending.amount_mnt.toLocaleString("mn-MN")}₮</p>Админ баталгаажуулах хүртэл дахин хүсэлт илгээх шаардлагагүй.</section>}
      <div className="grid">
        {PLANS.map((plan) => <button type="button" key={plan.months} className={`plan ${months === plan.months ? "chosen" : ""}`} onClick={() => setMonths(plan.months)} disabled={!!pending}>
          <strong>{plan.months} сар</strong><b>{plan.amount.toLocaleString("mn-MN")}₮</b><small>Бүх кино, цуврал үзэх эрх</small>
        </button>)}
      </div>
      <section className="panel">
        <h2>Төлбөр шилжүүлэх данс</h2>
        <div className="bank"><span>Банк</span><strong>Хаан банк</strong></div>
        <div className="bank"><span>IBAN</span><strong>MN91000500</strong></div>
        <div className="bank"><span>Дансны дугаар</span><strong>5753833698</strong></div>
        <div className="bank"><span>Данс эзэмшигч</span><strong>Баатар Амартүвшин</strong></div>
        <div className="amount">Шилжүүлэх дүн <b>{selected.amount.toLocaleString("mn-MN")}₮</b></div>
        <form onSubmit={submit}>
          <label>Гүйлгээний баримтын зураг (5MB хүртэл)
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setReceipt(e.target.files?.[0] || null)} disabled={!!pending} />
          </label>
          {receipt && <p className="file">Сонгосон файл: {receipt.name}</p>}
          {error && <p className="error">{error}</p>}
          {message && <p className="successText">{message}</p>}
          <button className="button" type="submit" disabled={busy || !!pending}>{busy ? "Илгээж байна..." : "Төлбөрийн баримт илгээх"}</button>
        </form>
      </section>
      <section className="panel"><h2>Өмнөх хүсэлтүүд</h2>{history.length === 0 ? <p>Одоогоор хүсэлт илгээгээгүй байна.</p> : history.map((item) => <div className="history" key={item.id}><span>{item.plan_months} сар · {item.amount_mnt.toLocaleString("mn-MN")}₮</span><strong>{statusText(item.status)}</strong><small>{new Date(item.created_at).toLocaleString("mn-MN")}</small></div>)}</section>
      <footer>© 2027 KINOplus</footer>
      <style jsx>{styles}</style>
    </main>
  );
}

const styles = `
.page{min-height:100vh;background:#080a10;color:#f4f1e9;padding:25px max(18px,calc((100% - 920px)/2));font-family:Arial,sans-serif}header{display:flex;justify-content:space-between;align-items:center;margin-bottom:55px}header a{color:#c9ad70;text-decoration:none;font-size:13px}.logo{font-size:30px;font-weight:900;font-style:italic;color:#fff}.logo span{color:#dfbd70}.intro{margin-bottom:28px}.intro span{font-size:10px;letter-spacing:3px;color:#c9ad70}.intro h1{font-size:clamp(27px,5vw,42px);margin:10px 0}.intro p,.panel p{color:#9ba3b1;font-size:13px;line-height:1.6}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:22px 0}.plan,.panel,.notice{border:1px solid #293142;border-radius:10px;background:#121722;color:#eee}.plan{padding:20px 12px;text-align:left;cursor:pointer}.plan strong,.plan b,.plan small{display:block}.plan strong{font-size:14px}.plan b{font-size:22px;color:#e5ca86;margin:12px 0}.plan small{color:#929aaa;font-size:10px;line-height:1.5}.plan.chosen{border-color:#d5b66e;box-shadow:0 0 0 2px #d5b66e22}.panel{padding:24px;margin:16px 0}.panel h2{font-size:18px;margin:0 0 18px}.bank{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid #252e3d;font-size:13px}.bank span{color:#929aaa}.bank strong{color:#f1dfae;text-align:right}.amount{display:flex;justify-content:space-between;align-items:center;margin:20px 0;padding:15px;background:#0b101a;border-radius:7px;font-size:13px}.amount b{font-size:22px;color:#e5ca86}.panel label{display:block;color:#c5cad3;font-size:12px;font-weight:700}.panel input{display:block;margin-top:10px;width:100%;padding:12px;border:1px solid #30394a;border-radius:6px;background:#0b101a;color:#eee}.button{display:inline-block;width:100%;margin-top:16px;padding:14px;border:0;border-radius:6px;background:linear-gradient(135deg,#f0d994,#c49b4c);color:#17140d;font-weight:800;text-align:center;text-decoration:none;cursor:pointer}.button:disabled{opacity:.55;cursor:not-allowed}.notice{padding:16px 20px;margin:15px 0;border-color:#a7894b;color:#e8d39b;font-size:13px}.notice p{margin:7px 0 0;color:#aeb5c0}.success{border-color:#4c9669;color:#a9e0b8}.error{color:#ff9b9b;font-size:12px}.successText{color:#9cdbad;font-size:12px}.file{font-size:11px;color:#aeb5c0}.history{display:grid;grid-template-columns:1fr auto;gap:6px;padding:12px 0;border-bottom:1px solid #252e3d;font-size:12px}.history strong{color:#e5ca86}.history small{grid-column:1/-1;color:#8e97a5}footer{text-align:center;padding:25px;color:#687181;font-size:11px}@media(max-width:650px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.panel{padding:17px}.page{padding:18px 14px}header{margin-bottom:35px}}
`;
