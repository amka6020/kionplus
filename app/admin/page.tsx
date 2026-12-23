"use client";

import { useEffect, useMemo, useState } from "react";

type Movie = {
  title: string;
  year: string;
  genre: string;
  poster: string;
  videoId: string;
  mongolianAudio?: boolean;
  mongolianSubtitle?: boolean;
};
type Episode = {
  id: string;
  seasonNumber: number;
  episodeNumber: number;
  title: string;
  videoId: string;
};

type Series = {
  title: string;
  year: number;
  genre: string;
  seasons: number;
  poster: string;
  description: string;
  status: string;
  mongolianAudio: boolean;
  mongolianSubtitle: boolean;
  episodes?: Episode[];
};
const SERIES_STORAGE_KEY = "kinoplus-series";

const DEFAULT_SERIES: Series[] = [
  {
    title: "Breaking Bad",
    year: 2008,
    genre: "Crime",
    seasons: 5,
    poster: "https://image.tmdb.org/t/p/w500/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg",
    description: "Энгийн амьдралтай химийн багшийн амьдрал гэнэтийн сонголтуудаар хэрхэн өөрчлөгдөх тухай хүчтэй драм.",
    status: "Дууссан",
    mongolianAudio: false,
    mongolianSubtitle: false,
  },
  {
    title: "Stranger Things",
    year: 2016,
    genre: "Sci-Fi",
    seasons: 5,
    poster: "https://image.tmdb.org/t/p/w500/49WJfeN0moxb9IPfgn8FAKuyh4z.jpg",
    description: "Нууцлаг үйл явдал, ер бусын хүч болон нөхөрлөлийн тухай өрнөл ихтэй адал явдал.",
    status: "Үргэлжилж буй",
    mongolianAudio: false,
    mongolianSubtitle: false,
  },
  {
    title: "Game of Thrones",
    year: 2011,
    genre: "Fantasy",
    seasons: 8,
    poster: "https://image.tmdb.org/t/p/w500/1XS1o8b5?x",
    description: "Эрх мэдэл, хаан ширээний төлөөх тэмцэл, нууц болон домгийн ертөнцийн тухай туульс.",
    status: "Дууссан",
    mongolianAudio: false,
    mongolianSubtitle: false,
  },
  {
    title: "Wednesday",
    year: 2022,
    genre: "Mystery",
    seasons: 2,
    poster: "https://image.tmdb.org/t/p/w500/9PFonBhy4cQy7Jz20NpMygczOkv.jpg",
    description: "Өвөрмөц зан араншинтай Уэнсдей шинэ сургуульдаа нууцлаг хэргүүдийн учрыг тайлна.",
    status: "Үргэлжилж буй",
    mongolianAudio: false,
    mongolianSubtitle: false,
  },
  {
    title: "The Last of Us",
    year: 2023,
    genre: "Drama",
    seasons: 2,
    poster: "https://image.tmdb.org/t/p/w500/dmo6TYuuJgaYinXBPjrgG9mB5od.jpg",
    description: "Хүнд хэцүү ертөнцөөр аялж буй хоёр хүний амьд үлдэх тэмцэл, итгэл найдварын тухай.",
    status: "Үргэлжилж буй",
    mongolianAudio: false,
    mongolianSubtitle: false,
  },
  {
    title: "Squid Game",
    year: 2021,
    genre: "Thriller",
    seasons: 3,
    poster: "https://image.tmdb.org/t/p/w500/dDlEmu3EZ0Pgg93K2SVNLCjCSvE.jpg",
    description: "Их хэмжээний шагналын төлөө өрсөлдөх хүмүүсийн сэтгэлзүйн сорилт, нууцлаг тоглоом.",
    status: "Дууссан",
    mongolianAudio: false,
    mongolianSubtitle: false,
  },
  {
    title: "Sherlock",
    year: 2010,
    genre: "Crime",
    seasons: 4,
    poster: "https://image.tmdb.org/t/p/w500/7WTsnHkbA0FaG6R9twfFde0I9hl.jpg",
    description: "Лондонд өрнөх оньсого мэт хэргүүдийг Шерлок Холмс өөрийн хурц ухаанаар тайлна.",
    status: "Дууссан",
    mongolianAudio: false,
    mongolianSubtitle: false,
  },
  {
    title: "The Witcher",
    year: 2019,
    genre: "Fantasy",
    seasons: 4,
    poster: "https://image.tmdb.org/t/p/w500/7vja8xIBY7O5G2fYbZ3p7K7mJ8h.jpg",
    description: "Мангастай тэмцэгч Геральтын хувь тавилан, ид шид болон аюулт ертөнцийн тухай.",
    status: "Үргэлжилж буй",
    mongolianAudio: false,
    mongolianSubtitle: false,
  },
];
const STORAGE_KEY = "kinoplus-movies";

const GENRES = [
  "Hollywood",
  "Ази кино",
  "Анимэ",
  "Европ кино",
  "Баримтат кино",
  "Аймшгийн кино",
  "Адал явдалт",
  "Драм",
  "Инээдмийн",
  "Триллер",
  "Хайр дурлал",
  "Шинжлэх ухааны уран зөгнөлт",
  "Хүүхэлдэйн кино",
];

const emptyForm = {
  title: "",
  year: "",
  genre: "Hollywood",
  poster: "",
  videoId: "",
  mongolianAudio: false,
  mongolianSubtitle: false,
};
export default function AdminPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [filterGenre, setFilterGenre] = useState("Бүх ангилал");
  const [activeTab, setActiveTab] = useState("overview");
  const [series, setSeries] = useState<Series[]>([]);
const [seriesLoaded, setSeriesLoaded] = useState(false);
const [editingSeriesIndex, setEditingSeriesIndex] = useState<number | null>(null);

const [seriesForm, setSeriesForm] = useState<Series>({
  title: "",
  year: 2026,
  genre: "Drama",
  seasons: 1,
  poster: "",
  description: "",
  status: "Үргэлжилж буй",
  mongolianAudio: false,
  mongolianSubtitle: false,
});
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setMovies(parsed);
      }
    } catch {
      setNotice("Хадгалсан мэдээллийг уншихад алдаа гарлаа.");
    } finally {
      setLoaded(true);
    }
  }, []);
useEffect(() => {
  try {
    const savedSeries = localStorage.getItem(SERIES_STORAGE_KEY);

    if (savedSeries) {
      const parsedSeries = JSON.parse(savedSeries);

      if (Array.isArray(parsedSeries)) {
        setSeries(parsedSeries);
      } else {
        setSeries(DEFAULT_SERIES);
      }
    } else {
      setSeries(DEFAULT_SERIES);
      localStorage.setItem(
        SERIES_STORAGE_KEY,
        JSON.stringify(DEFAULT_SERIES)
      );
    }
  } catch {
    setSeries(DEFAULT_SERIES);
  } finally {
    setSeriesLoaded(true);
  }
}, []);
  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(movies));
    }
  }, [movies, loaded]);
 
