"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient, type User } from "@supabase/supabase-js";

type Membership = { id: string; plan_months: number; amount_mnt: number; status: string; created_at: string; starts_at: string; expires_at: string };
const PLANS = [{ months: 1, amount: 8900 }, { months: 2, amount: 15900 }, { months: 3, amount: 21900 }, { months: 6, amount: 35900 }];

export default function MembershipPage() {
  const supabase = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    return url && key ? createClient(url, key) : null;
  }, []);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [months, setMonths] = useState(1);
  const [paymentCode, setPaymentCode] = useState("");
  const [active, setActive] = useState<Membership | null>(null);
  const [history, setHistory] = useState<Membership[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async (token: string) => {
    const response = await fetch("/api/membership", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Мэдээлэл авахад алдаа гарлаа.");
    setPaymentCode(data.paymentCode || ""); setActive(data.active || null); setHistory(data.history || []);
  }, []);

  useEffect(() => {
    let alive = true;
    async function init() {
      if (!supabase) { setError("Supabase тохиргоо олдсонгүй."); setLoading(false); return; }
      const { data } = await supabase.auth.getSession();
      if (!alive) return;
      setUser(data.session?.user || null);
      if (data.session?.access_token) {
        try { await load(data.session.access_token); } catch (e) { setError(e instanceof Error ? e.message : "Алдаа гарлаа."); }
      }
      if (alive) setLoading(false);
    }
    void init();
    const listener = supabase?.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      if (session?.access_token) void load(session.access_token).catch(e => setError(e.message));
      else { setPaymentCode(""); setActive(null); setHistory([]); }
    });
    return () => { alive = false; listener?.data.subscription.unsubscribe(); };
  }, [supabase, load]);

  const selected = PLANS.find(x => x.months === months)!;
  if (loading) return <main className="page"><div className="panel">Уншиж байна...</div><style jsx>{styles}</style></main>;
  if (!user) return <main className="page"><div className="panel"><h1>KINOplus гишүүнчлэл</h1><p>Хувийн төлбөрийн кодоо авахын тулд эхлээд бүртгүүлж нэвтэрнэ үү.</p><a className="button" href="/">Нүүр хуудас руу буцах</a></div><style jsx>{styles}</style></main>;

  return <main className="page">
    <header><a href="/" className="logo">KINO<span>plus</span></a><a href="/">← Сайт руу буцах</a></header>
    <section className="intro"><span>PREMIUM MEMBERSHIP</span><h1>Таны хувийн төлбөрийн код</h1><p>Энэ код таны бүртгэлтэй холбогдсон бөгөөд үргэлж ижил байна.</p></section>
    <section className="code-panel"><small>ТАНЫ БАЙНГЫН ГҮЙЛГЭЭНИЙ УТГЫН КОД</small><strong>{paymentCode || "Код үүсгэж байна..."}</strong><button type="button" onClick={() => { void navigator.clipboard.writeText(paymentCode); }}>Код хуулах</button><p>Банкны шилжүүлгийн гүйлгээний утга хэсэгт энэ кодыг яг хэвээр нь бичнэ үү.</p></section>
    {active ? <section className="notice success"><strong>Таны гишүүнчлэл идэвхтэй байна.</strong><p>{active.plan_months} сарын багц · Дуусах хугацаа: {new Date(active.expires_at).toLocaleDateString("mn-MN")}</p></section> : <section className="notice">Төлбөр баталгаажаагүй байна. Банкны гүйлгээ админд баталгаажсаны дараа эрх нээгдэнэ.</section>}
    <h2 className="choose">Гишүүнчлэлийн багцаа сонгоно уу</h2>
    <div className="grid">{PLANS.map(plan => <button type="button" key={plan.months} className={`plan ${months === plan.months ? "chosen" : ""}`} onClick={() => setMonths(plan.months)}><strong>{plan.months} сар</strong><b>{plan.amount.toLocaleString("mn-MN")}₮</b><small>Бүх кино, цуврал үзэх эрх</small></button>)}</div>
    <section className="panel"><h2>Төлбөр шилжүүлэх данс</h2><div className="bank"><span>Банк</span><strong>Хаан банк</strong></div><div className="bank"><span>Дансны дугаар</span><strong>5753833698</strong></div><div className="bank"><span>Данс эзэмшигч</span><strong>Баатар Амартүвшин</strong></div><div className="amount">Шилжүүлэх дүн <b>{selected.amount.toLocaleString("mn-MN")}₮</b></div><div className="transfer"><b>Гүйлгээний утга:</b><strong>{paymentCode}</strong><p>Зөвхөн өөрийн хувийн кодоо бичнэ үү. Кодоо бусдад бүү дамжуулаарай.</p></div>{error && <p className="error">{error}</p>}</section>
    <section className="panel"><h2>Гишүүнчлэлийн түүх</h2>{history.length ? history.map(item => <div className="history" key={item.id}><span>{item.plan_months} сар · {item.amount_mnt.toLocaleString("mn-MN")}₮</span><strong>{new Date(item.expires_at) > new Date() ? "Идэвхтэй" : "Дууссан"}</strong><small>{new Date(item.created_at).toLocaleString("mn-MN")}</small></div>) : <p>Одоогоор идэвхжүүлсэн багц байхгүй.</p>}</section>
    <footer>© 2027 KINOplus</footer><style jsx>{styles}</style>
  </main>;
}

