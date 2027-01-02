"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient, type User } from "@supabase/supabase-js";

type Episode = {
  id: string;
  seasonNumber: number;
  episodeNumber: number;
  title: string;
  videoId: string;
  abyssUrl?: string;
};

type Series = {
  title: string;
  year: number;
  genre: string;
  seasons: number;
  poster: string;
  description: string;
  status: string;
  mongolianAudio?: boolean;
  mongolianSubtitle?: boolean;
  episodes?: Episode[];
};
const SERIES_STORAGE_KEY = "kinoplus-series";
const seriesList: Series[] = [];

const categories = [
  { label: "Бүгд", value: "Бүгд" },
  { label: "Гэмт хэрэг", value: "Crime" },
  { label: "Уран зөгнөлт", value: "Fantasy" },
  { label: "Шинжлэх ухааны уран зөгнөлт", value: "Sci-Fi" },
  { label: "Нууцлаг", value: "Mystery" },
  { label: "Драм", value: "Drama" },
  { label: "Триллер", value: "Thriller" },
];

const genreLabels: Record<string, string> = {
  Crime: "Гэмт хэрэг",
  Fantasy: "Уран зөгнөлт",
  "Sci-Fi": "Шинжлэх ухааны уран зөгнөлт",
  Mystery: "Нууцлаг",
  Drama: "Драм",
  Thriller: "Триллер",
};