useEffect(() => {
  try {
    const saved = localStorage.getItem(SERIES_STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        setSeries(parsed);
      } else {
        setSeries(DEFAULT_SERIES);
      }
    } else {
      setSeries(DEFAULT_SERIES);
      localStorage.setItem(
        SERIES_STORAGE_KEY,
        JSON.stringify(DEFAULT_SERIES)
      );
    }
  } catch (error) {
    console.error("Цуврал ачаалахад алдаа гарлаа:", error);
    setSeries(DEFAULT_SERIES);
  }

  setSeriesLoaded(true);
}, []);
useEffect(() => {
  if (seriesLoaded) {
    localStorage.setItem(
      SERIES_STORAGE_KEY,
      JSON.stringify(series)
    );
  }
}, [series, seriesLoaded]);
  const filteredMovies = useMemo(() => {
    const q = search.trim().toLowerCase();

    return movies
      .map((movie, index) => ({ movie, index }))
      .filter(({ movie }) => {
        const matchesSearch =
          !q ||
          movie.title.toLowerCase().includes(q) ||
          movie.year.toLowerCase().includes(q) ||
          movie.genre.toLowerCase().includes(q);

        const matchesGenre =
          filterGenre === "Бүх ангилал" || movie.genre === filterGenre;

        return matchesSearch && matchesGenre;
      });
  }, [movies, search, filterGenre]);

  const withVideo = movies.filter((movie) => movie.videoId.trim()).length;
  const withoutVideo = movies.length - withVideo;
  const genreCount = new Set(movies.map((movie) => movie.genre)).size;

  function updateForm(
  field: keyof typeof emptyForm,
  value: string | boolean
) {
  setForm((current) => ({
    ...current,
    [field]: value,
  }) as typeof emptyForm);
}
  function saveMovie() {
    if (!form.title.trim() || !form.year.trim() || !form.poster.trim()) {
      setNotice("Киноны нэр, гарсан он, постерын URL заавал оруулна уу.");
      return;
    }

    if (!/^https?:\/\//i.test(form.poster.trim())) {
      setNotice("Постерын URL http:// эсвэл https:// гэж эхэлсэн байх ёстой.");
      return;
    }

    const movie: Movie = {
      title: form.title.trim(),
      year: form.year.trim(),
      genre: form.genre,
      poster: form.poster.trim(),
      videoId: form.videoId.trim(),
      mongolianAudio: form.mongolianAudio,
mongolianSubtitle: form.mongolianSubtitle,
    };

    if (editingIndex !== null) {
      setMovies((current) =>
        current.map((item, index) =>
          index === editingIndex ? movie : item
        )
      );
      setNotice("Киноны мэдээлэл шинэчлэгдлээ.");
    } else {
      setMovies((current) => [...current, movie]);
      setNotice("Шинэ кино амжилттай нэмэгдлээ.");
    }

    setForm(emptyForm);
    setEditingIndex(null);
    setActiveTab("library");
  }
function saveSeries() {
  if (!seriesForm.title.trim()) {
    setNotice("Цувралын нэрээ оруулна уу.");
    return;
  }

  if (editingSeriesIndex !== null) {
    setSeries((current) =>
      current.map((item, index) =>
        index === editingSeriesIndex ? seriesForm : item
      )
    );
    setNotice("Цувралын мэдээлэл шинэчлэгдлээ.");
  } else {
    setSeries((current) => [...current, seriesForm]);
    setNotice("Шинэ цуврал амжилттай нэмэгдлээ.");
  }

  setSeriesForm({
    title: "",
    year: new Date().getFullYear(),
    genre: "Drama",
    seasons: 1,
    poster: "",
    description: "",
    status: "Үргэлжилж буй",
    mongolianAudio: false,
    mongolianSubtitle: false,
  });

  setEditingSeriesIndex(null);
  setActiveTab("series");
}

function editSeries(index: number) {
  setSeriesForm({ ...series[index] });
  setEditingSeriesIndex(index);
  setActiveTab("series");
}

