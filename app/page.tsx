"use client";

import { useState } from "react";

type Movie = {
  title: string;
  year: number;
  genre: string;
  poster: string;
  videoId?: string;
};

export default function Home() {
  const [search, setSearch] = useState("");
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const movies: Movie[] = [
    {
      title: "Interstellar",
      year: 2014,
      genre: "Sci-Fi",
      poster: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    },
    {
      title: "Avatar",
      year: 2009,
      genre: "Fantasy",
      poster: "https://image.tmdb.org/t/p/w500/kyeqWdyUXW608qlYkRqosgbbJyK.jpg",
    },
    {
      title: "Titanic",
      year: 1997,
      genre: "Romance",
      poster: "https://image.tmdb.org/t/p/w500/9xjZS2rlVxm8SFx8kPC3aIGCOYQ.jpg",
      videoId: "e954b389-4ef0-447d-9024-f30e007585a7",
    },
    {
      title: "Inception",
      year: 2010,
      genre: "Thriller",
      poster: "https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
    },
    {
      title: "The Batman",
      year: 2022,
      genre: "Action",
      poster: "https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg",
    },
    {
      title: "Frozen",
      year: 2013,
      genre: "Animation",
      poster: "https://image.tmdb.org/t/p/w500/kgwjIb2JDHRhNk13lmSxiClFjVk.jpg",
    },
  ];

  const [featuredMovie, setFeaturedMovie] = useState(movies[0]);

  const filtered = movies.filter((movie) =>
    movie.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="site">
      <header className="header">
        <a href="/" className="logo">
          KINO<span>plus</span>
        </a>

        <nav>
          <a href="#home">Нүүр</a>
          <a href="#movies">Кинонууд</a>
          <a href="/series">Цувралууд</a>
          <a href="#about">Бидний тухай</a>
        </nav>

        <input
          className="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="⌕ Кино хайх..."
        />
      </header>

     <section id="home" className="hero">

  <div className="hero-content">

    <div className="eyebrow">

      KINOplus ORIGINAL COLLECTION

    </div>

    <h1>{featuredMovie.title}</h1>

    <p className="movie-info">

      {featuredMovie.year} <span>•</span> {featuredMovie.genre}

    </p>

    <p className="hero-description">

      Таны үзэх дуртай шилдэг кинонуудыг KINOplus-аас.

      Шинэ ертөнц, гайхалтай түүхүүд таныг хүлээж байна.

    </p>

    <button

      className="watch-button"

      onClick={() => setSelectedMovie(featuredMovie)}

    >

      ▶️ Үзэх

    </button>

  </div>

  <div className="hero-art">

    <img

      src={featuredMovie.poster}

      alt={featuredMovie.title}

    />

  </div>

</section>

      <section id="movies" className="movies-section">
        <div className="section-heading">
          <div>
            <span className="gold-label">DISCOVER</span>
            <h2>🔥 Онцлох кинонууд</h2>
          </div>
          <span className="movie-count">
            {filtered.length} кино
          </span>
        </div>

        {filtered.length === 0 ? (
          <p className="empty">Кино олдсонгүй.</p>
        ) : (
          <div className="movie-grid">
            {filtered.map((movie) => (
              <article
                className="movie-card"
                key={movie.title}
                onClick={() => setFeaturedMovie(movie)}
              >
                <div className="poster-wrap">
                  <img src={movie.poster} alt={movie.title} />
                  <div className="poster-overlay">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedMovie(movie);
                      }}
                    >
                      ▶ Үзэх
                    </button>
                  </div>
                </div>

                <div className="card-info">
                  <h3>{movie.title}</h3>
                  <p>{movie.year} · {movie.genre}</p>
                  <button
                    className="detail-button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedMovie(movie);
                    }}
                  >
                    Дэлгэрэнгүй →
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="about" className="about">
        <span className="gold-label">ABOUT US</span>
        <h2>KINO<span>plus</span></h2>
        <p>
          Таны дуртай кино, цувралыг нэг дороос.
          KINOplus — кино ертөнцийн шинэ аялал.
        </p>
      </section>

      <footer className="footer">
        <a href="/" className="logo">
          KINO<span>plus</span>
        </a>
        <p>© 2026 KINOplus. Бүх эрх хуулиар хамгаалагдсан.</p>
      </footer>

      {selectedMovie && (
        <div
          className="modal"
          onClick={() => setSelectedMovie(null)}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-button"
              onClick={() => setSelectedMovie(null)}
            >
              ✕
            </button>

            <img
              className="modal-poster"
              src={selectedMovie.poster}
              alt={selectedMovie.title}
            />

            <h2>{selectedMovie.title}</h2>
            <p>{selectedMovie.year} · {selectedMovie.genre}</p>

            {selectedMovie.videoId ? (
              <iframe
                src={`https://iframe.mediadelivery.net/embed/841831/${selectedMovie.videoId}`}
                className="video-player"
                allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <p className="coming-soon">
                Энэ киноны видео удахгүй нэмэгдэнэ.
              </p>
            )}
          </div>
        </div>
      )}

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        html {
          scroll-behavior: smooth;
        }

        body {
          margin: 0;
          background: #080b14;
          color: white;
          font-family: Arial, sans-serif;
        }

        .site {
          min-height: 100vh;
          background: #080b14;
        }

        .header {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 25px;
  padding: 17px 5%;
  background: rgba(5, 6, 9, 0.88);
  border-bottom: 1px solid rgba(255,255,255,0.10);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
}
.logo {
  display: inline-block !important;
  width: max-content !important;
  min-width: max-content !important;
  flex-shrink: 0 !important;
  overflow: visible !important;
  white-space: nowrap !important;

  color: #ffffff !important;
  font-family: Arial, Helvetica, sans-serif;
  font-size: 32px !important;
  font-style: italic !important;
  font-weight: 900 !important;

  letter-spacing: -1.3px !important;
  line-height: 1.3 !important;
  padding: 2px 7px 5px 2px;

  text-decoration: none;
}

.logo span {
  display: inline-block !important;
  padding-right: 5px;

  background: linear-gradient(
    120deg,
    #fff1a8,
    #ffd447,
    #d49b27
  );

  -webkit-background-clip: text;
  background-clip: text;
  color: transparent !important;
  -webkit-text-fill-color: transparent;
}

nav {
  display: flex;
  align-items: center;
  gap: 30px;
}

nav a {
  position: relative;
  color: #dedede;
  text-decoration: none;
  font-size: 15px;
  font-weight: 600;
  padding: 12px 0;
  transition: color .25s;
}

nav a::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -8px;
  width: 0;
  height: 3px;
  background: #f5c928;
  border-radius: 5px;
  transform: translateX(-50%);
  box-shadow: 0 0 12px rgba(245,201,40,.65);
  transition: width .25s;
}

nav a:hover {
  color: #ffffff;
}

nav a:hover::after {
  width: 100%;
}

nav a.active {
  color: #ffffff;
}

nav a.active::after {
  width: 100%;
}

.search {
  width: 200px;
  padding: 12px 17px;
  background: rgba(255,255,255,.07);
  border: 1px solid rgba(255,255,255,.16);
  border-radius: 30px;
  color: white;
  outline: none;
  transition: .25s;
}

.search:focus {
  border-color: #f5c928;
  box-shadow: 0 0 12px rgba(245,201,40,.12);
}

        .hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: 530px;
  display: flex;
  align-items: center;
  padding: 65px 8%;
  background: #08090d;
}

.hero::before {
  content: "";
  position: absolute;
  inset: -50%;
  z-index: 0;
  background:
    radial-gradient(
      ellipse at 75% 45%,
      rgba(35, 55, 95, 0.38),
      transparent 45%
    ),
    radial-gradient(
      ellipse at 25% 70%,
      rgba(180, 140, 55, 0.09),
      transparent 40%
    );
  background-size: 160% 160%;
  animation: cinematicGlow 16s ease-in-out infinite alternate;
  pointer-events: none;
}

@keyframes cinematicGlow {
  0% {
    transform: translate(-3%, 0);
  }
  100% {
    transform: translate(3%, -2%);
  }
}

.hero-art {
  right: -12%;
  width: 65%;
  opacity: 0.7;
}

.hero-art img {
  opacity: 0.20;
}

.hero-content {
  max-width: 100%;
}
.hero-art img {
  width: 100%;
  height: 90%;
  object-fit: contain;
  object-position: right center;
  opacity: 0.28;
  filter: saturate(0.75);
  animation: posterFloat 7s ease-in-out infinite alternate;
  mask-image: linear-gradient(
    to right,
    transparent 0%,
    black 35%,
    black 100%
  );
}

@keyframes posterFloat {
  from {
    transform: translateY(5px);
    opacity: 0.22;
  }
  to {
    transform: translateY(-7px);
    opacity: 0.34;
  }
}

.hero-content {
  position: relative;
  z-index: 2;
  max-width: 550px;
}

        .eyebrow, .gold-label {
          color: #d6b45a;
          font-size: 12px;
          font-weight: bold;
          letter-spacing: 3px;
        }

        .hero h1 {
          font-size: clamp(42px, 6vw, 70px);
          margin: 20px 0;
          font-weight: 900;
        }

        .movie-info {
          color: #d6b45a;
          font-size: 17px;
        }

        .movie-info span {
          margin: 0 10px;
        }

        .hero-description {
          color: #ccc;
          line-height: 1.8;
          font-size: 16px;
          max-width: 430px;
        }

        .watch-button {
          margin-top: 20px;
          padding: 14px 32px;
          border: none;
          border-radius: 30px;
          background: linear-gradient(135deg, #f0d68b, #b58b37);
          color: #080b14;
          font-weight: bold;
          font-size: 16px;
          cursor: pointer;
        }

        .watch-button:hover {
          transform: scale(1.04);
        }

        .movies-section {
          padding: 45px 6%;
        }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: end;
          margin-bottom: 28px;
        }

        .section-heading h2 {
          font-size: 27px;
          margin: 10px 0 0;
        }

        .movie-count {
          color: #aaa;
          font-size: 14px;
        }

        .movie-grid {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 20px;
        }

        .movie-card {
          min-width: 0;
          background: #111827;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid #252b38;
          transition: .25s;
          cursor: pointer;
        }

        .movie-card:hover {
          transform: translateY(-7px);
          border-color: #c9a44c;
          box-shadow: 0 12px 30px rgba(0,0,0,.35);
        }

        .poster-wrap {
          position: relative;
          overflow: hidden;
        }

        .poster-wrap img {
          width: 100%;
          height: 270px;
          display: block;
          object-fit: cover;
          transition: .3s;
        }

        .movie-card:hover .poster-wrap img {
          transform: scale(1.06);
        }

        .poster-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(0,0,0,.55);
          opacity: 0;
          transition: .25s;
        }

        .movie-card:hover .poster-overlay {
          opacity: 1;
        }

        .poster-overlay button {
          padding: 11px 22px;
          border: none;
          border-radius: 25px;
          background: #d6b45a;
          font-weight: bold;
          cursor: pointer;
        }

        .card-info {
          padding: 13px;
        }

        .card-info h3 {
          margin: 0;
          font-size: 16px;
        }

        .card-info p {
          color: #aaa;
          font-size: 13px;
        }

        .detail-button {
          background: transparent;
          border: none;
          color: #d6b45a;
          padding: 5px 0;
          cursor: pointer;
        }

        .about {
          margin: 30px 6%;
          padding: 55px 25px;
          text-align: center;
          background: linear-gradient(135deg, #151d2d, #0b101b);
          border: 1px solid #51462d;
          border-radius: 18px;
        }

        .about h2 {
          font-size: 38px;
        }

        .about p {
          color: #bbb;
          line-height: 1.8;
        }

        .footer {
          padding: 30px 6%;
          text-align: center;
          border-top: 1px solid #242a36;
          color: #888;
        }

        .footer .logo {
          font-size: 24px;
        }

        .modal {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: rgba(0,0,0,.94);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          overflow-y: auto;
        }

        .modal-content {
          position: relative;
          width: 100%;
          max-width: 750px;
          padding: 25px;
          border: 1px solid #51462d;
          border-radius: 18px;
          background: #111827;
          text-align: center;
        }

        .modal-poster {
          width: 120px;
          border-radius: 10px;
        }

        .modal-content p {
          color: #aaa;
        }

        .close-button {
          position: absolute;
          right: 15px;
          top: 15px;
          background: #30394b;
          color: white;
          border: none;
          border-radius: 50%;
          width: 38px;
          height: 38px;
          cursor: pointer;
        }

        .video-player {
          width: 100%;
          aspect-ratio: 16 / 9;
          border: none;
          border-radius: 12px;
          margin-top: 15px;
        }

        .coming-soon, .empty {
          color: #d6b45a;
          padding: 25px;
        }

        @media (max-width: 1000px) {
          .movie-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .header {
            padding: 14px 18px;
            flex-wrap: wrap;
            gap: 14px;
          }

          .logo {
            font-size: 25px;
          }

          nav {
            order: 3;
            width: 100%;
            justify-content: space-between;
            gap: 8px;
          }

          nav a {
            font-size: 12px;
          }

          .search {
            width: 145px;
          }

        
          .hero h1 {
            font-size: 43px;
          }

          .hero-description {
            font-size: 14px;
          }

          .movies-section {
            padding: 30px 16px;
          }

          .movie-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .poster-wrap img {
            height: 230px;
          }

          .card-info {
            padding: 10px;
          }

          .card-info h3 {
            font-size: 14px;
          }

          .about {
            margin: 20px 16px;
          }
        }
          /* FINAL KINOplus HERO DESIGN */

.hero {
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  justify-content: space-between !important;
  position: relative !important;
  min-height: 530px;
  padding: 65px 8%;
  overflow: hidden;
  background: #08090d !important;
}

.hero-content {
  order: 1 !important;
  position: relative !important;
  z-index: 5 !important;
  width: 50% !important;
  max-width: 550px;
  margin: 0 !important;
  text-align: left !important;
}

.hero-art {
  order: 2 !important;
  position: relative !important;
  left: auto !important;
  right: auto !important;
  width: 46% !important;
  height: 450px !important;
  min-height: 0 !important;
  flex: 0 0 46% !important;
  margin-left: auto !important;
}

.hero-art img {
  width: 100% !important;
  height: 100% !important;
  object-fit: contain !important;
  object-position: center !important;
  opacity: 0.30 !important;
  mask-image: linear-gradient(
    to right,
    transparent,
    black 30%,
    black
  );
  animation: posterFloat 7s ease-in-out infinite alternate;
}

@keyframes posterFloat {
  from { transform: translateY(5px); }
  to { transform: translateY(-7px); }
}

@media (max-width: 650px) {
  .hero {
    flex-direction: column !important;
  }

  .hero-content,
  .hero-art {
    width: 100% !important;
    flex-basis: auto !important;
  }

  .hero-art {
    height: 250px !important;
  }
}
      `}</style>
    </main>
  );
}