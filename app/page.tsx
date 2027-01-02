"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient, type User } from "@supabase/supabase-js";

type Movie = {
  title: string;
  year: number | string;
  genre: string;
  poster: string;
  videoId?: string;
  abyssUrl?: string;
  language?: string;
  description?: string;
  mongolianAudio?: boolean;
  mongolianSubtitle?: boolean;
};

const movies: Movie[] = [];

const categories = [
  { label: "Бүгд", value: "Бүгд" },
  { label: "Адал явдалт", value: "Action" },
  { label: "Шинжлэх ухааны уран зөгнөлт", value: "Sci-Fi" },
  { label: "Зөгнөлт", value: "Fantasy" },
  { label: "Триллер", value: "Thriller" },
  { label: "Романтик", value: "Romance" },
  { label: "Хүүхэлдэйн кино", value: "Animation" },
];

const genreLabels: Record<string, string> = {
  Action: "Адал явдалт",
  "Sci-Fi": "Шинжлэх ухааны уран зөгнөлт",
  Fantasy: "Зөгнөлт",
  Thriller: "Триллер",
  Romance: "Романтик",
  Animation: "Хүүхэлдэйн кино",
};

function genreLabel(genre: string) {
  return genreLabels[genre] || genre;
}

export default function Home() {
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
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Бүгд");
  const [movieList, setMovieList] = useState<Movie[]>(movies);
  const [featuredMovie, setFeaturedMovie] = useState<Movie | null>(null);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setUser(data.session?.user ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [supabase]);

  async function submitAuth(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError("");
    setAuthMessage("");
    if (!supabase) {
      setAuthError("Системийн тохиргоо дутуу байна. Түр хүлээгээд админтай холбогдоно уу.");
      return;
    }
    if (authMode === "register" && authPassword !== authConfirm) {
      setAuthError("Нууц үг таарахгүй байна.");
      return;
    }
    if (authPassword.length < 8) {
      setAuthError("Нууц үг хамгийн багадаа 8 тэмдэгт байна.");
      return;
    }
    setAuthBusy(true);
    try {
      if (authMode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail.trim().toLowerCase(),
          password: authPassword,
          options: {
            data: {
              full_name: authName.trim(),
              phone: authPhone.trim(),
            },
            emailRedirectTo: `${window.location.origin}/`,
          },
        });
        if (error) throw error;
        if (data.session) {
          setUser(data.user);
          setAuthMessage("Бүртгэл амжилттай. KINOplus-д тавтай морил!");
          setTimeout(() => setAuthOpen(false), 900);
        } else {
          setAuthMessage("Бүртгэл үүслээ. Имэйл хаяг руу очсон баталгаажуулах холбоос дээр дарж бүртгэлээ идэвхжүүлээрэй.");
          setAuthMode("login");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: authEmail.trim().toLowerCase(),
          password: authPassword,
        });
        if (error) throw error;
        setUser(data.user);
        setAuthMessage("Амжилттай нэвтэрлээ.");
        setTimeout(() => setAuthOpen(false), 700);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Алдаа гарлаа. Дахин оролдоно уу.";
      if (/invalid login credentials/i.test(message)) setAuthError("Имэйл эсвэл нууц үг буруу байна.");
      else if (/user already registered/i.test(message)) setAuthError("Энэ имэйлээр бүртгэл үүссэн байна. Нэвтэрч орно уу.");
      else setAuthError(message);
    } finally {
      setAuthBusy(false);
    }
  }

  async function signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setAuthError(error.message);
    else {
      setUser(null);
      setAuthMessage("Та системээс гарлаа.");
    }
  }

  // Нэвтрээгүй хэрэглэгч тоглуулагч руу орох боломжгүй.
  async function openMovie(movie: Movie) {
    if (!user || !supabase) {
      setSelectedMovie(null);
      setAuthMode("register");
      setAuthMessage("Кино үзэхийн тулд эхлээд бүртгүүлнэ үү.");
      setAuthError("");
      setAuthOpen(true);
      return;
    }
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) { setAuthOpen(true); return; }
    const response = await fetch("/api/membership", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    const membership = await response.json();
    if (!response.ok || !membership.active) { window.location.href = "/membership"; return; }
    setFeaturedMovie(movie);
    setSelectedMovie(movie);
  }

  useEffect(() => {
    let cancelled = false;
    async function loadMovies() {
      try {
        const { data: sessionData } = supabase ? await supabase.auth.getSession() : { data: { session: null } };
        const response = await fetch("/api/content", { cache: "no-store", headers: sessionData.session?.access_token ? { Authorization: `Bearer ${sessionData.session.access_token}` } : {} });
        if (!response.ok) throw new Error(`API ${response.status}`);
        const data = await response.json();
        const sharedMovies = Array.isArray(data.movies) ? data.movies as Movie[] : [];
        if (!cancelled && sharedMovies.length > 0) {
          setMovieList(sharedMovies);
          setFeaturedMovie(sharedMovies[0]);
          return;
        }
      } catch (error) {
        console.error("Төвлөрсөн киноны сан уншихад алдаа гарлаа:", error);
      }
    }
    loadMovies();
    return () => { cancelled = true; };
  }, []);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [playerSource, setPlayerSource] = useState<"bunny" | "abyss">("bunny");

  useEffect(() => {
    if (!selectedMovie) return;
    setPlayerSource(selectedMovie.videoId?.trim() ? "bunny" : "abyss");
  }, [selectedMovie]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
   return movieList.filter((movie) => {
      const matchesSearch =
        String(movie.title ?? "").toLowerCase().includes(term) ||
        genreLabel(String(movie.genre ?? "")).toLowerCase().includes(term) ||
        String(movie.description ?? "").toLowerCase().includes(term) ||
        String(movie.year ?? "").includes(term);
      const matchesCategory = activeCategory === "Бүгд" || movie.genre === activeCategory;
      return matchesSearch && matchesCategory;
    });
 }, [search, activeCategory, movieList]);

  return (
    <main className="site">
      <header className="header">
        <a href="#home" className="logo" aria-label="KINOplus нүүр хуудас">
          KINO<span>plus</span>
        </a>
        <nav className="nav">
          <a className="nav-active" href="#home">Нүүр</a>
          <a href="#movies">Кинонууд</a>
          <a href="/series">Цувралууд</a>
          <a href="/membership">Гишүүнчлэл</a>
          <a href="#about">Бидний тухай</a>
        </nav>
        <label className="search-wrap">
          <span aria-hidden="true">⌕</span>
          <input
            className="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Кино хайх..."
            aria-label="Кино хайх"
          />
        </label>
        <div className="account-area">
          {user ? (
            <button className="account-button" onClick={signOut} title="Системээс гарах">
              <span className="account-avatar">{(user.user_metadata?.full_name || user.email || "K").slice(0, 1).toUpperCase()}</span>
              <span>Гарах</span>
            </button>
          ) : (
            <button className="account-button" onClick={() => { setAuthMode("login"); setAuthMessage(""); setAuthError(""); setAuthOpen(true); }}>
              Нэвтрэх
            </button>
          )}
        </div>
      </header>

      {featuredMovie ? (
      <section id="home" className="hero" style={{ "--hero-image": `url(${featuredMovie.poster})` } as React.CSSProperties}>
        <div className="hero-shade" />
        <div className="hero-content">
          <div className="eyebrow"><span className="eyebrow-line" /> KINOPLUS ORIGINAL COLLECTION</div>
          <p className="hero-kicker">ОНЦЛОХ КИНО</p>
          <h1>{featuredMovie.title}</h1>
          <div className="movie-meta">
            <span>{featuredMovie.year}</span><i />
            <span>{genreLabel(featuredMovie.genre)}</span><i />
            <span className="quality">HD</span>
          </div>
          <p className="hero-description">
            {featuredMovie.description || "Таны үзэх дуртай шилдэг кинонуудыг KINOplus-аас. Шинэ ертөнц, гайхалтай түүхүүд таныг хүлээж байна."}
          </p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => openMovie(featuredMovie)}>▶ Үзэх</button>
            <a className="secondary-button" href="#movies">Кино үзэх <span>↓</span></a>
          </div>
        </div>
        <div className="hero-poster-frame">
          <img src={featuredMovie.poster} alt={`${featuredMovie.title} постер`} />
          <div className="poster-glow" />
        </div>
        <div className="hero-bottom"><span>ТАНЫ КИНО ЕРТӨНЦ</span><span>01 / 06</span></div>
      </section>
      ) : (
        <section id="home" className="hero hero-empty">
          <div className="hero-content">
            <div className="eyebrow"><span className="eyebrow-line" /> KINOPLUS ORIGINAL COLLECTION</div>
            <p className="hero-kicker">ОНЦЛОХ КИНО</p>
            <h1>Тавтай морилно уу</h1>
            <p className="hero-description">Одоогоор кино нэмэгдээгүй байна. Удирдлагын хэсгээс кино нэмнэ үү.</p>
            <div className="hero-actions"><a className="secondary-button" href="#movies">Киноны сан үзэх <span>↓</span></a></div>
          </div>
          <div className="hero-bottom"><span>ТАНЫ КИНО ЕРТӨНЦ</span><span>0 КИНО</span></div>
        </section>
      )}

      <section id="movies" className="movies-section">
        <div className="section-topline"><span className="gold-label">ТАНЫ СОНИРХОЛД</span><span className="section-rule" /></div>
        <div className="section-heading">
          <div>
            <h2>Киноны <em>сан</em></h2>
            <p>Сонгосон бүтээлүүдээ нэг дороос</p>
          </div>
          <span className="movie-count">{filtered.length} КИНО</span>
        </div>

        <div className="category-list" aria-label="Киноны төрлөөр шүүх">
          {categories.map((category) => (
            <button
              key={category.value}
              className={`category-chip ${activeCategory === category.value ? "category-active" : ""}`}
              onClick={() => setActiveCategory(category.value)}
            >{category.label}</button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state"><span>⌕</span><h3>Кино олдсонгүй</h3><p>Өөр нэр эсвэл ангиллаар хайгаад үзээрэй.</p></div>
        ) : (
          <div className="movie-grid">
            {filtered.map((movie, index) => (
              <article className="movie-card" key={movie.title}>
                <button
                  className="poster-button"
                  onClick={() => openMovie(movie)}
                  aria-label={`${movie.title} дэлгэрэнгүй үзэх`}
                >
                  <div className="poster-wrap">
                    <img src={movie.poster} alt={movie.title} loading="lazy" />
                    <span className="card-index">{String(index + 1).padStart(2, "0")}</span>
                    <div className="language-badges">
  {movie.mongolianAudio && (
    <span className="language-badge">🇲🇳 Монгол хэл</span>
  )}

  {movie.mongolianSubtitle && (
    <span className="language-badge">💬 Монгол хадмал</span>
  )}
</div>
                    <span className="poster-play">▶</span>
                  </div>
                </button>
                <div className="card-info">
                  <div><h3>{movie.title}</h3><p>{movie.year} <span>·</span> {genreLabel(movie.genre)}</p></div>
                  <button className="card-more" onClick={() => openMovie(movie)} aria-label={`${movie.title} нээх`}>↗</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="about" className="about">
        <span className="gold-label">WELCOME TO KINOPLUS</span>
        <h2>Таны кино ертөнц.</h2>
        <p>Таны дуртай кино, цувралыг нэг дороос. KINOplus — кино ертөнцийн шинэ аялал.</p>
      </section>

      <footer className="footer">
        <a href="#home" className="logo">KINO<span>plus</span></a>
        <p>© 2026 KINOplus. Бүх эрх хуулиар хамгаалагдсан.</p>
        <a href="#home" className="back-top">ДЭЭШ БУЦАХ ↑</a>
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

      {selectedMovie && (
        <div className="modal" onClick={() => setSelectedMovie(null)}>
          <div className="modal-content" onClick={(event) => event.stopPropagation()}>
            <button className="close-button" onClick={() => setSelectedMovie(null)} aria-label="Хаах">✕</button>
            <div className="modal-heading">
              <img className="modal-poster" src={selectedMovie.poster} alt={selectedMovie.title} />
              <div><span className="gold-label">KINOPLUS CINEMA</span><h2>{selectedMovie.title}</h2><p>{selectedMovie.year} · {genreLabel(selectedMovie.genre)}</p></div>
            </div>
            <p className="modal-description">{selectedMovie.description}</p>
            {(selectedMovie.videoId?.trim() || selectedMovie.abyssUrl?.trim()) ? (
              <>
                {selectedMovie.videoId?.trim() && selectedMovie.abyssUrl?.trim() && (
                  <div className="player-source-switch" aria-label="Видео эх сурвалж сонгох">
                    <button type="button" className={playerSource === "bunny" ? "active" : ""} onClick={() => setPlayerSource("bunny")}>Тоглуулагч 1</button>
                    <button type="button" className={playerSource === "abyss" ? "active" : ""} onClick={() => setPlayerSource("abyss")}>Тоглуулагч 2</button>
                  </div>
                )}
                <p className="player-ad-tip">
                  Тоглуулагч дээр Play дарахад сурталчилгаа гарвал нээгдсэн цонхыг хаагаад Play товчийг дахин дарж үзээрэй.
                </p>
                <iframe
                  src={playerSource === "abyss" && selectedMovie.abyssUrl?.trim()
                    ? selectedMovie.abyssUrl.trim()
                    : selectedMovie.videoId?.trim()
                      ? `https://iframe.mediadelivery.net/embed/841831/${selectedMovie.videoId.trim()}`
                      : selectedMovie.abyssUrl!.trim()}
                  className="video-player"
                  allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  title={`${selectedMovie.title} видео тоглуулагч`}
                />
              </>
            ) : (
              <p className="coming-soon">Энэ киноны видео удахгүй нэмэгдэнэ.</p>
            )}
          </div>
        </div>
      )}

      <style jsx global>{`
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { margin: 0; background: #080a10; color: #f7f5ef; font-family: Arial, Helvetica, sans-serif; }
        button, input { font: inherit; }
        .site { min-height: 100vh; overflow-x: clip; background: #080a10; }
        .header { position: sticky; top: 0; z-index: 1000; min-height: 78px; display: flex; align-items: center; justify-content: space-between; gap: 28px; padding: 15px 6%; background: rgba(12,15,24,.68); border-bottom: 1px solid rgba(255,255,255,.12); backdrop-filter: blur(18px) saturate(145%); -webkit-backdrop-filter: blur(18px) saturate(145%); box-shadow: 0 8px 28px rgba(0,0,0,.12); }
        .logo { flex-shrink: 0; color: #fff; font-size: 30px; font-style: italic; font-weight: 900; letter-spacing: -1.5px; text-decoration: none; }
        .logo span { color: #e6c36c; }
        .nav { display: flex; align-items: center; gap: clamp(16px, 3vw, 38px); }
        .nav a { position: relative; color: #c5c5c9; text-decoration: none; font-size: 14px; font-weight: 600; transition: color .2s; }
        .nav a:hover, .nav a.nav-active { color: #f0d58d; }
        .search-wrap { display: flex; align-items: center; gap: 8px; width: 190px; padding: 10px 14px; border: 1px solid rgba(255,255,255,.13); border-radius: 30px; background: rgba(255,255,255,.055); color: #d9bd70; }
        .search-wrap > span { font-size: 23px; line-height: 16px; }
        .search { width: 100%; min-width: 0; border: 0; outline: 0; color: white; background: transparent; font-size: 13px; }
        .search::placeholder { color: #8d9098; }
        .hero { position: relative; isolation: isolate; min-height: 590px; display: flex; align-items: center; padding: 75px 9%; overflow: hidden; background: #090d18; }
        .hero::before { content: ""; position: absolute; z-index: -2; inset: 0; background-image: var(--hero-image); background-size: cover; background-position: center 35%; filter: blur(30px) brightness(.27) saturate(.65); transform: scale(1.12); opacity: .7; }
        .hero-shade { position: absolute; z-index: -1; inset: 0; background: linear-gradient(90deg, #080a10 2%, rgba(8,10,16,.94) 35%, rgba(8,10,16,.55) 68%, rgba(8,10,16,.45)), linear-gradient(0deg, #080a10 0%, transparent 28%, rgba(8,10,16,.15) 100%); }
        .hero-content { position: relative; z-index: 2; width: 55%; max-width: 610px; }
        .eyebrow, .gold-label { display: flex; align-items: center; gap: 10px; color: #d8b968; font-size: 10px; font-weight: 800; letter-spacing: 3px; }
        .eyebrow-line { width: 28px; height: 1px; background: #d8b968; }
        .hero-kicker { margin: 38px 0 8px; color: #d9c58e; font-size: 11px; font-weight: 700; letter-spacing: 2px; }
        .hero h1 { margin: 0 0 18px; font-size: clamp(48px, 7vw, 82px); line-height: .98; letter-spacing: -3px; font-weight: 900; text-shadow: 0 8px 35px rgba(0,0,0,.3); }
        .movie-meta { display: flex; align-items: center; gap: 13px; color: #d6c99f; font-size: 13px; font-weight: 600; }
        .movie-meta i { width: 4px; height: 4px; border-radius: 50%; background: #b99a53; }
        .quality { padding: 3px 6px; border: 1px solid rgba(220,190,115,.55); border-radius: 3px; font-size: 9px; letter-spacing: 1px; }
        .hero-description { max-width: 430px; margin: 22px 0 0; color: #c2c3c8; font-size: 15px; line-height: 1.85; }
        .hero-actions { display: flex; align-items: center; gap: 13px; margin-top: 30px; }
        .primary-button, .secondary-button { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 46px; padding: 0 25px; border-radius: 4px; font-size: 13px; font-weight: 800; text-decoration: none; cursor: pointer; transition: transform .2s, background .2s; }
        .primary-button { border: 0; color: #17130a; background: linear-gradient(135deg, #f0d991, #c59b49); box-shadow: 0 8px 25px rgba(190,150,65,.18); }
        .secondary-button { border: 1px solid rgba(255,255,255,.25); color: #f1eee6; background: rgba(255,255,255,.04); }
        .primary-button:hover, .secondary-button:hover { transform: translateY(-3px); }
        .hero-poster-frame { position: absolute; top: 50%; right: 11%; width: min(28vw, 300px); height: 430px; transform: translateY(-48%) rotate(2deg); border: 1px solid rgba(236,210,145,.35); border-radius: 5px; box-shadow: 0 28px 75px rgba(0,0,0,.55); overflow: hidden; }
        .hero-poster-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .poster-glow { position: absolute; inset: 0; box-shadow: inset 0 0 45px rgba(0,0,0,.25); background: linear-gradient(0deg, rgba(0,0,0,.2), transparent 40%); }
        .hero-bottom { position: absolute; right: 6%; bottom: 24px; left: 6%; display: flex; justify-content: space-between; color: rgba(222,205,160,.55); font-size: 9px; font-weight: 700; letter-spacing: 2px; }
        .movies-section { padding: 65px 6% 75px; }
        .section-topline { display: flex; align-items: center; gap: 20px; }
        .section-rule { height: 1px; flex: 1; background: linear-gradient(90deg, rgba(210,177,99,.35), transparent); }
        .section-heading { display: flex; align-items: end; justify-content: space-between; margin: 13px 0 27px; }
        .section-heading h2 { margin: 0; color: #f5f2eb; font-size: clamp(30px, 4vw, 42px); letter-spacing: -1.5px; }
        .section-heading h2 em { color: #d8b968; font-style: normal; }
        .section-heading p { margin: 8px 0 0; color: #858994; font-size: 13px; }
        .movie-count { color: #c5a85e; font-size: 10px; font-weight: 800; letter-spacing: 2px; }
        .category-list { display: flex; flex-wrap: wrap; gap: 9px; margin-bottom: 28px; }
        .category-chip { padding: 9px 16px; border: 1px solid rgba(255,255,255,.12); border-radius: 3px; color: #aeb1b9; background: rgba(255,255,255,.025); font-size: 11px; cursor: pointer; transition: .2s; }
        .category-chip:hover, .category-active { border-color: #c9a85e; color: #17130a; background: #d8b968; }
        .movie-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 19px; }
        .movie-card { min-width: 0; animation: riseIn .45s ease both; }
        @keyframes riseIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        .poster-button { display: block; width: 100%; padding: 0; border: 0; text-align: left; background: transparent; cursor: pointer; }
        .poster-wrap { position: relative; overflow: hidden; aspect-ratio: 2 / 3; border: 1px solid rgba(255,255,255,.1); border-radius: 4px; background: #141925; box-shadow: 0 12px 30px rgba(0,0,0,.2); }
        .poster-wrap::after { content: ""; position: absolute; inset: 35% 0 0; background: linear-gradient(0deg, rgba(0,0,0,.65), transparent); pointer-events: none; }
        .poster-wrap img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .45s, filter .45s; }
        .movie-card:hover .poster-wrap img { transform: scale(1.07); filter: brightness(.72); }
        .card-index { position: absolute; z-index: 2; top: 10px; left: 10px; color: rgba(255,255,255,.85); font-size: 10px; font-weight: 800; text-shadow: 0 2px 6px #000; }
        
        .language-badges {
  position: absolute;
  z-index: 2;
  bottom: 11px;
  left: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.language-badge {
  padding: 6px 8px;
  border: 1px solid rgba(232,205,140,.55);
  border-radius: 2px;
  color: #f1d99b;
  background: rgba(8,10,16,.85);
  font-size: 9px;
  font-weight: 700;
}
        
        .poster-play { position: absolute; z-index: 3; top: 50%; left: 50%; display: grid; width: 48px; height: 48px; place-items: center; border: 1px solid rgba(240,217,155,.8); border-radius: 50%; color: #17130a; background: #e5c675; opacity: 0; transform: translate(-50%, -40%); transition: .25s; }
        .movie-card:hover .poster-play { opacity: 1; transform: translate(-50%, -50%); }
        .card-info { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 1px 0; }
        .card-info h3 { overflow: hidden; margin: 0; color: #eeeae1; font-size: 13px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
        .card-info p { margin: 7px 0 0; color: #858994; font-size: 10px; }
        .card-info p span { padding: 0 4px; color: #c5a85e; }
        .card-more { flex-shrink: 0; width: 28px; height: 28px; border: 1px solid rgba(255,255,255,.14); border-radius: 50%; color: #d7b968; background: transparent; cursor: pointer; }
        .card-more:hover { color: #111; background: #d7b968; }
        .empty-state { padding: 55px 15px; border: 1px solid rgba(255,255,255,.08); text-align: center; color: #999; }
        .empty-state > span { color: #d8b968; font-size: 35px; }
        .empty-state h3 { color: #eee; }
        .empty-state p { font-size: 13px; }
        .about { margin: 0 6% 65px; padding: 55px 25px; border: 1px solid rgba(210,177,99,.22); border-radius: 5px; text-align: center; background: radial-gradient(ellipse at 50% 0%, rgba(177,139,62,.12), transparent 65%), #0d111a; }
        .about .gold-label { justify-content: center; }
        .about h2 { margin: 15px 0 10px; color: #f5f1e8; font-size: 32px; letter-spacing: -1px; }
        .about p { margin: 0 auto; max-width: 480px; color: #9da1aa; font-size: 13px; line-height: 1.8; }
        .footer { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 25px 6%; border-top: 1px solid rgba(255,255,255,.08); }
        .footer .logo { font-size: 23px; }
        .footer p { color: #707580; font-size: 11px; }
        .back-top { color: #c9ad6a; font-size: 9px; font-weight: 800; letter-spacing: 1px; text-decoration: none; }
        .modal { position: fixed; z-index: 1000; inset: 0; display: flex; align-items: center; justify-content: center; padding: 20px; overflow-y: auto; background: rgba(0,0,0,.88); backdrop-filter: blur(10px); }
        .modal-content { position: relative; width: 100%; max-width: 850px; max-height: 92vh; padding: 28px; overflow-y: auto; border: 1px solid rgba(216,185,104,.35); border-radius: 7px; background: #101521; box-shadow: 0 25px 90px rgba(0,0,0,.55); }
        .close-button { position: absolute; z-index: 2; top: 15px; right: 15px; width: 36px; height: 36px; border: 1px solid rgba(255,255,255,.15); border-radius: 50%; color: white; background: #252b37; cursor: pointer; }
        .modal-heading { display: flex; align-items: center; gap: 20px; padding-right: 35px; }
        .modal-poster { width: 90px; border-radius: 3px; box-shadow: 0 8px 25px rgba(0,0,0,.35); }
        .modal-heading .gold-label { font-size: 9px; }
        .modal-heading h2 { margin: 8px 0; font-size: 27px; }
        .modal-heading p, .modal-description { color: #aeb3bd; font-size: 13px; line-height: 1.7; }
        .player-source-switch { display: flex; gap: 8px; margin-top: 18px; }
        .player-source-switch button { padding: 9px 14px; border: 1px solid rgba(216,185,104,.35); border-radius: 4px; color: #d8c38e; background: #171d2a; cursor: pointer; font-size: 11px; }
        .player-source-switch button.active { color: #17130a; background: #d8b968; border-color: #d8b968; }
        .video-player { display: block; width: 100%; aspect-ratio: 16 / 9; margin-top: 18px; border: 0; border-radius: 4px; background: #05070b; }
        .player-ad-tip { margin: 12px 0 -8px; color: #aeb5c2; font-size: 11px; line-height: 1.55; }
        .coming-soon { margin-top: 20px; padding: 25px; border: 1px solid rgba(216,185,104,.2); color: #d8b968; text-align: center; background: rgba(216,185,104,.04); font-size: 13px; }
        @media (max-width: 1050px) { .movie-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } .hero-poster-frame { right: 7%; width: 28vw; height: 390px; } }
        @media (max-width: 720px) {
          .header { min-height: auto; flex-wrap: wrap; gap: 13px; padding: 13px 18px; background: rgba(12,15,24,.76); backdrop-filter: blur(18px) saturate(145%); -webkit-backdrop-filter: blur(18px) saturate(145%); }
          .logo { font-size: 25px; }
          .nav { order: 3; width: 100%; justify-content: space-between; gap: 8px; }
          .nav a { font-size: 11px; }
          .search-wrap { width: 155px; margin-left: auto; padding: 8px 11px; }
          .player-ad-tip { font-size: 10px; }
          .hero { min-height: 570px; align-items: flex-end; padding: 55px 23px 75px; }
          .hero-shade { background: linear-gradient(0deg, #080a10 5%, rgba(8,10,16,.9) 43%, rgba(8,10,16,.2) 100%); }
          .hero-content { width: 100%; max-width: none; }
          .hero-kicker { margin-top: 175px; }
          .hero h1 { font-size: clamp(43px, 12vw, 62px); letter-spacing: -2px; }
          .hero-description { font-size: 13px; }
          .hero-poster-frame { top: 25px; right: 24px; width: 125px; height: 185px; transform: rotate(3deg); }
          .hero-bottom { bottom: 20px; }
          .movies-section { padding: 45px 18px 55px; }
          .movie-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 13px; }
          .section-heading h2 { font-size: 32px; }
          .category-list { gap: 7px; }
          .category-chip { padding: 8px 11px; font-size: 10px; }
          .about { margin: 0 18px 45px; padding: 40px 18px; }
          .footer { flex-wrap: wrap; justify-content: center; text-align: center; }
          .footer p { width: 100%; order: 3; }
        }
        /* Mobile refinements. Desktop styles remain unchanged. */
        @media (max-width: 720px) {
          .header { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 11px 12px; padding: 12px 16px 10px; }
          .header > .logo { grid-column: 1; grid-row: 1; }
          .search-wrap { grid-column: 2; grid-row: 1; width: 100%; min-width: 0; min-height: 40px; margin: 0; }
          .nav { grid-column: 1 / -1; grid-row: 2; display: flex; justify-content: flex-start; gap: 22px; width: 100%; margin: 0; padding: 3px 1px 5px; overflow-x: auto; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
          .nav::-webkit-scrollbar, .category-list::-webkit-scrollbar { display: none; }
          .nav a { flex: 0 0 auto; font-size: 12px; white-space: nowrap; }
          .hero { min-height: 610px; align-items: flex-end; padding: 245px 20px 68px; }
          .hero::before { background-position: center 28%; }
          .hero-shade { background: linear-gradient(0deg, #080a10 2%, rgba(8,10,16,.96) 30%, rgba(8,10,16,.55) 65%, rgba(8,10,16,.2) 100%), linear-gradient(90deg, rgba(8,10,16,.45), transparent); }
          .hero-content { width: 100%; }
          .eyebrow { font-size: 8px; letter-spacing: 2px; }
          .hero-kicker { margin: 0 0 8px; font-size: 10px; }
          .hero h1 { max-width: 100%; margin-bottom: 13px; font-size: clamp(38px, 11vw, 56px); letter-spacing: -1.5px; overflow-wrap: anywhere; }
          .movie-meta { flex-wrap: wrap; gap: 9px; font-size: 11px; }
          .hero-description { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 3; margin-top: 14px; font-size: 12px; line-height: 1.65; }
          .hero-actions { gap: 9px; margin-top: 20px; }
          .primary-button, .secondary-button { min-height: 43px; padding: 0 17px; font-size: 12px; }
          .hero-poster-frame { top: 24px; right: 22px; width: 116px; height: 174px; transform: rotate(2deg); }
          .hero-bottom { right: 20px; bottom: 18px; left: 20px; font-size: 8px; letter-spacing: 1.4px; }
          .movies-section { padding: 38px 16px 48px; }
          .section-heading { align-items: end; gap: 10px; margin-bottom: 20px; }
          .section-heading h2 { font-size: 30px; }
          .section-heading p { max-width: 220px; font-size: 11px; line-height: 1.5; }
          .movie-count { flex: 0 0 auto; font-size: 9px; letter-spacing: 1px; }
          .category-list { flex-wrap: nowrap; gap: 8px; margin: 0 -16px 22px; padding: 2px 16px 8px; overflow-x: auto; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
          .category-chip { flex: 0 0 auto; padding: 9px 13px; white-space: nowrap; }
          .movie-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 19px 11px; }
          .poster-wrap { border-radius: 6px; }
          .card-index { top: 7px; left: 7px; font-size: 9px; }
          .language-badges { right: 5px; bottom: 6px; left: 5px; gap: 4px; }
          .language-badge { padding: 4px 5px; font-size: 8px; }
          .poster-play { width: 40px; height: 40px; opacity: 1; transform: translate(-50%, -50%); }
          .card-info { align-items: flex-start; padding-top: 9px; }
          .card-info h3 { font-size: 12px; }
          .card-info p { margin-top: 5px; font-size: 9px; line-height: 1.4; }
          .card-more { width: 25px; height: 25px; }
          .about { margin: 0 16px 38px; padding: 34px 16px; }
          .about h2 { font-size: 27px; }
          .about p { font-size: 12px; }
          .footer { gap: 10px; padding: 22px 16px; }
          .footer .logo { font-size: 22px; }
          .footer p { margin: 4px 0; line-height: 1.6; }
          .modal { align-items: flex-end; padding: 0; overscroll-behavior: contain; }
          .modal-content { width: 100%; max-width: none; max-height: 96dvh; padding: 22px 14px calc(18px + env(safe-area-inset-bottom)); border-right: 0; border-bottom: 0; border-left: 0; border-radius: 16px 16px 0 0; overflow-y: auto; }
          .close-button { position: sticky; top: 0; float: right; margin: -7px -2px 0 8px; }
          .modal-heading { align-items: center; gap: 13px; padding: 0 42px 0 0; min-height: 92px; }
          .modal-poster { width: 66px; flex: 0 0 66px; }
          .modal-heading h2 { font-size: 20px; overflow-wrap: anywhere; }
          .modal-heading p { margin: 5px 0; font-size: 11px; }
          .modal-description { clear: both; margin: 14px 0; font-size: 12px; }
          .player-source-switch { gap: 7px; margin-top: 14px; }
          .player-source-switch button { flex: 1; min-height: 40px; padding: 9px 8px; }
          .video-player { width: 100%; aspect-ratio: 16 / 9; margin-top: 13px; }
          .player-ad-tip { margin: 10px 0 0; font-size: 10px; }
        }
        @media (max-width: 380px) {
          .header { padding-right: 12px; padding-left: 12px; }
          .logo { font-size: 23px; }
          .search-wrap { padding: 8px 9px; }
          .nav { gap: 17px; }
          .hero { min-height: 585px; padding-right: 16px; padding-left: 16px; }
          .hero-poster-frame { right: 17px; width: 104px; height: 156px; }
          .movies-section { padding-right: 12px; padding-left: 12px; }
          .category-list { margin-right: -12px; margin-left: -12px; padding-right: 12px; padding-left: 12px; }
          .movie-grid { gap: 17px 9px; }
          .card-info h3 { font-size: 11px; }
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
        @media (max-width: 720px) {
          .account-area { grid-column: 1 / -1; grid-row: 3; justify-self: end; }
          .account-button { min-height: 35px; padding: 0 13px; font-size: 11px; }
          .auth-panel { padding: 28px 20px; }
        }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; transition-duration: .01ms !important; } }
      `}</style>
    </main>
  );
}
