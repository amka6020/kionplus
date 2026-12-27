"use client";

import { useEffect, useMemo, useState } from "react";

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

const movies: Movie[] = [
  {
    title: "Interstellar",
    year: 2014,
    genre: "Sci-Fi",
    poster: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    description: "Хүн төрөлхтний ирээдүйн төлөө сансар огторгуйн хязгаарыг давсан гайхалтай аялал.",
  },
  {
    title: "Avatar",
    year: 2009,
    genre: "Fantasy",
    poster: "https://image.tmdb.org/t/p/w500/kyeqWdyUXW608qlYkRqosgbbJyK.jpg",
    description: "Алс холын ертөнцөд өрнөх адал явдал, байгаль болон итгэлийн тухай түүх.",
  },
  {
    title: "Titanic",
    year: 1997,
    genre: "Romance",
    poster: "https://image.tmdb.org/t/p/w500/9xjZS2rlVxm8SFx8kPC3aIGCOYQ.jpg",
    videoId: "e954b389-4ef0-447d-9024-f30e007585a7",
    description: "Түүхэн аяллын хөлөг дээр учирсан хоёр залуугийн мартагдашгүй хайр.",
  },
  {
    title: "Inception",
    year: 2010,
    genre: "Thriller",
    poster: "https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
    description: "Зүүдний ертөнцөд нэвтэрч, бодит байдал ба төсөөллийн заагийг сорих нь.",
  },
  {
    title: "The Batman",
    year: 2022,
    genre: "Action",
    poster: "https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg",
    description: "Готэм хотын харанхуйд үнэнийг эрэлхийлэх масктай баатрын түүх.",
  },
  {
    title: "Frozen",
    year: 2013,
    genre: "Animation",
    poster: "https://image.tmdb.org/t/p/w500/kgwjIb2JDHRhNk13lmSxiClFjVk.jpg",
    description: "Эгч дүүсийн хайр, зориг болон ид шидийн тухай дулаахан адал явдал.",
  },
];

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
  const [showWelcome, setShowWelcome] = useState(true);

  // Угтах анимэйшнийг 3 секундын дараа автоматаар хаана.
  useEffect(() => {
    if (!showWelcome) return;
    const timer = window.setTimeout(() => setShowWelcome(false), 3000);
    return () => window.clearTimeout(timer);
  }, [showWelcome]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Бүгд");
  const [movieList, setMovieList] = useState<Movie[]>(movies);
useEffect(() => {
  try {
    const savedMovies = localStorage.getItem("kinoplus-movies");

    if (savedMovies) {
      const parsedMovies = JSON.parse(savedMovies);

    if (Array.isArray(parsedMovies) && parsedMovies.length > 0) {
  setMovieList(parsedMovies);
  setFeaturedMovie(parsedMovies[0]);
}
    }
  } catch (error) {
    console.error("Киноны мэдээлэл уншихад алдаа гарлаа:", error);
  }
}, []);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [playerSource, setPlayerSource] = useState<"bunny" | "abyss">("bunny");

  useEffect(() => {
    if (!selectedMovie) return;
    setPlayerSource(selectedMovie.videoId?.trim() ? "bunny" : "abyss");
  }, [selectedMovie]);
  const [featuredMovie, setFeaturedMovie] = useState<Movie>(movies[0]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
   return movieList.filter((movie) => {
      const matchesSearch =
        movie.title.toLowerCase().includes(term) ||
        genreLabel(movie.genre).toLowerCase().includes(term) ||
        String(movie.year).includes(term);
      const matchesCategory = activeCategory === "Бүгд" || movie.genre === activeCategory;
      return matchesSearch && matchesCategory;
    });
 }, [search, activeCategory, movieList]);

  if (showWelcome) {
    return (
      <main className="welcome-page">
        <section className="welcome-intro" aria-label="KINOplus танилцуулга">
          <div className="welcome-inner">
            <span className="welcome-overline">ТАНЫ КИНО ЕРТӨНЦӨД ТАВТАЙ МОРИЛ</span>
            <h1>KINO<span>plus</span></h1>
            <p className="welcome-title">Монгол хэлээр кино үзэх сайт</p>
            <p className="welcome-copy">Дуртай кино, цувралаа нэг дороос. Кино ертөнцийн шинэ аяллаа эндээс эхлүүлээрэй.</p>
          </div>
          <div className="welcome-side-note">MOVIES · SERIES · ENTERTAINMENT</div>
        </section>
        <style jsx global>{`
          html, body { margin: 0; min-height: 100%; background: #070912; }
          .welcome-page { position: fixed; z-index: 2147483000; inset: 0; width: 100%; min-height: 100dvh; overflow: hidden; background: #070912; }
          .welcome-intro { position: absolute; inset: 0; display: grid; place-items: center; overflow: hidden; padding: 30px 20px; text-align: center; background: radial-gradient(ellipse at 50% 50%, rgba(213,42,128,.16), transparent 34%), radial-gradient(ellipse at 50% 100%, rgba(210,174,87,.09), transparent 50%), linear-gradient(145deg, #090b16 0%, #05060c 55%, #101020 100%); animation: introFadeOut 3s ease-in forwards; }
          .welcome-intro::before { content: ''; position: absolute; width: min(72vw, 520px); aspect-ratio: 1; border: 1px solid rgba(230,190,105,.12); border-radius: 50%; box-shadow: 0 0 70px rgba(211,42,128,.08), inset 0 0 70px rgba(211,42,128,.04); animation: orbitPulse 2.4s ease-in-out infinite; }
          .welcome-intro::after { content: ''; position: absolute; width: min(48vw, 330px); aspect-ratio: 1; border: 1px solid rgba(215,50,130,.13); border-radius: 50%; animation: orbitPulse 2.4s ease-in-out .25s infinite reverse; }
          .welcome-inner { position: relative; z-index: 2; width: 100%; max-width: 760px; animation: logoReveal 1.25s cubic-bezier(.2,.75,.25,1) both; }
          .welcome-overline { display: block; margin-bottom: 17px; color: #e7c778; font-size: clamp(8px, 1.5vw, 10px); font-weight: 800; letter-spacing: clamp(2px, .55vw, 5px); text-shadow: 0 0 14px rgba(230,195,108,.35); }
          .welcome-inner h1 { margin: 0; color: #fff; font-size: clamp(58px, 12vw, 104px); font-weight: 950; font-style: italic; letter-spacing: -6px; line-height: 1; text-shadow: 0 0 12px rgba(255,255,255,.28), 0 0 36px rgba(218,47,132,.34); animation: logoGlow 1.8s ease-in-out infinite alternate; }
          .welcome-inner h1 span { color: #e8c66f; text-shadow: 0 0 12px rgba(232,198,111,.65), 0 0 32px rgba(232,198,111,.3); }
          .welcome-title { margin: 22px 0 0; color: #f7f0df; font-size: clamp(16px, 3vw, 24px); font-weight: 750; letter-spacing: .2px; opacity: 0; animation: textReveal .7s ease .55s forwards; }
          .welcome-copy { margin: 12px auto 0; max-width: 520px; color: #aeb2c1; font-size: clamp(10px, 1.8vw, 13px); line-height: 1.8; letter-spacing: 2.5px; opacity: 0; animation: textReveal .7s ease .85s forwards; }
          .welcome-side-note { position: absolute; z-index: 2; right: 20px; bottom: 18px; color: rgba(222,190,112,.48); font-size: 8px; font-weight: 800; letter-spacing: 3px; opacity: 0; animation: textReveal .5s ease 1s forwards; }
          @keyframes logoReveal { from { opacity: 0; transform: scale(.82); filter: blur(12px); } to { opacity: 1; transform: scale(1); filter: blur(0); } }
          @keyframes textReveal { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
          @keyframes logoGlow { from { filter: brightness(.9); } to { filter: brightness(1.2); } }
          @keyframes orbitPulse { 0%,100% { transform: scale(.92); opacity: .35; } 50% { transform: scale(1.06); opacity: .8; } }
          @keyframes introFadeOut { 0%,78% { opacity: 1; } 100% { opacity: 0; visibility: hidden; } }
          @media (max-width: 600px) { .welcome-inner h1 { letter-spacing: -3px; } .welcome-overline { letter-spacing: 2px; } .welcome-copy { letter-spacing: 1.5px; } }
          @media (prefers-reduced-motion: reduce) { .welcome-intro, .welcome-inner, .welcome-inner h1, .welcome-title, .welcome-copy, .welcome-side-note { animation-duration: .01ms !important; animation-delay: 0ms !important; } }
        `}</style>
      </main>
    );
  }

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
      </header>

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
            <button className="primary-button" onClick={() => setSelectedMovie(featuredMovie)}>▶ Үзэх</button>
            <a className="secondary-button" href="#movies">Кино үзэх <span>↓</span></a>
          </div>
        </div>
        <div className="hero-poster-frame">
          <img src={featuredMovie.poster} alt={`${featuredMovie.title} постер`} />
          <div className="poster-glow" />
        </div>
        <div className="hero-bottom"><span>ТАНЫ КИНО ЕРТӨНЦ</span><span>01 / 06</span></div>
      </section>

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
                  onClick={() => { setFeaturedMovie(movie); setSelectedMovie(movie); }}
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
                  <button className="card-more" onClick={() => setSelectedMovie(movie)} aria-label={`${movie.title} нээх`}>↗</button>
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
                    <button type="button" className={playerSource === "bunny" ? "active" : ""} onClick={() => setPlayerSource("bunny")}>Bunny Stream</button>
                    <button type="button" className={playerSource === "abyss" ? "active" : ""} onClick={() => setPlayerSource("abyss")}>Abyss Player</button>
                  </div>
                )}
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
        .welcome-intro { position: fixed; z-index: 5000; inset: 0; isolation: isolate; min-height: 100vh; display: grid; place-items: center; overflow: hidden; padding: 52px 24px 46px; text-align: center; background: radial-gradient(ellipse at 50% 0%, rgba(205,166,82,.18), transparent 58%), linear-gradient(135deg, #101725 0%, #080a10 55%, #171321 100%); border-bottom: 1px solid rgba(216,185,104,.2); }
        .welcome-intro::before, .welcome-intro::after { content: ""; position: absolute; z-index: -1; width: 280px; height: 280px; border: 1px solid rgba(216,185,104,.12); border-radius: 50%; }
        .welcome-intro::before { left: -120px; top: -150px; box-shadow: 0 0 0 35px rgba(216,185,104,.025), 0 0 0 70px rgba(216,185,104,.018); }
        .welcome-intro::after { right: -130px; bottom: -190px; box-shadow: 0 0 0 35px rgba(216,185,104,.025), 0 0 0 70px rgba(216,185,104,.018); }
        .welcome-inner { position: relative; z-index: 1; max-width: 700px; }
        .welcome-overline { color: #d8b968; font-size: 9px; font-weight: 800; letter-spacing: 3px; }
        .welcome-inner h1 { margin: 12px 0 5px; color: #fff; font-size: clamp(48px, 8vw, 76px); font-weight: 900; font-style: italic; letter-spacing: -4px; line-height: 1; }
        .welcome-inner h1 span { color: #e6c36c; }
        .welcome-title { margin: 10px 0 8px; color: #f4ead0; font-size: clamp(19px, 3vw, 26px); font-weight: 700; }
        .welcome-copy { margin: 0 auto; max-width: 520px; color: #aeb3bd; font-size: 13px; line-height: 1.8; }
        .welcome-side-note { position: absolute; right: 22px; bottom: 18px; color: rgba(216,185,104,.42); font-size: 8px; font-weight: 800; letter-spacing: 2px; }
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
}6,.75); font-size: 9px; font-weight: 700; }
        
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
        .coming-soon { margin-top: 20px; padding: 25px; border: 1px solid rgba(216,185,104,.2); color: #d8b968; text-align: center; background: rgba(216,185,104,.04); font-size: 13px; }
        @media (max-width: 1050px) { .movie-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } .hero-poster-frame { right: 7%; width: 28vw; height: 390px; } }
        @media (max-width: 720px) {
          .welcome-intro { min-height: 300px; padding: 42px 20px 38px; }
          .welcome-inner h1 { letter-spacing: -2px; }
          .welcome-copy { font-size: 12px; }
          .welcome-side-note { right: 12px; bottom: 10px; font-size: 7px; }
          .header { min-height: auto; flex-wrap: wrap; gap: 13px; padding: 13px 18px; background: rgba(12,15,24,.76); backdrop-filter: blur(18px) saturate(145%); -webkit-backdrop-filter: blur(18px) saturate(145%); }
          .logo { font-size: 25px; }
          .nav { order: 3; width: 100%; justify-content: space-between; gap: 8px; }
          .nav a { font-size: 11px; }
          .search-wrap { width: 155px; margin-left: auto; padding: 8px 11px; }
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
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; transition-duration: .01ms !important; } }
      `}</style>
    </main>
  );
}