export default function SeriesPage() {
  const supabase = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey) return null;
    return createClient(url, anonKey);
  }, []);
  const [user, setUser] = useState<User | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authName, setAuthName] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authConfirm, setAuthConfirm] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setUser(data.session?.user ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [supabase]);

  async function submitAuth(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setAuthError(""); setAuthMessage("");
    if (!supabase) { setAuthError("Системийн тохиргоо дутуу байна. Админтай холбогдоно уу."); return; }
    if (authMode === "register" && authPassword !== authConfirm) { setAuthError("Нууц үг таарахгүй байна."); return; }
    if (authPassword.length < 8) { setAuthError("Нууц үг хамгийн багадаа 8 тэмдэгт байна."); return; }
    setAuthBusy(true);
    try {
      if (authMode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail.trim().toLowerCase(), password: authPassword,
          options: { data: { full_name: authName.trim(), phone: authPhone.trim() }, emailRedirectTo: `${window.location.origin}/` },
        });
        if (error) throw error;
        if (data.session) { setUser(data.user); setAuthMessage("Бүртгэл амжилттай. KINOplus-д тавтай морил!"); setTimeout(() => setAuthOpen(false), 900); }
        else { setAuthMessage("Бүртгэл үүслээ. Имэйлээр ирсэн холбоосоор баталгаажуулаарай."); setAuthMode("login"); }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: authEmail.trim().toLowerCase(), password: authPassword });
        if (error) throw error;
        setUser(data.user); setAuthMessage("Амжилттай нэвтэрлээ."); setTimeout(() => setAuthOpen(false), 700);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Алдаа гарлаа. Дахин оролдоно уу.";
      if (/invalid login credentials/i.test(message)) setAuthError("Имэйл эсвэл нууц үг буруу байна.");
      else if (/user already registered/i.test(message)) setAuthError("Энэ имэйлээр бүртгэл үүссэн байна. Нэвтэрч орно уу.");
      else setAuthError(message);
    } finally { setAuthBusy(false); }
  }

  async function signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setAuthError(error.message); else setUser(null);
  }

  async function openEpisode(episode: Episode) {
    if (!user || !supabase) {
      setAuthMode("register"); setAuthError(""); setAuthMessage("Цуврал үзэхийн тулд эхлээд бүртгүүлнэ үү."); setAuthOpen(true); return;
    }
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) { setAuthOpen(true); return; }
    const response = await fetch("/api/membership", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    const membership = await response.json();
    if (!response.ok || !membership.active) { window.location.href = "/membership"; return; }
    setSelectedEpisode(episode);
  }
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Бүгд");
  const [selectedSeries, setSelectedSeries] = useState<Series | null>(null);
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);
  const [playerSource, setPlayerSource] = useState<"bunny" | "abyss">("bunny");

  useEffect(() => {
    if (!selectedEpisode) return;
    setPlayerSource(selectedEpisode.videoId?.trim() ? "bunny" : "abyss");
  }, [selectedEpisode]);
  const [series, setSeries] = useState<Series[]>(seriesList);
  const [featured, setFeatured] = useState<Series | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadSeries() {
      try {
        const { data: sessionData } = supabase ? await supabase.auth.getSession() : { data: { session: null } };
        const response = await fetch("/api/content", { cache: "no-store", headers: sessionData.session?.access_token ? { Authorization: `Bearer ${sessionData.session.access_token}` } : {} });
        if (!response.ok) throw new Error(`API ${response.status}`);
        const data = await response.json();
        const shared = Array.isArray(data.series) ? data.series as Series[] : [];
        if (!cancelled) { setSeries(shared); setFeatured(shared[0] ?? null); }
        if (shared.length > 0) return;
      } catch (error) { console.error("Төвлөрсөн цувралын сан уншихад алдаа гарлаа:", error); }
      if (!cancelled) { setSeries([]); setFeatured(null); }
    }
    loadSeries();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (series.length === 0) {
      setFeatured(null);
      return;
    }

    if (!featured || !series.some((item) => item.title === featured.title)) {
      setFeatured(series[0]);
    }
  }, [series, featured]);
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
  return series.filter((item) => {
      const matchesSearch =
        String(item.title ?? "").toLowerCase().includes(term) ||
        (genreLabels[item.genre] || String(item.genre ?? "")).toLowerCase().includes(term) ||
        String(item.description ?? "").toLowerCase().includes(term) ||
        (item.episodes ?? []).some((episode) => String(episode.title ?? "").toLowerCase().includes(term)) ||
        String(item.year ?? "").includes(term);
      const matchesCategory =
        activeCategory === "Бүгд" || item.genre === activeCategory;
      return matchesSearch && matchesCategory;
    });
 }, [search, activeCategory, series]);

  return (
    <main className="series-site">
      <header className="series-header">
        <a href="/" className="series-logo">KINO<span>plus</span></a>
        <nav className="series-nav" aria-label="Үндсэн цэс">
          <a href="/">Нүүр</a>
          <a href="/#movies">Кинонууд</a>
          <a className="active" href="/series">Цувралууд</a>
          <a href="/membership">Гишүүнчлэл</a>
          <a href="/#about">Бидний тухай</a>
        </nav>
        <label className="series-search">
          <span aria-hidden="true">⌕</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Цуврал хайх..."
            aria-label="Цуврал хайх"
          />
        </label>
        <div className="account-area">
          {user ? (
            <button className="account-button" onClick={signOut} title="Системээс гарах">
              <span className="account-avatar">{(user.user_metadata?.full_name || user.email || "K").slice(0, 1).toUpperCase()}</span><span>Гарах</span>
            </button>
          ) : (
            <button className="account-button" onClick={() => { setAuthMode("login"); setAuthMessage(""); setAuthError(""); setAuthOpen(true); }}>Нэвтрэх</button>
          )}
        </div>
      </header>

      {featured ? (
      <section className="series-hero" style={{ "--series-bg": `url(${featured.poster})` } as React.CSSProperties}>
        <div className="series-hero-shade" />
        <div className="series-hero-copy">
          <div className="series-eyebrow"><i /> KINOPLUS SERIES COLLECTION</div>
          <p className="series-kicker">ОНЦЛОХ ЦУВРАЛ</p>
          <h1>{featured.title}</h1>
          <div className="series-meta">
            <span>{featured.year}</span><b /> <span>{genreLabels[featured.genre] || featured.genre}</span><b />
            <span>{featured.seasons} бүлэг</span>
          </div>
          <p className="series-description">{featured.description}</p>
          <div className="series-actions">
            <button className="series-primary" onClick={() => setSelectedSeries(featured)}>Дэлгэрэнгүй <span>↗</span></button>
            <a className="series-secondary" href="#all-series">Цувралууд үзэх <span>↓</span></a>
          </div>
        </div>
        <div className="series-feature-poster">
          <img src={featured.poster} alt={`${featured.title} постер`} />
        </div>
        <div className="series-hero-bottom"><span>ТАНЫ ДУРТАЙ ЦУВРАЛУУД</span><span>KINOPLUS</span></div>
      </section>
      ) : (
        <section className="series-empty-hero">
          <div className="series-eyebrow"><i /> KINOPLUS SERIES COLLECTION</div>
          <h1>Цувралын сан</h1>
          <p>Одоогоор цуврал нэмэгдээгүй байна.</p>
        </section>
      )}

      <section id="all-series" className="series-section">
        <div className="series-topline"><span>ТАНЫ СОНИРХОЛД</span><i /></div>
        <div className="series-heading">
          <div>
            <h2>Цувралын <em>сан</em></h2>
            <p>Дуртай цувралаа сонгон, шинэ ертөнцөөр аялаарай.</p>
          </div>
          <span className="series-count">{filtered.length} ЦУВРАЛ</span>
        </div>

        <div className="series-categories" aria-label="Цувралын төрлөөр шүүх">
          {categories.map((category) => (
            <button
              key={category.value}
              className={`series-chip ${activeCategory === category.value ? "selected" : ""}`}
              onClick={() => setActiveCategory(category.value)}
            >
              {category.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="series-empty">
            <span>⌕</span>
            <h3>Цуврал олдсонгүй</h3>
            <p>Өөр нэр эсвэл ангиллаар хайгаад үзээрэй.</p>
          </div>
        ) : (
          <div className="series-grid">
            {filtered.map((item, index) => (
              <article className="series-card" key={item.title}>
                <button
                  className="series-poster-button"
                  onClick={() => { setFeatured(item); setSelectedSeries(item); }}
                  aria-label={`${item.title} дэлгэрэнгүй`}
                >
                  <div className="series-poster">
                    <img src={item.poster} alt={item.title} loading="lazy" />
                    <span className="series-index">{String(index + 1).padStart(2, "0")}</span>
                    <div className="series-language-badges" aria-label="Хэлний сонголт">
                      {item.mongolianAudio && <span className="audio-badge">Хэл</span>}
                      {item.mongolianSubtitle && <span className="subtitle-badge">Хадмал</span>}
                    </div>
                    <span className="series-play">↗</span>
                  </div>
                </button>
                <div className="series-card-info">
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.year} <i>·</i> {genreLabels[item.genre] || item.genre}</p>
                    <small>{item.seasons} бүлэг</small>
                  </div>
                  <button className="series-more" onClick={() => setSelectedSeries(item)} aria-label={`${item.title} нээх`}>↗</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="series-footer">
        <a href="/" className="series-logo">KINO<span>plus</span></a>
        <p>© 2026 KINOplus. Бүх эрх хуулиар хамгаалагдсан.</p>
        <a href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>ДЭЭШ БУЦАХ ↑</a>
      </footer>

      {authOpen && (
        <div className="auth-overlay" onClick={() => !authBusy && setAuthOpen(false)}>
          <section className="auth-panel" onClick={(event) => event.stopPropagation()} aria-labelledby="auth-title">
            <button className="auth-close" type="button" onClick={() => setAuthOpen(false)} aria-label="Хаах">✕</button>
            <div className="auth-brand">KINO<span>plus</span></div>
            <p className="auth-kicker">ТАНЫ КИНО ЕРТӨНЦ</p>
            <h2 id="auth-title">{authMode === "register" ? "Шинээр бүртгүүлэх" : "Тавтай морил"}</h2>
            <p className="auth-subtitle">{authMode === "register" ? "Цөөн мэдээлэл бөглөөд бүртгэлээ үүсгээрэй." : "Бүртгэлээрээ нэвтэрч үргэлжлүүлээрэй."}</p>
            <div className="auth-tabs">
              <button type="button" className={authMode === "login" ? "active" : ""} onClick={() => { setAuthMode("login"); setAuthError(""); setAuthMessage(""); }}>Нэвтрэх</button>
              <button type="button" className={authMode === "register" ? "active" : ""} onClick={() => { setAuthMode("register"); setAuthError(""); setAuthMessage(""); }}>Бүртгүүлэх</button>
            </div>
            <form className="auth-form" onSubmit={submitAuth}>
              {authMode === "register" && <>
                <label>Таны нэр<input autoComplete="name" value={authName} onChange={(e) => setAuthName(e.target.value)} placeholder="Нэрээ оруулна уу" required /></label>
                <label>Утасны дугаар<input type="tel" autoComplete="tel" value={authPhone} onChange={(e) => setAuthPhone(e.target.value)} placeholder="9911 2233" required /></label>
              </>}
              <label>Имэйл хаяг<input type="email" autoComplete="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder="name@example.com" required /></label>
              <label>Нууц үг<input type="password" autoComplete={authMode === "register" ? "new-password" : "current-password"} value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} placeholder="8-аас дээш тэмдэгт" minLength={8} required /></label>
              {authMode === "register" && <label>Нууц үгээ давтах<input type="password" autoComplete="new-password" value={authConfirm} onChange={(e) => setAuthConfirm(e.target.value)} placeholder="Нууц үгээ дахин оруулна уу" minLength={8} required /></label>}
              {authError && <p className="auth-alert error">{authError}</p>}
              {authMessage && <p className="auth-alert success">{authMessage}</p>}
              <button className="auth-submit" type="submit" disabled={authBusy}>{authBusy ? "Түр хүлээнэ үү..." : authMode === "register" ? "Бүртгэл үүсгэх" : "Нэвтрэх"}</button>
            </form>
            <p className="auth-footnote">Бүртгүүлснээр та KINOplus-ийн хэрэглэгч болно.</p>
          </section>
        </div>
      )}

      {selectedSeries && (
        <div className="series-modal" onClick={() => { setSelectedSeries(null); setSelectedEpisode(null); }}>
          <div className="series-modal-box" onClick={(event) => event.stopPropagation()}>
            <button className="series-close" onClick={() => { setSelectedSeries(null); setSelectedEpisode(null); }} aria-label="Хаах">✕</button>
            <div className="series-modal-overview">
              <div className="series-modal-head">
                <img src={selectedSeries.poster} alt={selectedSeries.title} />
              </div>
              <div className="series-modal-info">
                <div className="series-modal-title">
                  <span>KINOPLUS SERIES</span>
                  <h2>{selectedSeries.title}</h2>
                  <p>{selectedSeries.year} · {genreLabels[selectedSeries.genre] || selectedSeries.genre} · {selectedSeries.seasons} бүлэг</p>
                </div>
                <div className="series-detail-panel">
              <div className="series-detail-status">
                <span className="series-detail-label">ЦУВРАЛЫН ТӨЛӨВ</span>
                <strong className={`series-detail-badge ${/дуус|finished|complete/i.test(selectedSeries.status || "") ? "is-finished" : "is-ongoing"}`}>
                  <i />
                  {selectedSeries.status?.trim() || "Төлөв тодорхойгүй"}
                </strong>
              </div>
              <div className="series-detail-stats">
                <div>
                  <span>Бүлгийн тоо</span>
                  <strong>{selectedSeries.seasons || 0}</strong>
                </div>
                <div>
                  <span>Нийт анги</span>
                  <strong>{selectedSeries.episodes?.length || 0}</strong>
                </div>
                <div>
                  <span>Гарсан он</span>
                  <strong>{selectedSeries.year || "—"}</strong>
                </div>
              </div>
              <div className="series-detail-languages">
                <span className="series-detail-label">ХЭЛНИЙ СОНГОЛТ</span>
                <div className="series-language-list">
                  <span className={selectedSeries.mongolianAudio ? "available" : "unavailable"}>
                    <i>{selectedSeries.mongolianAudio ? "✓" : "—"}</i> Монгол дуу оруулалт
                  </span>
                  <span className={selectedSeries.mongolianSubtitle ? "available" : "unavailable"}>
                    <i>{selectedSeries.mongolianSubtitle ? "✓" : "—"}</i> Монгол хадмал
                  </span>
                </div>
              </div>
            </div>
                <p className="series-modal-description">{selectedSeries.description}</p>
              </div>
            </div>
            <div className="series-episodes">
              <h3>Ангиуд</h3>
              {(selectedEpisode?.videoId?.trim() || selectedEpisode?.abyssUrl?.trim()) && (
                <div className="series-player-wrap">
                  <h3>{selectedEpisode.title?.trim() || `${selectedEpisode.episodeNumber}-р анги`}</h3>
                  {selectedEpisode.videoId?.trim() && selectedEpisode.abyssUrl?.trim() && (
                    <div className="series-player-source-switch" aria-label="Видео эх сурвалж сонгох">
                      <button type="button" className={playerSource === "bunny" ? "active" : ""} onClick={() => setPlayerSource("bunny")}>Тоглуулагч 1</button>
                      <button type="button" className={playerSource === "abyss" ? "active" : ""} onClick={() => setPlayerSource("abyss")}>Тоглуулагч 2</button>
                    </div>
                  )}
                  <p className="series-player-tip">Тоглуулагч дээр Play дарахад сурталчилгаа гарвал цонхыг хаагаад Play товчийг дахин дарж үзээрэй.</p>
                  <iframe
                    src={playerSource === "abyss" && selectedEpisode.abyssUrl?.trim()
                      ? selectedEpisode.abyssUrl.trim()
                      : selectedEpisode.videoId?.trim()
                        ? `https://iframe.mediadelivery.net/embed/841831/${selectedEpisode.videoId.trim()}`
                        : selectedEpisode.abyssUrl!.trim()}
                    className="series-video-player"
                    allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    title={`${selectedSeries.title} ${selectedEpisode.episodeNumber}-р анги`}
                  />
                </div>
              )}
              {selectedSeries.episodes && selectedSeries.episodes.length > 0 ? (
                Array.from(
                  new Set(
                    selectedSeries.episodes
                      .map((episode) => Number(episode.seasonNumber) || 1)
                      .sort((a, b) => a - b)
                  )
                ).map((seasonNumber) => (
                  <section className="series-season" key={seasonNumber}>
                    <h4>{seasonNumber}-р бүлэг</h4>
                    <div className="series-episode-list">
                      {selectedSeries.episodes!
                        .filter((episode) => (Number(episode.seasonNumber) || 1) === seasonNumber)
                        .sort((a, b) => a.episodeNumber - b.episodeNumber)
                        .map((episode, index) => (
                          <button
                            type="button"
                            className={`series-episode ${selectedEpisode?.id === episode.id ? "selected" : ""}`}
                            key={episode.id || `${seasonNumber}-${episode.episodeNumber}-${index}`}
                            onClick={() => openEpisode(episode)}
                            disabled={!episode.videoId?.trim() && !episode.abyssUrl?.trim()}
                          >
                            <div className="series-episode-number">
                              {String(episode.episodeNumber).padStart(2, "0")}
                            </div>
                            <div className="series-episode-copy">
                              <strong>
                                {episode.title?.trim() || `${episode.episodeNumber}-р анги`}
                              </strong>
                              <span>
                                {episode.videoId?.trim() || episode.abyssUrl?.trim() ? "▶ Видео үзэх" : "Видео холбоос дутуу"}
                              </span>
                            </div>
                          </button>
                        ))}
                    </div>
                  </section>
                ))
              ) : (
                <div className="series-coming">Энэ цувралын анги одоогоор бүртгэгдээгүй байна.</div>
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { margin: 0; background: #080a10; color: #f7f5ef; font-family: Arial, Helvetica, sans-serif; }
        button, input { font: inherit; }
        .series-site { min-height: 100vh; overflow-x: clip; background: #080a10; }
        .series-header { position: sticky; top: 0; z-index: 1000; min-height: 78px; display: flex; align-items: center; justify-content: space-between; gap: 28px; padding: 15px 6%; background: rgba(12,15,24,.68); border-bottom: 1px solid rgba(255,255,255,.12); backdrop-filter: blur(18px) saturate(145%); -webkit-backdrop-filter: blur(18px) saturate(145%); box-shadow: 0 8px 28px rgba(0,0,0,.12); }
        .series-logo { flex-shrink: 0; color: #fff; font-size: 30px; font-style: italic; font-weight: 900; letter-spacing: -1.5px; text-decoration: none; }
        .series-logo span { color: #e6c36c; }
        .series-nav { display: flex; align-items: center; gap: clamp(16px, 3vw, 38px); }
        .series-nav a { position: relative; color: #c5c5c9; text-decoration: none; font-size: 14px; font-weight: 600; transition: color .2s; }
        .series-nav a:hover, .series-nav a.active { color: #f0d58d; }
        .series-nav a.active::after { content: ""; position: absolute; left: 0; right: 0; bottom: -10px; height: 2px; background: #d8b968; }
        .series-search { display: flex; align-items: center; gap: 8px; width: 190px; padding: 10px 14px; border: 1px solid rgba(255,255,255,.13); border-radius: 30px; background: rgba(255,255,255,.055); color: #d9bd70; }
        .series-search > span { font-size: 23px; line-height: 16px; }
        .series-search input { width: 100%; min-width: 0; border: 0; outline: 0; color: white; background: transparent; font-size: 13px; }
        .series-search input::placeholder { color: #8d9098; }
        .series-hero { position: relative; isolation: isolate; min-height: 570px; display: flex; align-items: center; padding: 75px 9%; overflow: hidden; background: #090d18; }
        .series-hero::before { content: ""; position: absolute; z-index: -2; inset: 0; background-image: var(--series-bg); background-size: cover; background-position: center 30%; filter: blur(30px) brightness(.25) saturate(.65); transform: scale(1.12); opacity: .75; }
        .series-hero-shade { position: absolute; z-index: -1; inset: 0; background: linear-gradient(90deg, #080a10 2%, rgba(8,10,16,.94) 35%, rgba(8,10,16,.55) 68%, rgba(8,10,16,.45)), linear-gradient(0deg, #080a10 0%, transparent 28%, rgba(8,10,16,.15) 100%); }
        .series-hero-copy { position: relative; z-index: 2; width: 57%; max-width: 620px; }
        .series-eyebrow { display: flex; align-items: center; gap: 10px; color: #d8b968; font-size: 10px; font-weight: 800; letter-spacing: 3px; }
        .series-eyebrow i { width: 28px; height: 1px; background: #d8b968; }
        .series-kicker { margin: 38px 0 8px; color: #d9c58e; font-size: 11px; font-weight: 700; letter-spacing: 2px; }
        .series-hero h1 { margin: 0 0 18px; font-size: clamp(48px, 7vw, 82px); line-height: .98; letter-spacing: -3px; font-weight: 900; text-shadow: 0 8px 35px rgba(0,0,0,.3); }
        .series-meta { display: flex; align-items: center; gap: 13px; color: #d6c99f; font-size: 13px; font-weight: 600; }
        .series-meta b { width: 4px; height: 4px; border-radius: 50%; background: #b99a53; }
        .series-description { max-width: 440px; margin: 22px 0 0; color: #c2c3c8; font-size: 15px; line-height: 1.85; }
        .series-actions { display: flex; align-items: center; gap: 13px; margin-top: 30px; }
        .series-primary, .series-secondary { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 46px; padding: 0 25px; border-radius: 4px; font-size: 13px; font-weight: 800; text-decoration: none; cursor: pointer; transition: transform .2s; }
        .series-primary { border: 0; color: #17130a; background: linear-gradient(135deg, #f0d991, #c59b49); box-shadow: 0 8px 25px rgba(190,150,65,.18); }
        .series-secondary { border: 1px solid rgba(255,255,255,.25); color: #f1eee6; background: rgba(255,255,255,.04); }
        .series-primary:hover, .series-secondary:hover { transform: translateY(-3px); }
        .series-feature-poster { position: absolute; top: 50%; right: 11%; width: min(28vw, 300px); height: 420px; transform: translateY(-48%) rotate(2deg); border: 1px solid rgba(236,210,145,.35); border-radius: 5px; box-shadow: 0 28px 75px rgba(0,0,0,.55); overflow: hidden; }
        .series-feature-poster img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .series-hero-bottom { position: absolute; right: 6%; bottom: 24px; left: 6%; display: flex; justify-content: space-between; color: rgba(222,205,160,.55); font-size: 9px; font-weight: 700; letter-spacing: 2px; }
        .series-section { padding: 65px 6% 75px; }
        .series-topline { display: flex; align-items: center; gap: 20px; color: #d8b968; font-size: 10px; font-weight: 800; letter-spacing: 3px; }
        .series-topline i { height: 1px; flex: 1; background: linear-gradient(90deg, rgba(210,177,99,.35), transparent); }
        .series-heading { display: flex; align-items: end; justify-content: space-between; margin: 13px 0 27px; }
        .series-heading h2 { margin: 0; color: #f5f2eb; font-size: clamp(30px, 4vw, 42px); letter-spacing: -1.5px; }
        .series-heading h2 em { color: #d8b968; font-style: normal; }
        .series-heading p { margin: 8px 0 0; color: #858994; font-size: 13px; }
        .series-count { color: #c5a85e; font-size: 10px; font-weight: 800; letter-spacing: 2px; }
        .series-categories { display: flex; flex-wrap: wrap; gap: 9px; margin-bottom: 28px; }
        .series-chip { padding: 9px 16px; border: 1px solid rgba(255,255,255,.12); border-radius: 3px; color: #aeb1b9; background: rgba(255,255,255,.025); font-size: 11px; cursor: pointer; transition: .2s; }
        .series-chip:hover, .series-chip.selected { border-color: #c9a85e; color: #17130a; background: #d8b968; }
        .series-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 19px; }
        .series-card { min-width: 0; animation: seriesRise .45s ease both; }
        @keyframes seriesRise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        .series-poster-button { display: block; width: 100%; padding: 0; border: 0; text-align: left; background: transparent; cursor: pointer; }
        .series-poster { position: relative; overflow: hidden; aspect-ratio: 2 / 3; border: 1px solid rgba(255,255,255,.1); border-radius: 4px; background: #141925; box-shadow: 0 12px 30px rgba(0,0,0,.2); }
        .series-poster::after { content: ""; position: absolute; inset: 35% 0 0; background: linear-gradient(0deg, rgba(0,0,0,.7), transparent); pointer-events: none; }
        .series-poster img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .45s, filter .45s; }
        .series-card:hover .series-poster img { transform: scale(1.07); filter: brightness(.72); }
        .series-index { position: absolute; z-index: 2; top: 10px; left: 10px; color: rgba(255,255,255,.85); font-size: 10px; font-weight: 800; text-shadow: 0 2px 6px #000; }
        .series-language-badges { position: absolute; z-index: 2; right: 8px; bottom: 9px; left: 8px; display: flex; flex-wrap: wrap; gap: 4px; pointer-events: none; }
        .series-language-badges span { display: inline-flex; align-items: center; padding: 5px 9px; border: 1px solid rgba(216,185,104,.9); border-radius: 5px; color: #ead9aa; background: rgba(18,24,43,.94); font-size: 8px; line-height: 1.2; font-weight: 800; letter-spacing: .1px; text-shadow: 0 1px 2px rgba(0,0,0,.35); box-shadow: 0 2px 8px rgba(0,0,0,.28), inset 0 0 0 1px rgba(255,255,255,.06); }
        .series-language-badges .audio-badge, .series-language-badges .subtitle-badge { background: rgba(18,24,43,.94); color: #ead9aa; }
        .series-play { position: absolute; z-index: 3; top: 50%; left: 50%; display: grid; width: 48px; height: 48px; place-items: center; border: 1px solid rgba(240,217,155,.8); border-radius: 50%; color: #17130a; background: #e5c675; opacity: 0; transform: translate(-50%, -40%); transition: .25s; }
        .series-card:hover .series-play { opacity: 1; transform: translate(-50%, -50%); }
        .series-card-info { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 1px 0; }
        .series-card-info h3 { overflow: hidden; margin: 0; color: #eeeae1; font-size: 13px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
        .series-card-info p { margin: 7px 0 4px; color: #858994; font-size: 10px; }
        .series-card-info p i { padding: 0 4px; color: #c5a85e; font-style: normal; }
        .series-card-info small { color: #c5a85e; font-size: 10px; }
        .series-more { flex-shrink: 0; width: 28px; height: 28px; border: 1px solid rgba(255,255,255,.14); border-radius: 50%; color: #d7b968; background: transparent; cursor: pointer; }
        .series-more:hover { color: #111; background: #d7b968; }
        .series-empty { padding: 55px 15px; border: 1px solid rgba(255,255,255,.08); text-align: center; color: #999; }
        .series-empty > span { color: #d8b968; font-size: 35px; }
        .series-empty h3 { color: #eee; }
        .series-empty p { font-size: 13px; }
        .series-footer { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 25px 6%; border-top: 1px solid rgba(255,255,255,.08); }
        .series-footer .series-logo { font-size: 23px; }
        .series-footer p { color: #707580; font-size: 11px; }
        .series-footer > a:last-child { color: #c9ad6a; font-size: 9px; font-weight: 800; letter-spacing: 1px; text-decoration: none; }
        .series-modal { position: fixed; z-index: 1100; inset: 0; display: flex; align-items: flex-start; justify-content: center; padding: 16px; overflow-y: auto; overscroll-behavior: contain; background: rgba(0,0,0,.88); backdrop-filter: blur(10px); }
        .series-modal-box { position: relative; width: 100%; max-width: 980px; max-height: calc(100dvh - 32px); overflow-y: auto; overscroll-behavior: contain; padding: 22px 26px 26px; border: 1px solid rgba(216,185,104,.35); border-radius: 9px; background: #101521; box-shadow: 0 25px 90px rgba(0,0,0,.55); scrollbar-width: thin; scrollbar-color: rgba(216,185,104,.45) transparent; }
        .series-close { position: sticky; top: 0; z-index: 20; display: grid; place-items: center; float: right; width: 38px; height: 38px; margin: -8px -10px -30px 0; border: 1px solid rgba(255,255,255,.22); border-radius: 50%; color: #fff; background: rgba(37,43,55,.96); box-shadow: 0 4px 14px rgba(0,0,0,.35); cursor: pointer; font-size: 20px; }
        .series-modal-overview { display: grid; grid-template-columns: minmax(220px, 260px) minmax(0, 1fr); align-items: stretch; gap: 30px; }
        .series-modal-info { min-width: 0; min-height: 390px; display: flex; flex-direction: column; gap: 14px; padding: 3px 4px 0 0; }
        .series-modal-head { display: block; min-width: 0; padding: 0; }
        .series-modal-head img { display: block; width: 100%; max-height: 390px; aspect-ratio: 2 / 3; object-fit: cover; border-radius: 5px; box-shadow: 0 8px 25px rgba(0,0,0,.35); }
        .series-modal-title { padding-top: 2px; }
        .series-modal-title span { color: #d8b968; font-size: 9px; font-weight: 800; letter-spacing: 2px; }
        .series-modal-title h2 { margin: 7px 0 6px; color: #f7f5ef; font-size: clamp(25px, 3vw, 32px); line-height: 1.15; letter-spacing: -.5px; }
        .series-modal-title p { margin: 0; color: #aeb3bd; font-size: 12px; line-height: 1.5; }
        .series-modal-description { color: #d0d4dc; font-size: 13px; line-height: 1.7; margin: auto 0 0; max-width: 72ch; padding-top: 8px; }
        .series-detail-panel { display: flex; flex-direction: column; align-items: stretch; gap: 13px; margin: 4px 0 0; padding: 0; border: 0; border-radius: 0; background: transparent; }
        .series-detail-label { display: block; margin-bottom: 6px; color: #aeb3bd; font-size: 9px; font-weight: 800; letter-spacing: 1.2px; }
        .series-detail-badge { display: inline-flex; align-items: center; gap: 5px; padding: 5px 8px; border: 1px solid rgba(216,185,104,.28); border-radius: 4px; color: #f0d991; background: rgba(216,185,104,.09); font-size: 11px; }
        .series-detail-badge i { width: 7px; height: 7px; border-radius: 50%; background: #d8b968; box-shadow: 0 0 9px rgba(216,185,104,.65); }
        .series-detail-badge.is-finished { border-color: rgba(105,190,135,.28); color: #a9e4bd; background: rgba(35,130,70,.1); }
        .series-detail-badge.is-finished i { background: #72c993; box-shadow: 0 0 9px rgba(114,201,147,.6); }
        .series-detail-stats { width: 100%; display: flex; flex-direction: column; gap: 8px; }
        .series-detail-stats > div { display: grid; grid-template-columns: 112px max-content; align-items: baseline; justify-content: start; column-gap: 18px; padding: 0; border: 0; border-radius: 0; background: transparent; }
        .series-detail-stats span { color: #aeb3bd; font-size: 11px; }
        .series-detail-stats strong { color: #f1dfad; font-size: 13px; text-align: left; }
        .series-language-list { display: flex; flex-wrap: wrap; gap: 10px; }
        .series-language-list span { display: inline-flex; align-items: center; gap: 5px; padding: 0; border: 0; border-radius: 0; font-size: 10px; }
        .series-language-list i { font-style: normal; font-weight: 900; }
        .series-language-list .available { color: #b9e4c7; }
        .series-language-list .unavailable { color: #858c98; }
        .series-coming { margin-top: 20px; padding: 25px; border: 1px solid rgba(216,185,104,.2); color: #d8b968; text-align: center; background: rgba(216,185,104,.04); font-size: 13px; }
        .series-empty-hero { min-height: 330px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 55px 20px; text-align: center; background: radial-gradient(ellipse at center, rgba(216,185,104,.10), transparent 60%), #090d18; }
        .series-empty-hero h1 { margin: 8px 0 0; font-size: clamp(34px, 6vw, 58px); }
        .series-empty-hero p { margin: 0; color: #aeb3bd; }
        .series-episodes { margin-top: 18px; display: flex; flex-direction: column; }
        .series-episodes > h3 { margin: 0 0 10px; color: #e8cc82; font-size: 16px; }
        .series-season { margin-top: 8px; }
        .series-season h4 { margin: 0 0 5px; color: #f2dfaa; font-size: 12px; line-height: 1.3; }
        .series-episode-list { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 7px; }
        .series-episode { display: flex; width: 100%; min-height: 54px; align-items: center; gap: 7px; padding: 7px 8px; border: 1px solid rgba(255,255,255,.10); border-radius: 5px; color: inherit; text-align: left; background: rgba(255,255,255,.035); cursor: pointer; transition: background .18s, border-color .18s; }
        .series-episode:hover { border-color: rgba(216,185,104,.55); background: rgba(216,185,104,.07); }
        .series-episode:disabled { opacity: .55; cursor: not-allowed; }
        .series-episode.selected { border-color: #d8b968; background: rgba(216,185,104,.10); }
        .series-player-wrap { order: 1; margin: 4px 0 18px; }
        .series-episodes > h3 { order: 0; }
        .series-season { order: 3; }
        .series-player-wrap h3 { color: #e8cc82; font-size: 16px; }
        .series-player-source-switch { display: flex; gap: 8px; margin: 10px 0 12px; }
        .series-player-source-switch button { padding: 9px 14px; border: 1px solid rgba(216,185,104,.35); border-radius: 4px; color: #d8c38e; background: #171d2a; cursor: pointer; font-size: 11px; }
        .series-player-source-switch button.active { color: #17130a; background: #d8b968; border-color: #d8b968; }
        .series-player-tip { margin: -4px 0 8px; color: #aeb5c2; font-size: 10px; line-height: 1.45; }
        .series-video-player { display: block; width: 100%; aspect-ratio: 16 / 9; border: 0; border-radius: 6px; background: #000; }
        .series-episode-number { display: grid; flex: 0 0 27px; width: 27px; height: 27px; place-items: center; border-radius: 4px; color: #17130a; background: #d8b968; font-size: 11px; font-weight: 900; }
        .series-episode-copy { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
        .series-episode-copy strong { color: #f1eee6; font-size: 11px; line-height: 1.2; }
        .series-episode-copy span { color: #9ca2ad; font-size: 9px; line-height: 1.15; }
        @media (max-width: 1050px) { .series-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } .series-feature-poster { right: 7%; width: 28vw; height: 390px; } }
        @media (max-width: 720px) {
          .series-header { position: sticky; top: 0; min-height: auto; flex-wrap: wrap; gap: 10px; padding: 11px 14px; }
          .series-logo { font-size: 24px; }
          .series-nav { order: 3; width: 100%; justify-content: space-between; gap: 6px; overflow-x: auto; }
          .series-nav a { flex: 0 0 auto; font-size: 11px; }
          .series-search { width: min(48%, 180px); margin-left: auto; padding: 8px 10px; }
          .series-hero { min-height: 520px; align-items: flex-end; padding: 42px 20px 66px; }
          .series-hero-shade { background: linear-gradient(0deg, #080a10 4%, rgba(8,10,16,.92) 45%, rgba(8,10,16,.25) 100%); }
          .series-hero-copy { width: 100%; max-width: none; }
          .series-kicker { margin-top: 145px; }
          .series-hero h1 { max-width: 100%; overflow-wrap: anywhere; font-size: clamp(38px, 11vw, 56px); letter-spacing: -1.5px; }
          .series-description { max-width: 100%; font-size: 12px; line-height: 1.65; }
          .series-feature-poster { top: 20px; right: 22px; width: 112px; height: 165px; transform: rotate(2deg); }
          .series-hero-bottom { bottom: 16px; font-size: 8px; }
          .series-section { padding: 36px 14px 48px; }
          .series-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 17px 11px; }
          .series-heading { align-items: flex-end; gap: 8px; }
          .series-heading h2 { font-size: 29px; }
          .series-heading p { max-width: 235px; font-size: 11px; line-height: 1.5; }
          .series-count { flex: 0 0 auto; font-size: 9px; }
          .series-categories { gap: 6px; margin-bottom: 20px; }
          .series-chip { padding: 8px 10px; font-size: 10px; }
          .series-footer { flex-wrap: wrap; justify-content: center; gap: 12px; padding: 22px 14px; text-align: center; }
          .series-footer p { width: 100%; order: 3; margin: 0; }
          .series-modal { align-items: flex-start; padding: 0; }
          .series-modal-box { width: 100%; max-width: none; min-height: 100dvh; max-height: 100dvh; padding: 16px 13px 24px; border: 0; border-radius: 0; }
          .series-close { position: sticky; top: 4px; z-index: 30; width: 36px; height: 36px; margin: -4px -2px -32px 0; background: rgba(37,43,55,.98); }
          .series-modal-overview { grid-template-columns: minmax(112px, 34%) minmax(0, 1fr); gap: 13px; align-items: stretch; }
          .series-modal-info { min-height: 0; gap: 11px; padding-top: 2px; }
          .series-modal-head { display: block; padding: 4px 0 0; }
          .series-modal-head img { display: block; width: 100%; max-height: 220px; aspect-ratio: 2 / 3; object-fit: cover; }
          .series-modal-title { padding-top: 2px; }
          .series-modal-title span { font-size: 7px; letter-spacing: 1px; }
          .series-modal-title h2 { margin: 5px 0; font-size: clamp(15px, 4.5vw, 20px); line-height: 1.2; overflow-wrap: anywhere; }
          .series-modal-title p { margin: 4px 0 0; font-size: 9px; line-height: 1.35; }
          .series-modal-description { margin: 0; padding-top: 0; font-size: 11px; line-height: 1.55; }
          .series-detail-panel { gap: 8px; margin: 0; padding: 0; }
          .series-detail-stats { gap: 6px; }
          .series-detail-stats > div { grid-template-columns: 76px max-content; column-gap: 10px; padding: 0; }
          .series-detail-stats span { font-size: 9px; }
          .series-detail-stats strong { font-size: 15px; }
          .series-language-list { gap: 5px; }
          .series-language-list span { padding: 0; font-size: 9px; }
          .series-episodes { margin-top: 12px; }
          .series-episodes > h3 { margin-bottom: 8px; font-size: 14px; }
          .series-player-wrap { margin: 4px 0 14px; }
          .series-player-wrap h3 { margin: 0 0 8px; font-size: 14px; }
          .series-player-source-switch { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; margin: 8px 0; }
          .series-player-source-switch button { min-height: 38px; padding: 8px 9px; font-size: 11px; }
          .series-player-tip { margin: 5px 0 8px; font-size: 9px; line-height: 1.45; }
          .series-video-player { width: 100%; aspect-ratio: 16 / 9; min-height: 0; border-radius: 4px; }
          .series-season { margin-top: 12px; }
          .series-season h4 { margin-bottom: 7px; font-size: 11px; }
          .series-episode-list { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
          .series-episode { min-height: 44px; gap: 7px; padding: 6px 7px; border-radius: 5px; }
          .series-episode-number { flex: 0 0 25px; width: 25px; height: 25px; font-size: 10px; }
          .series-episode-copy strong { font-size: 10px; line-height: 1.2; }
          .series-episode-copy span { font-size: 8px; }
        }
        @media (max-width: 380px) {
          .series-modal-box { padding-right: 10px; padding-left: 10px; }
          .series-episode-list { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; }
          .series-episode { padding: 5px; }
          .series-episode-copy strong { font-size: 9px; }
        }

        .account-area { flex: 0 0 auto; }
        .account-button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 40px; padding: 0 17px; border: 1px solid rgba(216,185,104,.55); border-radius: 4px; color: #e9d18e; background: rgba(216,185,104,.08); font-size: 12px; font-weight: 800; cursor: pointer; }
        .account-button:hover { color: #17130a; background: #d8b968; }
        .account-avatar { display: grid; width: 23px; height: 23px; place-items: center; border-radius: 50%; color: #17130a; background: #d8b968; }
        .auth-overlay { position: fixed; z-index: 1200; inset: 0; display: flex; align-items: center; justify-content: center; padding: 18px; overflow-y: auto; background: rgba(0,0,0,.84); backdrop-filter: blur(12px); }
        .auth-panel { position: relative; width: 100%; max-width: 440px; padding: 34px; border: 1px solid rgba(216,185,104,.38); border-radius: 9px; color: #f7f5ef; background: linear-gradient(145deg,#151c2a,#0d111a); box-shadow: 0 25px 90px rgba(0,0,0,.6); }
        .auth-close { position: absolute; top: 13px; right: 13px; width: 34px; height: 34px; border: 1px solid rgba(255,255,255,.12); border-radius: 50%; color: #ddd; background: #252b37; cursor: pointer; }
        .auth-brand { color: #fff; font-size: 27px; font-style: italic; font-weight: 900; letter-spacing: -1px; }
        .auth-brand span { color: #e6c36c; }
        .auth-kicker { margin: 5px 0 20px; color: #c5a85e; font-size: 9px; font-weight: 800; letter-spacing: 2px; }
        .auth-panel h2 { margin: 0; font-size: 27px; }
        .auth-subtitle { margin: 8px 0 20px; color: #9da4b1; font-size: 12px; line-height: 1.6; }
        .auth-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 20px; padding: 4px; border: 1px solid rgba(255,255,255,.08); border-radius: 5px; background: rgba(0,0,0,.2); }
        .auth-tabs button { min-height: 38px; border: 0; border-radius: 3px; color: #aeb3bd; background: transparent; font-size: 12px; font-weight: 700; cursor: pointer; }
        .auth-tabs button.active { color: #17130a; background: #d8b968; }
        .auth-form { display: grid; gap: 13px; }
        .auth-form label { display: grid; gap: 7px; color: #c7cbd3; font-size: 11px; font-weight: 700; }
        .auth-form input { width: 100%; min-height: 43px; padding: 0 12px; border: 1px solid rgba(255,255,255,.14); border-radius: 4px; outline: 0; color: #fff; background: rgba(255,255,255,.055); font-size: 13px; }
        .auth-form input:focus { border-color: #d8b968; box-shadow: 0 0 0 2px rgba(216,185,104,.1); }
        .auth-form input::placeholder { color: #747c89; }
        .auth-submit { min-height: 45px; margin-top: 5px; border: 0; border-radius: 4px; color: #17130a; background: linear-gradient(135deg,#f0d991,#c59b49); font-size: 13px; font-weight: 900; cursor: pointer; }
        .auth-submit:disabled { opacity: .6; cursor: wait; }
        .auth-alert { margin: 0; padding: 10px 12px; border-radius: 4px; font-size: 11px; line-height: 1.6; }
        .auth-alert.error { border: 1px solid rgba(230,95,95,.3); color: #ffb8b8; background: rgba(150,35,35,.12); }
        .auth-alert.success { border: 1px solid rgba(105,190,135,.3); color: #a9e4bd; background: rgba(35,130,70,.12); }
        .auth-footnote { margin: 16px 0 0; color: #747c89; font-size: 10px; text-align: center; line-height: 1.5; }
        @media (max-width: 720px) { .account-area { grid-column: 1 / -1; grid-row: 3; justify-self: end; } .account-button { min-height: 35px; padding: 0 13px; font-size: 11px; } .auth-panel { padding: 28px 20px; } }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; transition-duration: .01ms !important; } }
      `}</style>
    </main>
  );
}