function deleteSeries(index: number) {
  if (!confirm("Энэ цувралыг устгахдаа итгэлтэй байна уу?")) {
    return;
  }

  setSeries((current) =>
    current.filter((_, i) => i !== index)
  );

  setNotice("Цуврал устгагдлаа.");
}
  function editMovie(index: number) {
    const movie = movies[index];

    setForm({
      title: movie.title,
      year: movie.year,
      genre: movie.genre,
      poster: movie.poster,
      videoId: movie.videoId,
      mongolianAudio: movie.mongolianAudio ?? false,
mongolianSubtitle: movie.mongolianSubtitle ?? false,
    });

    setEditingIndex(index);
    setActiveTab("add");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteMovie(index: number) {
    if (!window.confirm(`“${movies[index].title}” киног устгах уу?`)) {
      return;
    }

    setMovies((current) => current.filter((_, i) => i !== index));

    if (editingIndex === index) {
      setEditingIndex(null);
      setForm(emptyForm);
    }

    setNotice("Кино устгагдлаа.");
  }

  function cancelEdit() {
    setEditingIndex(null);
    setForm(emptyForm);
    setNotice("");
  }

  return (
    <main className="admin-shell">
      <aside className="sidebar">
        <a className="brand" href="/">
          KINO<span>plus</span>
          <small>УДИРДЛАГЫН ТӨВ</small>
        </a>

        <div className="side-label">ҮНДСЭН ЦЭС</div>

        <button
          className={`side-link ${activeTab === "overview" ? "active" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          <span>▦</span> Хяналтын самбар
        </button>

        <button
          className={`side-link ${activeTab === "library" ? "active" : ""}`}
          onClick={() => setActiveTab("library")}
        >
          <span>▤</span> Киноны сан <b>{movies.length}</b>
        </button>
<button
  className={`side-link ${activeTab === "series" ? "active" : ""}`}
  onClick={() => setActiveTab("series")}
>
  <span>🎬</span> Цувралын сан <b>{series.length}</b>
</button>
        <button
          className={`side-link ${activeTab === "add" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("add");
            setNotice("");
          }}
        >
          <span>＋</span> Кино нэмэх
        </button>

        <div className="sidebar-bottom">
          <div className="admin-profile">
            <div className="avatar">K</div>
            <div>
              <strong>Админ</strong>
              <small>KINOplus удирдлага</small>
            </div>
          </div>

          <a href="/" className="back-site">
            ↗ Сайт руу буцах
          </a>
        </div>
      </aside>

      <section className="admin-main">
        <header className="topbar">
          <div>
            <span className="top-eyebrow">KINOPLUS / ADMIN</span>
            <h1>
              {activeTab === "overview"
                ? "Хяналтын самбар"
                : activeTab === "library"
                  ? "Киноны сан"
                  : editingIndex !== null
                    ? "Кино засах"
                    : "Шинэ кино нэмэх"}
            </h1>
          </div>

          <div className="top-right">
            <span className="live-dot" />
            Систем ажиллаж байна
            <a href="/" className="site-button">
              Сайт үзэх ↗
            </a>
          </div>
        </header>

        {notice && (
          <div className="notice" role="status">
            {notice}
            <button onClick={() => setNotice("")}>✕</button>
          </div>
        )}

        {!loaded ? (
          <div className="loading">Мэдээлэл уншиж байна...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="content">
                <div className="welcome">
                  <div>
                    <span className="gold-kicker">ТАВТАЙ МОРИЛ</span>
                    <h2>
                      Таны кино ертөнц,
                      <br />
                      <em>нэг дороос.</em>
                    </h2>
                    <p>
                      KINOplus контентоо эндээс хялбар удирдаарай.
                    </p>
                  </div>
                  <div className="welcome-mark">
                    K<span>+</span>
                  </div>
                </div>

                <div className="stats-grid">
                  <article className="stat-card">
                    <span className="stat-icon">▤</span>
                    <small>НИЙТ КИНО</small>
                    <strong>{movies.length}</strong>
                    <p>Киноны санд бүртгэлтэй</p>
                  </article>

                  <article className="stat-card">
                    <span className="stat-icon">▶</span>
                    <small>ВИДЕО ID-ТАЙ</small>
                    <strong>{withVideo}</strong>
                    <p>Видео холбоос бүртгэсэн</p>
                  </article>

                  <article className="stat-card">
                    <span className="stat-icon">◷</span>
                    <small>ВИДЕО ДУТУУ</small>
                    <strong>{withoutVideo}</strong>
                    <p>Видео ID оруулах шаардлагатай</p>
                  </article>

                  <article className="stat-card">
                    <span className="stat-icon">◇</span>
                    <small>АНГИЛАЛ</small>
                    <strong>{genreCount}</strong>
                    <p>Ашиглаж буй төрөл</p>
                  </article>
                </div>

                <div className="section-head">
                  <div>
                    <span className="gold-kicker">СҮҮЛИЙН БҮРТГЭЛ</span>
                    <h2>Сүүлд нэмэгдсэн кинонууд</h2>
                  </div>

                  <button
                    className="text-button"
                    onClick={() => setActiveTab("library")}
                  >
                    Бүгдийг харах →
                  </button>
                </div>

                {movies.length === 0 ? (
                  <div className="empty-state">
                    <div>＋</div>
                    <h3>Киноны сан одоогоор хоосон байна</h3>
                    <p>
                      Эхний киногоо нэмээд KINOplus сангаа бүрдүүлээрэй.
                    </p>
                    <button
                      className="gold-button"
                      onClick={() => setActiveTab("add")}
                    >
                      ＋ Кино нэмэх
                    </button>
                  </div>
                ) : (
                  <div className="recent-list">
                    {movies.slice(-4).reverse().map((movie, i) => (
                      <div className="recent-row" key={`${movie.title}-${i}`}>
                        <img src={movie.poster} alt={movie.title} />
                        <div className="recent-info">
                          <strong>{movie.title}</strong>
                          <small>
                            {movie.year} · {movie.genre}
                          </small>
                        </div>
                        <span
                          className={`status ${
                            movie.videoId ? "ok" : "missing"
                          }`}
                        >
                          {movie.videoId ? "Видео бэлэн" : "Видео дутуу"}
                        </span>
                        <button
                          className="icon-button"
                          onClick={() => editMovie(movies.length - 1 - i)}
                          aria-label="Засах"
                        >
                          ✎
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {activeTab === "series" && (
  <div className="content">
    <div className="section-head">
      <div>
        <span className="gold-kicker">ЦУВРАЛЫН УДИРДЛАГА</span>
        <h2>Цувралын сан</h2>
        <p>Нийт {series.length} цуврал бүртгэлтэй байна.</p>
      </div>
    </div>

    <div className="movie-grid">
      {series.map((item, index) => (
        <div className="movie-card" key={index}>
          <img src={item.poster} alt={item.title} />
          <h3>{item.title}</h3>
          <p>{item.year} · {item.genre}</p>
          <p>{item.seasons} бүлэг</p>
          <div className="card-actions">
  <button
    onClick={() => {
      setSeriesForm(item);
      setEditingSeriesIndex(index);
      setActiveTab("seriesEdit");
    }}
  >
    ✏️ Засах
  </button>

  <button
    onClick={() => {
      if (confirm(`${item.title} цувралыг устгах уу?`)) {
        setSeries(series.filter((_, i) => i !== index));
      }
    }}
  >
    🗑️ Устгах
  </button>
</div>
        </div>
      ))}
    </div>
  </div>
)}
               {activeTab === "add" && (
              <div className="content form-content">
                <div className="section-head">
                  <div>
                    <span className="gold-kicker">КОНТЕНТ УДИРДЛАГА</span>
                    <h2>
                      {editingIndex !== null
                        ? "Киноны мэдээлэл засах"
                        : "Киноны санд шинэ бүтээл нэмэх"}
                    </h2>
                    <p>Шаардлагатай мэдээллийг бөглөж хадгална уу.</p>
                  </div>
                </div>

                <div className="form-layout">
                  <section className="panel">
                    <h3>Үндсэн мэдээлэл</h3>

                    <label>
                      Киноны нэр
                      <input
                        value={form.title}
                        onChange={(e) => updateForm("title", e.target.value)}
                        placeholder="Жишээ: Interstellar"
                      />
                    </label>

                    <div className="two-fields">
                      <label>
                        Гарсан он
                        <input
                          value={form.year}
                          onChange={(e) => updateForm("year", e.target.value)}
                          placeholder="2024"
                          inputMode="numeric"
                        />
                      </label>

                      <label>
                        Киноны ангилал
                        <select
                          value={form.genre}
                          onChange={(e) => updateForm("genre", e.target.value)}
                        >
                          {GENRES.map((genre) => (
                            <option key={genre} value={genre}>
                              {genre}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div className="language-options">
  <span className="language-title">
    Киноны хэлний тохиргоо
  </span>

  <label className="language-check">
    <input
      type="checkbox"
      checked={form.mongolianAudio}
      onChange={(e) =>
        updateForm("mongolianAudio", e.target.checked)
      }
    />
    <span>🇲🇳 Монгол хэлээр</span>
  </label>

  <label className="language-check">
    <input
      type="checkbox"
      checked={form.mongolianSubtitle}
      onChange={(e) =>
        updateForm("mongolianSubtitle", e.target.checked)
      }
    />
    <span>💬 Монгол хадмалтай</span>
  </label>
</div>

                    <label>
                      Постер зургийн URL
                      <input
                        value={form.poster}
                        onChange={(e) => updateForm("poster", e.target.value)}
                        placeholder="https://..."
                      />
                    </label>

                    <label>
                      Bunny Stream Video ID
                      <input
                        value={form.videoId}
                        onChange={(e) => updateForm("videoId", e.target.value)}
                        placeholder="Видео ID оруулна уу"
                      />
                    </label>

                    <p className="hint">
                      Видео ID байхгүй бол хоосон үлдээж болно.
                    </p>

                    <div className="form-actions">
                    <div className="panel" style={{ marginTop: "20px" }}>
  <h3>🎬 Улирал, анги болон Video ID</h3>

  <button
    type="button"
    className="gold-button"
    onClick={() => {
      setSeriesForm((current) => ({
        ...current,
        episodes: [
          ...(current.episodes ?? []),
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            seasonNumber: 1,
            episodeNumber:
              (current.episodes ?? []).filter(
                (ep) => ep.seasonNumber === 1
              ).length + 1,
            title: "",
            videoId: "",
          },
        ],
      }));
    }}
  >
    ＋ Анги нэмэх
  </button>

  {(seriesForm.episodes ?? []).map((episode, index) => (
    <div
      key={episode.id}
      style={{
        border: "1px solid #444",
        padding: "15px",
        borderRadius: "10px",
        marginTop: "15px",
      }}
    >
      <h4>
        {episode.seasonNumber}-р улирал · {episode.episodeNumber}-р анги
      </h4>

      <div className="two-fields">
        <label>
          Улирлын дугаар
          <input
            type="number"
            min="1"
            value={episode.seasonNumber}
            onChange={(e) => {
              const value = Number(e.target.value);
              setSeriesForm((current) => ({
                ...current,
                episodes: (current.episodes ?? []).map((ep, i) =>
                  i === index ? { ...ep, seasonNumber: value } : ep
                ),
              }));
            }}
          />
        </label>

        <label>
          Ангийн дугаар
          <input
            type="number"
            min="1"
            value={episode.episodeNumber}
            onChange={(e) => {
              const value = Number(e.target.value);
              setSeriesForm((current) => ({
                ...current,
                episodes: (current.episodes ?? []).map((ep, i) =>
                  i === index ? { ...ep, episodeNumber: value } : ep
                ),
              }));
            }}
          />
        </label>
      </div>

      <label>
        Ангийн нэр
        <input
          value={episode.title}
          placeholder="Жишээ: Pilot"
          onChange={(e) => {
            const value = e.target.value;
            setSeriesForm((current) => ({
              ...current,
              episodes: (current.episodes ?? []).map((ep, i) =>
                i === index ? { ...ep, title: value } : ep
              ),
            }));
          }}
        />
      </label>

      <label>
        Bunny Stream Video ID
        <input
          value={episode.videoId}
          placeholder="Энэ ангийн Video ID"
          onChange={(e) => {
            const value = e.target.value;
            setSeriesForm((current) => ({
              ...current,
              episodes: (current.episodes ?? []).map((ep, i) =>
                i === index ? { ...ep, videoId: value } : ep
              ),
            }));
          }}
        />
      </label>

      <button
        type="button"
        className="ghost-button"
        onClick={() => {
          setSeriesForm((current) => ({
            ...current,
            episodes: (current.episodes ?? []).filter(
              (_, i) => i !== index
            ),
          }));
        }}
      >
        🗑️ Энэ ангийг устгах
      </button>
    </div>
  ))}
</div>  
                      <button className="gold-button" onClick={saveMovie}>
                        {editingIndex !== null
                          ? "Өөрчлөлт хадгалах"
                          : "＋ Кино нэмэх"}
                      </button>

                      {editingIndex !== null && (
                        <button
                          className="ghost-button"
                          onClick={cancelEdit}
                        >
                          Болих
                        </button>
                      )}
                    </div>
                  </section>

                  <section className="panel preview-panel">
                    <h3>Постерын харагдац</h3>

                    <div className="poster-preview">
                      {form.poster ? (
                        <img
                          src={form.poster}
                          alt="Постерын урьдчилсан харагдац"
                        />
                      ) : (
                        <div className="poster-placeholder">
                          ▧
                          <span>Постерын URL оруулна уу</span>
                        </div>
                      )}
                    </div>

                    <h4>{form.title || "Киноны нэр"}</h4>
                    <p>
                      <div className="preview-languages">
  {form.mongolianAudio && (
    <span>🇲🇳 Монгол хэл</span>
  )}

  {form.mongolianSubtitle && (
    <span>💬 Монгол хадмал</span>
  )}
</div>
                      {form.year || "Он"} · {form.genre}
                    </p>
                  </section>
                </div>
              </div>
            )}
{activeTab === "series" && (
  <div className="content">
    <div className="section-head">
      <div>
        <span className="gold-kicker">ЦУВРАЛЫН УДИРДЛАГА</span>
        <h2>Цувралын сан</h2>
        <p>Цуврал нэмэх, засах, устгах боломжтой.</p>
      </div>

      <button
        className="gold-button"
        onClick={() => {
          setEditingSeriesIndex(null);
          setSeriesForm({
            title: "",
            year: new Date().getFullYear(),
            genre: "Drama",
            seasons: 1,
            poster: "",
            description: "",
            status: "Үргэлжилж буй",
            mongolianAudio: false,
            mongolianSubtitle: false,
          });
        }}
      >
        ＋ Шинэ цуврал
      </button>
    </div>

    <div className="form-layout">
      <section className="panel">
        <h3>
          {editingSeriesIndex !== null
            ? "Цуврал засах"
            : "Шинэ цуврал нэмэх"}
        </h3>

        <label>
          Цувралын нэр
          <input
            value={seriesForm.title}
            onChange={(e) =>
              setSeriesForm({ ...seriesForm, title: e.target.value })
            }
            placeholder="Жишээ: Breaking Bad"
          />
        </label>

        <div className="two-fields">
          <label>
            Гарсан он
            <input
              type="number"
              value={seriesForm.year}
              onChange={(e) =>
                setSeriesForm({
                  ...seriesForm,
                  year: Number(e.target.value),
                })
              }
            />
          </label>

          <label>
            Улирлын тоо
            <input
              type="number"
              min="1"
              value={seriesForm.seasons}
              onChange={(e) =>
                setSeriesForm({
                  ...seriesForm,
                  seasons: Number(e.target.value),
                })
              }
            />
          </label>
        </div>

        <label>
          Ангилал
          <input
            value={seriesForm.genre}
            onChange={(e) =>
              setSeriesForm({ ...seriesForm, genre: e.target.value })
            }
          />
        </label>

        <label>
          Постерын URL
          <input
            value={seriesForm.poster}
            onChange={(e) =>
              setSeriesForm({ ...seriesForm, poster: e.target.value })
            }
            placeholder="https://..."
          />
        </label>

        <label>
          Тайлбар
          <textarea
            value={seriesForm.description}
            onChange={(e) =>
              setSeriesForm({
                ...seriesForm,
                description: e.target.value,
              })
            }
            rows={4}
          />
        </label>

        <label>
          Төлөв
          <select
            value={seriesForm.status}
            onChange={(e) =>
              setSeriesForm({ ...seriesForm, status: e.target.value })
            }
          >
            <option value="Үргэлжилж буй">Үргэлжилж буй</option>
            <option value="Дууссан">Дууссан</option>
          </select>
        </label>

        <div className="language-options">
          <label className="language-check">
            <input
              type="checkbox"
              checked={seriesForm.mongolianAudio}
              onChange={(e) =>
                setSeriesForm({
                  ...seriesForm,
                  mongolianAudio: e.target.checked,
                })
              }
            />
            <span>🇲🇳 Монгол хэлээр</span>
          </label>

          <label className="language-check">
            <input
              type="checkbox"
              checked={seriesForm.mongolianSubtitle}
              onChange={(e) =>
                setSeriesForm({
                  ...seriesForm,
                  mongolianSubtitle: e.target.checked,
                })
              }
            />
            <span>💬 Монгол хадмалтай</span>
          </label>
        </div>
аах кодыг нэм:
<div className="panel" style={{ marginTop: "20px" }}>
  <h3>🎬 Улирал, анги болон Video ID</h3>

  <button
    type="button"
    className="gold-button"
    onClick={() => {
      setSeriesForm((current) => ({
        ...current,
        episodes: [
          ...(current.episodes ?? []),
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            seasonNumber: 1,
            episodeNumber:
              (current.episodes ?? []).filter(
                (ep) => ep.seasonNumber === 1
              ).length + 1,
            title: "",
            videoId: "",
          },
        ],
      }));
    }}
  >
    ＋ Анги нэмэх
  </button>

  {(seriesForm.episodes ?? []).map((episode, index) => (
    <div key={episode.id} style={{
      border: "1px solid #444",
      padding: "15px",
      borderRadius: "10px",
      marginTop: "15px",
    }}>
      <h4>
        {episode.seasonNumber}-р улирал · {episode.episodeNumber}-р анги
      </h4>

      <div className="two-fields">
        <label>
          Улирлын дугаар
          <input
            type="number"
            min="1"
            value={episode.seasonNumber}
            onChange={(e) => {
              const value = Number(e.target.value);
              setSeriesForm((current) => ({
                ...current,
                episodes: (current.episodes ?? []).map((ep, i) =>
                  i === index ? { ...ep, seasonNumber: value } : ep
                ),
              }));
            }}
          />
        </label>

        <label>
          Ангийн дугаар
          <input
            type="number"
            min="1"
            value={episode.episodeNumber}
            onChange={(e) => {
              const value = Number(e.target.value);
              setSeriesForm((current) => ({
                ...current,
                episodes: (current.episodes ?? []).map((ep, i) =>
                  i === index ? { ...ep, episodeNumber: value } : ep
                ),
              }));
            }}
          />
        </label>
      </div>

      <label>
        Ангийн нэр
        <input
          value={episode.title}
          placeholder="Жишээ: Pilot"
          onChange={(e) => {
            const value = e.target.value;
            setSeriesForm((current) => ({
              ...current,
              episodes: (current.episodes ?? []).map((ep, i) =>
                i === index ? { ...ep, title: value } : ep
              ),
            }));
          }}
        />
      </label>

      <label>
        Bunny Stream Video ID
        <input
          value={episode.videoId}
          placeholder="Энэ ангийн Video ID"
          onChange={(e) => {
            const value = e.target.value;
            setSeriesForm((current) => ({
              ...current,
              episodes: (current.episodes ?? []).map((ep, i) =>
                i === index ? { ...ep, videoId: value } : ep
              ),
            }));
          }}
        />
      </label>

      <button
        type="button"
        className="ghost-button"
        onClick={() => {
          setSeriesForm((current) => ({
            ...current,
            episodes: (current.episodes ?? []).filter(
              (_, i) => i !== index
            ),
          }));
        }}
      >
        🗑️ Энэ ангийг устгах
      </button>
    </div>
  ))}
</div>
        <div className="form-actions">
          <button
            className="gold-button"
            onClick={() => {
              if (!seriesForm.title.trim()) {
                setNotice("Цувралын нэрээ оруулна уу.");
                return;
              }

              const updatedSeries =
                editingSeriesIndex !== null
                  ? series.map((item, index) =>
                      index === editingSeriesIndex ? seriesForm : item
                    )
                  : [...series, seriesForm];

              setSeries(updatedSeries);
              localStorage.setItem(
                SERIES_STORAGE_KEY,
                JSON.stringify(updatedSeries)
              );

              setEditingSeriesIndex(null);
              setSeriesForm({
                title: "",
                year: new Date().getFullYear(),
                genre: "Drama",
                seasons: 1,
                poster: "",
                description: "",
                status: "Үргэлжилж буй",
                mongolianAudio: false,
                mongolianSubtitle: false,
              });

              setNotice("Цувралын мэдээлэл хадгалагдлаа.");
            }}
          >
            {editingSeriesIndex !== null
              ? "Өөрчлөлт хадгалах"
              : "＋ Цуврал нэмэх"}
          </button>

          {editingSeriesIndex !== null && (
            <button
              className="ghost-button"
              onClick={() => {
                setEditingSeriesIndex(null);
                setSeriesForm({
                  title: "",
                  year: new Date().getFullYear(),
                  genre: "Drama",
                  seasons: 1,
                  poster: "",
                  description: "",
                  status: "Үргэлжилж буй",
                  mongolianAudio: false,
                  mongolianSubtitle: false,
                });
              }}
            >
              Болих
            </button>
          )}
        </div>
      </section>

      <section className="panel">
        <h3>Оруулсан цувралууд ({series.length})</h3>

        {series.map((item, index) => (
          <div
            key={`${item.title}-${index}`}
            className="movie-cell"
            style={{
              justifyContent: "space-between",
              marginBottom: "14px",
              gap: "12px",
            }}
          >
            <div className="movie-cell">
              <img src={item.poster} alt={item.title} />
              <div>
                <strong>{item.title}</strong>
                <p>{item.year} · {item.seasons} улирал</p>
              </div>
            </div>

            <div className="row-actions">
              <button
                className="edit-button"
                onClick={() => {
                  setSeriesForm({ ...item });
                  setEditingSeriesIndex(index);
                }}
              >
                Засах
              </button>

              <button
                className="delete-button"
                onClick={() => {
                  if (confirm("Энэ цувралыг устгах уу?")) {
                    const updatedSeries = series.filter(
                      (_, i) => i !== index
                    );
                    setSeries(updatedSeries);
                    localStorage.setItem(
                      SERIES_STORAGE_KEY,
                      JSON.stringify(updatedSeries)
                    );
                    setNotice("Цуврал устгагдлаа.");
                  }
                }}
              >
                Устгах
              </button>
            </div>
          </div>
        ))}
      </section>
    </div>
  </div>
)}
            {activeTab === "library" && (
              <div className="content">
                <div className="section-head">
                  <div>
                    <span className="gold-kicker">БҮХ КОНТЕНТ</span>
                    <h2>Киноны сан</h2>
                    <p>Нэмсэн кинонуудаа хайж, засаж эсвэл устгана уу.</p>
                  </div>

                  <button
                    className="gold-button"
                    onClick={() => {
                      cancelEdit();
                      setActiveTab("add");
                    }}
                  >
                    ＋ Кино нэмэх
                  </button>
                </div>

                <div className="toolbar">
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Киноны нэр, он, ангиллаар хайх..."
                  />

                  <select
                    value={filterGenre}
                    onChange={(e) => setFilterGenre(e.target.value)}
                  >
                    <option value="Бүх ангилал">Бүх ангилал</option>
                    {GENRES.map((genre) => (
                      <option key={genre} value={genre}>
                        {genre}
                      </option>
                    ))}
                  </select>

                  <span>
                    {filteredMovies.length} / {movies.length}
                  </span>
                </div>

                {filteredMovies.length === 0 ? (
                  <div className="empty-state">
                    <div>⌕</div>
                    <h3>Кино олдсонгүй</h3>
                    <p>Хайлтын үг эсвэл ангиллаа өөрчилж үзээрэй.</p>
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>КИНО</th>
                          <th>ОН</th>
                          <th>АНГИЛАЛ</th>
                          <th>ВИДЕО</th>
                          <th>ҮЙЛДЭЛ</th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredMovies.map(({ movie, index }) => (
                          <tr key={`${movie.title}-${index}`}>
                            <td>
                              <div className="movie-cell">
                                <img src={movie.poster} alt={movie.title} />
                                <strong>{movie.title}</strong>
                              </div>
                            </td>

                            <td>{movie.year}</td>

                            <td>
                              <span className="genre-tag">
                                {movie.genre}
                              </span>
                            </td>

                            <td>
                              <span
                                className={`status ${
                                  movie.videoId ? "ok" : "missing"
                                }`}
                              >
                                {movie.videoId ? "Бэлэн" : "Дутуу"}
                              </span>
                            </td>

                            <td>
                              <div className="row-actions">
                                <button
                                  className="edit-button"
                                  onClick={() => editMovie(index)}
                                >
                                  Засах
                                </button>

                                <button
                                  className="delete-button"
                                  onClick={() => deleteMovie(index)}
                                >
                                  Устгах
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
              </>
        )}

        <footer className="admin-footer">
          © 2026 KINOplus · Админ удирдлагын систем
        </footer>
      </section>

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          background: #080a10;
          color: #f4f1e9;
          font-family: Arial, sans-serif;
        }

        .admin-shell {
          min-height: 100vh;
          background: #080a10;
        }

        .sidebar {
          position: fixed;
          top: 0;
          left: 0;
          width: 250px;
          height: 100vh;
          padding: 30px 18px;
          border-right: 1px solid rgba(255,255,255,.08);
          background: rgba(13,17,26,.96);
          backdrop-filter: blur(20px);
          z-index: 20;
          display: flex;
          flex-direction: column;
        }

        .brand {
          display: block;
          padding: 0 13px 35px;
          color: #fff;
          font-size: 31px;
          font-weight: 900;
          font-style: italic;
          letter-spacing: -1.7px;
          text-decoration: none;
        }

        .brand span {
          color: #dfbd70;
        }

        .brand small {
          display: block;
          margin-top: 5px;
          color: #737987;
          font-size: 9px;
          font-style: normal;
          letter-spacing: 2.3px;
        }

        .side-label {
          padding: 0 13px 12px;
          color: #686f7d;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .side-link {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 13px;
          margin: 3px 0;
          padding: 13px;
          border: 1px solid transparent;
          border-radius: 7px;
          color: #a9afba;
          background: transparent;
          text-align: left;
          font-size: 12px;
          cursor: pointer;
          transition: .2s;
        }

        .side-link > span {
          width: 19px;
          color: #c9aa65;
          font-size: 17px;
          text-align: center;
        }

        .side-link b {
          margin-left: auto;
          color: #cdb16f;
          font-size: 10px;
        }

        .side-link:hover,
        .side-link.active {
          border-color: rgba(211,178,105,.16);
          color: #f2d997;
          background: linear-gradient(
            90deg,
            rgba(207,174,100,.14),
            rgba(207,174,100,.035)
          );
        }

        .sidebar-bottom {
          margin-top: auto;
        }

        .admin-profile {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 17px 10px;
          border-top: 1px solid rgba(255,255,255,.08);
        }

        .avatar {
          display: grid;
          width: 35px;
          height: 35px;
          place-items: center;
          border: 1px solid rgba(223,189,112,.4);
          border-radius: 50%;
          color: #e4c77f;
          background: rgba(223,189,112,.1);
          font-weight: 800;
        }

        .admin-profile strong,
        .admin-profile small {
          display: block;
        }

        .admin-profile strong {
          font-size: 11px;
        }

        .admin-profile small {
          margin-top: 4px;
          color: #777e8b;
          font-size: 9px;
        }

        .back-site {
          display: block;
          padding: 12px;
          color: #b9a06a;
          text-decoration: none;
          font-size: 11px;
        }

        .admin-main {
          min-height: 100vh;
          margin-left: 250px;
        }

        .topbar {
          position: sticky;
          top: 0;
          z-index: 10;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 22px 4.5%;
          border-bottom: 1px solid rgba(255,255,255,.08);
          background: rgba(8,10,16,.76);
          backdrop-filter: blur(20px);
        }

        .top-eyebrow,
        .gold-kicker {
          color: #c6a65e;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2.4px;
        }

        .topbar h1 {
          margin: 7px 0 0;
          font-size: 23px;
          letter-spacing: -.5px;
        }

        .top-right {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #8f978f;
          font-size: 10px;
        }

        .live-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #6dc58b;
          box-shadow: 0 0 12px #6dc58b;
        }

        .site-button {
          margin-left: 15px;
          padding: 10px 14px;
          border: 1px solid rgba(218,188,117,.3);
          border-radius: 5px;
          color: #e3c77f;
          text-decoration: none;
        }

        .content {
          max-width: 1450px;
          margin: auto;
          padding: 34px 4.5% 55px;
        }

        .welcome {
          position: relative;
          display: flex;
          justify-content: space-between;
          align-items: center;
          min-height: 220px;
          padding: 35px 5%;
          overflow: hidden;
          border: 1px solid rgba(220,190,120,.2);
          border-radius: 12px;
          background: linear-gradient(
            110deg,
            rgba(28,33,46,.96),
            rgba(18,22,32,.8)
          );
          box-shadow: 0 20px 60px rgba(0,0,0,.16);
        }

        .welcome h2 {
          margin: 12px 0 8px;
          font-size: clamp(28px,4vw,43px);
          line-height: 1.1;
          letter-spacing: -1.5px;
        }

        .welcome h2 em {
          color: #dfc27d;
          font-style: normal;
        }

        .welcome p,
        .section-head p {
          margin: 0;
          color: #9298a4;
          font-size: 12px;
          line-height: 1.7;
        }

        .welcome-mark {
          padding-right: 7%;
          color: rgba(224,194,125,.12);
          font-size: 130px;
          font-weight: 900;
          font-style: italic;
          letter-spacing: -15px;
        }

        .welcome-mark span {
          color: rgba(224,194,125,.4);
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4,minmax(0,1fr));
          gap: 15px;
          margin: 23px 0 43px;
        }

        .stat-card {
          position: relative;
          padding: 21px;
          border: 1px solid rgba(255,255,255,.08);
          border-radius: 9px;
          background: linear-gradient(
            145deg,
            rgba(25,31,44,.9),
            rgba(15,19,29,.9)
          );
        }

        .stat-icon {
          position: absolute;
          top: 17px;
          right: 18px;
          color: #d2b46d;
          font-size: 19px;
        }

        .stat-card small {
          color: #89909d;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.4px;
        }

        .stat-card strong {
          display: block;
          margin: 13px 0 5px;
          color: #f2dfad;
          font-size: 34px;
          font-weight: 600;
        }

        .stat-card p {
          margin: 0;
          color: #737b89;
          font-size: 10px;
        }

        .section-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 20px;
        }

        .section-head h2 {
          margin: 7px 0 6px;
          font-size: 23px;
          letter-spacing: -.5px;
        }

        .text-button {
          border: 0;
          color: #d9bb72;
          background: none;
          font-size: 11px;
          cursor: pointer;
        }

        .recent-list,
        .panel,
        .table-wrap {
          border: 1px solid rgba(255,255,255,.08);
          border-radius: 9px;
          background: rgba(18,23,34,.8);
        }

        .recent-row {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px 17px;
          border-bottom: 1px solid rgba(255,255,255,.055);
        }

        .recent-row:last-child {
          border: 0;
        }

        .recent-row img {
          width: 39px;
          height: 53px;
          object-fit: cover;
          border-radius: 4px;
          background: #242a37;
        }

        .recent-info {
          flex: 1;
        }

        .recent-info strong,
        .recent-info small {
          display: block;
        }

        .recent-info strong {
          font-size: 12px;
        }

        .recent-info small {
          margin-top: 5px;
          color: #818896;
          font-size: 10px;
        }

        .status {
          display: inline-flex;
          padding: 5px 8px;
          border-radius: 4px;
          font-size: 9px;
          font-weight: 700;
        }

        .status.ok {
          color: #8bd4a2;
          background: rgba(87,180,117,.1);
        }

        .status.missing {
          color: #e5b879;
          background: rgba(214,156,75,.1);
        }

        .icon-button {
          width: 30px;
          height: 30px;
          border: 1px solid rgba(255,255,255,.1);
          border-radius: 5px;
          color: #d7bb77;
          background: transparent;
          cursor: pointer;
        }

        .empty-state {
          padding: 55px 20px;
          border: 1px dashed rgba(220,190,120,.2);
          border-radius: 9px;
          text-align: center;
          background: rgba(255,255,255,.015);
        }

        .empty-state > div {
          color: #d5b66e;
          font-size: 34px;
        }

        .empty-state h3 {
          margin: 12px 0 7px;
          font-size: 15px;
        }

        .empty-state p {
          margin: 0 0 18px;
          color: #838b99;
          font-size: 11px;
        }

        .gold-button {
          padding: 12px 17px;
          border: 0;
          border-radius: 5px;
          color: #17140d;
          background: linear-gradient(135deg,#f0d994,#c49b4c);
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 5px 20px rgba(196,155,76,.12);
        }

        .gold-button:hover {
          filter: brightness(1.08);
        }

        .form-layout {
          display: grid;
          grid-template-columns: minmax(0,1.5fr) minmax(230px,.7fr);
          gap: 18px;
          align-items: start;
        }

        .panel {
          padding: 24px;
        }

        .panel h3 {
          margin: 0 0 23px;
          font-size: 15px;
        }

        .panel label {
          display: block;
          margin-bottom: 17px;
          color: #b8bfca;
          font-size: 10px;
          font-weight: 700;
        }

        .panel input,
        .panel select,
        .toolbar input,
        .toolbar select {
          display: block;
          width: 100%;
          margin-top: 8px;
          padding: 13px 14px;
          border: 1px solid #30394a;
          border-radius: 5px;
          outline: none;
          color: #f2f1ed;
          background: #0b101a;
          font-size: 11px;
        }

        .panel input:focus,
        .panel select:focus,
        .toolbar input:focus,
        .toolbar select:focus {
          border-color: #c5a55e;
          box-shadow: 0 0 0 3px rgba(197,165,94,.08);
        }

        .panel input::placeholder,
        .toolbar input::placeholder {
          color: #666e7c;
        }

        .panel select option,
        .toolbar select option {
          background: #111827;
        }

        .two-fields {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 13px;
        }

        .hint {
          margin: -4px 0 18px;
          color: #777f8e;
          font-size: 10px;
        }

        .form-actions {
          display: flex;
          gap: 10px;
        }

        .ghost-button {
          padding: 11px 17px;
          border: 1px solid rgba(255,255,255,.15);
          border-radius: 5px;
          color: #c4c8cf;
          background: transparent;
          font-size: 11px;
          cursor: pointer;
        }

        .poster-preview {
          display: grid;
          min-height: 270px;
          place-items: center;
          overflow: hidden;
          border: 1px dashed rgba(255,255,255,.13);
          border-radius: 6px;
          background: #0b101a;
        }

        .poster-preview img {
          width: 100%;
          max-height: 330px;
          object-fit: contain;
        }

        .poster-placeholder {
          display: grid;
          gap: 9px;
          place-items: center;
          color: #606978;
          font-size: 32px;
        }

        .poster-placeholder span {
          font-size: 10px;
        }

        .preview-panel h4 {
          margin: 15px 0 6px;
          font-size: 14px;
        }

        .preview-panel > p {
          margin: 0 0 12px;
          color: #89909b;
          font-size: 10px;
        }
.preview-languages {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 12px;
}

.preview-languages span {
  padding: 6px 9px;
  border-radius: 5px;
  color: #e5ce91;
  background: rgba(215,185,112,.12);
  font-size: 10px;
}
        .toolbar {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 20px 0 15px;
        }

        .toolbar input {
          flex: 1;
          margin: 0;
        }

        .toolbar select {
          width: 190px;
          margin: 0;
        }

        .toolbar > span {
          color: #858c98;
          font-size: 10px;
          white-space: nowrap;
        }

        .table-wrap {
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          min-width: 650px;
        }

        th {
          padding: 15px;
          text-align: left;
          color: #7e8795;
          font-size: 9px;
          letter-spacing: 1.2px;
          font-weight: 800;
          background: rgba(255,255,255,.02);
        }

        td {
          padding: 12px 15px;
          border-top: 1px solid rgba(255,255,255,.06);
          color: #b9bfca;
          font-size: 11px;
        }

        .movie-cell {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .movie-cell img {
          width: 35px;
          height: 47px;
          object-fit: cover;
          border-radius: 3px;
        }

        .movie-cell strong {
          color: #f0eee8;
          font-size: 11px;
        }

        .genre-tag {
          padding: 5px 8px;
          border: 1px solid rgba(215,185,112,.17);
          border-radius: 4px;
          color: #d5bb7d;
          background: rgba(215,185,112,.06);
          font-size: 9px;
        }

        .row-actions {
          display: flex;
          gap: 7px;
        }

        .edit-button,
        .delete-button {
          padding: 7px 10px;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 4px;
          color: #d6bd7d;
          background: transparent;
          font-size: 9px;
          cursor: pointer;
        }

        .delete-button {
          border-color: rgba(220,100,100,.2);
          color: #e38c8c;
        }

        .notice {
          position: relative;
          margin: 18px 4.5% 0;
          padding: 12px 40px 12px 15px;
          border: 1px solid rgba(218,188,117,.25);
          border-radius: 6px;
          color: #e6ce91;
          background: rgba(210,175,95,.08);
          font-size: 11px;
        }

        .notice button {
          position: absolute;
          right: 12px;
          top: 8px;
          border: 0;
          color: #d6c28e;
          background: none;
          cursor: pointer;
        }

        .loading {
          padding: 60px;
          text-align: center;
          color: #a8aeba;
          font-size: 12px;
        }

        .admin-footer {
          padding: 20px 4.5%;
          border-top: 1px solid rgba(255,255,255,.07);
          color: #646c79;
          font-size: 9px;
          text-align: center;
        }

        @media (max-width: 1000px) {
          .sidebar {
            width: 210px;
          }

          .admin-main {
            margin-left: 210px;
          }

          .stats-grid {
            grid-template-columns: repeat(2,1fr);
          }

          .form-layout {
            grid-template-columns: 1fr;
          }

          .preview-panel {
            max-width: 400px;
          }
        }
.language-options {
  margin: 18px 0;
  padding: 16px;
  border: 1px solid rgba(215,185,112,.2);
  border-radius: 7px;
  background: rgba(215,185,112,.04);
}

.language-title {
  display: block;
  margin-bottom: 13px;
  color: #dfc27d;
  font-size: 11px;
  font-weight: 800;
}

.panel .language-check {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 12px 0 0;
  color: #d7dbe3;
  font-size: 11px;
  cursor: pointer;
}

.panel .language-check input {
  display: inline-block;
  width: 17px;
  height: 17px;
  margin: 0;
  accent-color: #d5b66e;
  cursor: pointer;
}
        @media (max-width: 650px) {
          .sidebar {
            position: relative;
            width: 100%;
            height: auto;
            padding: 15px;
            display: block;
            border-right: 0;
            border-bottom: 1px solid rgba(255,255,255,.08);
          }

          .brand {
            padding: 0 5px 14px;
            font-size: 26px;
          }

          .brand small {
            display: inline;
            margin-left: 10px;
          }

          .side-label,
          .sidebar-bottom {
            display: none;
          }

          .side-link {
            display: inline-flex;
            width: auto;
            margin: 0 3px 0 0;
            padding: 9px 10px;
            font-size: 10px;
          }

          .side-link > span {
            display: none;
          }

          .admin-main {
            margin-left: 0;
          }

          .topbar {
            position: relative;
            align-items: flex-start;
            padding: 18px;
          }

          .topbar h1 {
            font-size: 19px;
          }

          .top-right {
            flex-wrap: wrap;
            justify-content: flex-end;
            font-size: 9px;
          }

          .site-button {
            margin-left: 0;
            padding: 8px;
          }

          .content {
            padding: 22px 15px 40px;
          }

          .welcome {
            min-height: 185px;
            padding: 24px;
          }

          .welcome-mark {
            padding: 0;
            font-size: 75px;
          }

          .stats-grid {
            gap: 9px;
            margin: 15px 0 32px;
          }

          .stat-card {
            padding: 15px;
          }

          .stat-card strong {
            font-size: 27px;
          }

          .stat-card p {
            font-size: 9px;
          }

          .section-head {
            align-items: flex-start;
          }

          .section-head h2 {
            font-size: 19px;
          }

          .two-fields {
            grid-template-columns: 1fr;
          }

          .toolbar {
            flex-wrap: wrap;
          }

          .toolbar input {
            flex-basis: 100%;
          }

          .toolbar select {
            flex: 1;
            width: auto;
          }

          .recent-row {
            gap: 9px;
            padding: 10px;
          }

          .recent-row .status {
            display: none;
          }

          .form-content .section-head {
            display: block;
          }
          .panel {
            padding: 17px;
          }
          .admin-footer {
            padding: 18px 10px;
          }
        }
      `}</style>
    </main>
  );
}