const styles = `
.page{min-height:100vh;background:#080a10;color:#f4f1e9;padding:25px max(18px,calc((100% - 920px)/2));font-family:Arial,sans-serif}header{display:flex;justify-content:space-between;align-items:center;margin-bottom:55px}header a{color:#c9ad70;text-decoration:none;font-size:13px}.logo{font-size:30px;font-weight:900;font-style:italic;color:#fff}.logo span{color:#dfbd70}.intro{margin-bottom:25px}.intro span{font-size:10px;letter-spacing:3px;color:#c9ad70}.intro h1{font-size:clamp(27px,5vw,42px);margin:10px 0}.intro p,.panel p{color:#9ba3b1;font-size:13px;line-height:1.6}.code-panel,.panel,.notice{border:1px solid #293142;border-radius:10px;background:#121722;color:#eee}.code-panel{padding:24px;text-align:center;border-color:#b89955}.code-panel small{display:block;color:#c9ad70;letter-spacing:1.5px;font-size:10px}.code-panel strong{display:block;margin:15px 0;color:#f0d994;font-size:clamp(27px,6vw,40px);letter-spacing:2px}.code-panel button{border:1px solid #b89955;border-radius:6px;padding:9px 16px;background:transparent;color:#f0d994;cursor:pointer}.code-panel p{color:#aab1be;font-size:12px}.notice{padding:16px 20px;margin:15px 0;color:#e8d39b;font-size:13px}.notice p{margin:7px 0 0;color:#aeb5c0}.success{border-color:#4c9669;color:#a9e0b8}.choose{font-size:17px;margin-top:28px}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:18px 0}.plan{padding:20px 12px;text-align:left;cursor:pointer;border:1px solid #293142;border-radius:10px;background:#121722;color:#eee}.plan strong,.plan b,.plan small{display:block}.plan strong{font-size:14px}.plan b{font-size:22px;color:#e5ca86;margin:12px 0}.plan small{color:#929aaa;font-size:10px;line-height:1.5}.plan.chosen{border-color:#d5b66e;box-shadow:0 0 0 2px #d5b66e22}.panel{padding:24px;margin:16px 0}.panel h2{font-size:18px;margin:0 0 18px}.bank{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid #252e3d;font-size:13px}.bank span{color:#929aaa}.bank strong{color:#f1dfae;text-align:right}.amount{display:flex;justify-content:space-between;align-items:center;margin:20px 0;padding:15px;background:#0b101a;border-radius:7px;font-size:13px}.amount b{font-size:22px;color:#e5ca86}.transfer{padding:15px;background:#0b101a;border:1px dashed #b89955;border-radius:7px}.transfer strong{display:block;margin:10px 0;color:#f0d994;font-size:23px;letter-spacing:2px}.transfer p{margin:0}.error{color:#ff9b9b;font-size:12px}.history{display:grid;grid-template-columns:1fr auto;gap:6px;padding:12px 0;border-bottom:1px solid #252e3d;font-size:12px}.history strong{color:#e5ca86}.history small{grid-column:1/-1;color:#8e97a5}footer{text-align:center;padding:25px;color:#687181;font-size:11px}@media(max-width:650px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.panel{padding:17px}.page{padding:18px 14px}header{margin-bottom:35px}}
`;
