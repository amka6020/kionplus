"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

type Movie = {
  title: string;
  year: string;
  genre: string;
  poster: string;
  description?: string;
  videoId: string;
  abyssUrl?: string;
  mongolianAudio?: boolean;
  mongolianSubtitle?: boolean;
};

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
  mongolianAudio: boolean;
  mongolianSubtitle: boolean;
  episodes: Episode[];
};

const STORAGE_KEY = "kinoplus-movies";
const SERIES_STORAGE_KEY = "kinoplus-series";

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

const emptyMovieForm = {
  title: "",
  year: "",
  genre: "Hollywood",
  poster: "",
  videoId: "",
  abyssUrl: "",
  mongolianAudio: false,
  mongolianSubtitle: false,
};

const createEmptySeries = (): Series => ({
  title: "",
  year: 2026,
  genre: "Драм",
  seasons: 1,
  poster: "",
  description: "",
  status: "Үргэлжилж буй",
  mongolianAudio: false,
  mongolianSubtitle: false,
  episodes: [],
});

export default function AdminPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [series, setSeries] = useState<Series[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [movieForm, setMovieForm] = useState(emptyMovieForm);
  const [seriesForm, setSeriesForm] = useState<Series>(createEmptySeries());

  const [editingMovieIndex, setEditingMovieIndex] = useState<number | null>(null);
  const [editingSeriesIndex, setEditingSeriesIndex] = useState<number | null>(null);

  const [search, setSearch] = useState("");
  const [filterGenre, setFilterGenre] = useState("Бүх ангилал");
  const [seriesSearch, setSeriesSearch] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [notice, setNotice] = useState("");
  const [authReady, setAuthReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [membershipRequests, setMembershipRequests] = useState<any[]>([]);
  const [membershipLoading, setMembershipLoading] = useState(false);
  const [membershipBusyId, setMembershipBusyId] = useState<string | null>(null);
  const [paymentUsers, setPaymentUsers] = useState<any[]>([]);
  const [paymentCodeLoading, setPaymentCodeLoading] = useState(false);
  const [paymentCode, setPaymentCode] = useState("");
  const [paymentMonths, setPaymentMonths] = useState("1");
  const [paymentActivating, setPaymentActivating] = useState(false);

  async function loadMembershipRequests() {
    setMembershipLoading(true);
    try {
      const response = await fetch("/api/admin/memberships", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Хүсэлт уншиж чадсангүй.");
      setMembershipRequests(Array.isArray(data.requests) ? data.requests : []);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Төлбөрийн хүсэлт уншихад алдаа гарлаа.");
    } finally {
      setMembershipLoading(false);
    }
  }

  async function reviewMembership(id: string, decision: "approve" | "reject") {
    const prompt = decision === "approve" ? "Энэ төлбөрийг зөвшөөрч гишүүнчлэл идэвхжүүлэх үү?" : "Энэ төлбөрийн хүсэлтийг татгалзах уу?";
    if (!window.confirm(prompt)) return;
    setMembershipBusyId(id);
    try {
      const response = await fetch("/api/admin/memberships", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, decision }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Үйлдэл амжилтгүй боллоо.");
      setNotice(decision === "approve" ? "Төлбөр баталгаажлаа. Гишүүнчлэл идэвхжлээ." : "Төлбөрийн хүсэлт татгалзагдлаа.");
      await loadMembershipRequests();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Алдаа гарлаа.");
    } finally {
      setMembershipBusyId(null);
    }
  }

  async function loadPaymentCodes() {
    setPaymentCodeLoading(true);
    try {
      const response = await fetch("/api/admin/payment-codes", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Кодын жагсаалт уншиж чадсангүй.");
      setPaymentUsers(Array.isArray(data.users) ? data.users : []);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Кодын жагсаалт уншихад алдаа гарлаа.");
    } finally { setPaymentCodeLoading(false); }
  }

  async function activatePaymentCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!paymentCode.trim()) { setNotice("Хэрэглэгчийн төлбөрийн кодыг оруулна уу."); return; }
    if (!window.confirm(`${paymentCode.toUpperCase()} кодод ${paymentMonths} сарын эрх нээх үү? Банкны гүйлгээг шалгасан эсэхээ баталгаажуулна уу.`)) return;
    setPaymentActivating(true);
    try {
      const response = await fetch("/api/admin/payment-codes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: paymentCode, months: Number(paymentMonths) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Эрх идэвхжүүлэхэд алдаа гарлаа.");
      setNotice(data.message || "Гишүүнчлэл идэвхжлээ."); setPaymentCode(""); await loadPaymentCodes();
    } catch (error) { setNotice(error instanceof Error ? error.message : "Алдаа гарлаа."); }
    finally { setPaymentActivating(false); }
  }

  useEffect(() => {
    if (authenticated && activeTab === "memberships") loadPaymentCodes();
  }, [authenticated, activeTab]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled) {
          setAuthenticated(data.authenticated === true);
          setAuthReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) setAuthReady(true);
      });
    return () => { cancelled = true; };
  }, []);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginBusy(true);
    setLoginError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: loginPassword }),
      });
      if (!response.ok) throw new Error("Нууц үг буруу байна.");
      setAuthenticated(true);
      setLoginPassword("");
    } catch {
      setLoginError("Нууц үг буруу эсвэл серверийн алдаа гарлаа.");
    } finally {
      setLoginBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setLoaded(false);
  }

  // Төвлөрсөн сангаас уншина. Хуучин Chrome localStorage-д байгаа өгөгдлийг
  // сервер хоосон үед нэг удаа төвлөрсөн санд шилжүүлнэ.
  useEffect(() => {
    if (!authenticated) return;
    let cancelled = false;

    async function loadContent() {
      try {
        const response = await fetch("/api/content", { cache: "no-store" });
        if (!response.ok) throw new Error(`API ${response.status}`);
        const cloud = await response.json();
        const cloudMovies = Array.isArray(cloud.movies) ? cloud.movies : [];
        const cloudSeries = Array.isArray(cloud.series) ? cloud.series : [];
        const localMoviesRaw = localStorage.getItem(STORAGE_KEY);
        const localSeriesRaw = localStorage.getItem(SERIES_STORAGE_KEY);
        const localMoviesParsed: unknown = localMoviesRaw ? JSON.parse(localMoviesRaw) : [];
        const localSeriesParsed: unknown = localSeriesRaw ? JSON.parse(localSeriesRaw) : [];
        const localMovies = Array.isArray(localMoviesParsed) ? localMoviesParsed as Movie[] : [];
        const localSeries = Array.isArray(localSeriesParsed) ? localSeriesParsed as Series[] : [];

        // Merge instead of replacing: Chrome's older localStorage may contain
        // records missing from the shared database. Keep every unique title/year.
        const movieKey = (item: Movie) => `${String(item.title ?? "").trim().toLowerCase()}::${String(item.year ?? "").trim()}`;
        const seriesKey = (item: Series) => `${String(item.title ?? "").trim().toLowerCase()}::${String(item.year ?? "").trim()}`;
        const mergeByKey = <T,>(localItems: T[], cloudItems: T[], keyOf: (item: T) => string): T[] => {
          const merged = new Map<string, T>();
          for (const item of localItems) merged.set(keyOf(item), item);
          for (const item of cloudItems) {
            const key = keyOf(item);
            merged.set(key, merged.has(key) ? { ...merged.get(key), ...item } : item);
          }
          return [...merged.values()].filter((item) => keyOf(item).split("::")[0]);
        };
        const mergedMovies = mergeByKey(localMovies, cloudMovies, movieKey);
        const mergedSeries = mergeByKey(localSeries, cloudSeries, seriesKey);
        const needsMigration = mergedMovies.length !== cloudMovies.length || mergedSeries.length !== cloudSeries.length;
        if (needsMigration) {
          const migrate = await fetch("/api/content", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ movies: mergedMovies, series: mergedSeries }),
          });
          if (!migrate.ok) throw new Error(`Migration ${migrate.status}`);
        }
        const cloudMoviesFinal = mergedMovies;
        const cloudSeriesFinal = mergedSeries;

        if (!cancelled) {
          setMovies(cloudMoviesFinal);
          setSeries(cloudSeriesFinal);
          setLoaded(true);
        }
      } catch (error) {
        console.error("KINOplus төвлөрсөн сан уншихад алдаа гарлаа:", error);
        // API тохиргоо хийгдээгүй үед одоогийн browser-ийн өгөгдлийг алдахгүй.
        try {
          const localMovies = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
          const localSeries = JSON.parse(localStorage.getItem(SERIES_STORAGE_KEY) || "[]");
          if (!cancelled) {
            setMovies(Array.isArray(localMovies) ? localMovies : []);
            setSeries(Array.isArray(localSeries) ? localSeries : []);
            setLoaded(true);
            setNotice("Төвлөрсөн сан холбогдоогүй байна. Render-ийн Supabase тохиргоог шалгана уу.");
          }
        } catch {
          if (!cancelled) { setLoaded(true); setNotice("Хадгалсан мэдээллийг уншихад алдаа гарлаа."); }
        }
      }
    }

    loadContent();
    return () => { cancelled = true; };
  }, [authenticated]);

  // Өөрчлөлтийг local backup болон төвлөрсөн санд хадгална.
  useEffect(() => {
    if (!authenticated || !loaded) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(movies));
    localStorage.setItem(SERIES_STORAGE_KEY, JSON.stringify(series));
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/content", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ movies, series }),
        });
        if (!response.ok) throw new Error(`Save ${response.status}`);
      } catch (error) {
        console.error("KINOplus мэдээлэл төвлөрсөн санд хадгалахад алдаа гарлаа:", error);
        setNotice("Хадгалалт серверт амжилтгүй боллоо. Render/Supabase тохиргоог шалгана уу.");
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [movies, series, loaded, authenticated]);

  const filteredMovies = useMemo(() => {
    const query = search.trim().toLowerCase();

    return movies
      .map((movie, index) => ({ movie, index }))
      .filter(({ movie }) => {
        const matchesSearch =
          !query ||
          String(movie.title ?? "").toLowerCase().includes(query) ||
          String(movie.year ?? "").toLowerCase().includes(query) ||
          String(movie.genre ?? "").toLowerCase().includes(query) ||
          String(movie.description ?? "").toLowerCase().includes(query);

        const matchesGenre =
          filterGenre === "Бүх ангилал" || movie.genre === filterGenre;

        return matchesSearch && matchesGenre;
      });
  }, [movies, search, filterGenre]);

  const filteredSeries = useMemo(() => {
    const query = seriesSearch.trim().toLowerCase();
    return series
      .map((item, index) => ({ item, index }))
      .filter(({ item }) =>
        !query ||
        String(item.title ?? "").toLowerCase().includes(query) ||
        String(item.year).includes(query) ||
        String(item.genre ?? "").toLowerCase().includes(query)
      );
  }, [series, seriesSearch]);

  const withVideo = movies.filter((movie) => movie.videoId.trim()).length;
  const withoutVideo = movies.length - withVideo;
  const genreCount = new Set(movies.map((movie) => movie.genre)).size;

  function showNotice(message: string) {
    setNotice(message);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetMovieForm() {
    setMovieForm({ ...emptyMovieForm });
    setEditingMovieIndex(null);
  }

  function resetSeriesForm() {
    setSeriesForm(createEmptySeries());
    setEditingSeriesIndex(null);
  }

  function saveMovie() {
    if (!movieForm.title.trim() || !movieForm.year.trim() || !movieForm.poster.trim()) {
      showNotice("Киноны нэр, гарсан он, постерын URL заавал оруулна уу.");
      return;
    }

    if (!/^https?:\/\//i.test(movieForm.poster.trim())) {
      showNotice("Постерын URL http:// эсвэл https:// гэж эхэлсэн байх ёстой.");
      return;
    }

    if (movieForm.abyssUrl.trim() && !/^https?:\/\//i.test(movieForm.abyssUrl.trim())) {
      showNotice("Abyss Player URL http:// эсвэл https:// гэж эхэлсэн байх ёстой.");
      return;
    }

    const movie: Movie = {
      ...movieForm,
      title: movieForm.title.trim(),
      year: movieForm.year.trim(),
      poster: movieForm.poster.trim(),
      videoId: movieForm.videoId.trim(),
      abyssUrl: movieForm.abyssUrl.trim(),
    };

    if (editingMovieIndex !== null) {
      setMovies((current) =>
        current.map((item, index) => index === editingMovieIndex ? movie : item)
      );
      showNotice("Киноны мэдээлэл шинэчлэгдлээ.");
    } else {
      setMovies((current) => [...current, movie]);
      showNotice("Шинэ кино амжилттай нэмэгдлээ.");
    }

    resetMovieForm();
    setActiveTab("library");
  }

  function editMovie(index: number) {
    const movie = movies[index];
    setMovieForm({
      title: movie.title,
      year: movie.year,
      genre: movie.genre,
      poster: movie.poster,
      videoId: movie.videoId,
      abyssUrl: movie.abyssUrl ?? "",
      mongolianAudio: movie.mongolianAudio ?? false,
      mongolianSubtitle: movie.mongolianSubtitle ?? false,
    });
    setEditingMovieIndex(index);
    setActiveTab("addMovie");
    setNotice("");
  }

  function deleteMovie(index: number) {
    if (!window.confirm(`“${movies[index].title}” киног устгах уу?`)) return;

    setMovies((current) => current.filter((_, i) => i !== index));
    if (editingMovieIndex === index) resetMovieForm();
    showNotice("Кино устгагдлаа.");
  }

  function addEpisode() {
    setSeriesForm((current) => {
      const seasonNumber = 1;
      const nextEpisode =
        current.episodes.filter((episode) => episode.seasonNumber === seasonNumber).length + 1;

      return {
        ...current,
        episodes: [
          ...current.episodes,
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            seasonNumber,
            episodeNumber: nextEpisode,
            title: "",
            videoId: "",
            abyssUrl: "",
          },
        ],
      };
    });
  }

  function updateEpisode<K extends keyof Omit<Episode, "id">>(
    episodeId: string,
    field: K,
    value: Episode[K]
  ) {
    setSeriesForm((current) => ({
      ...current,
      episodes: current.episodes.map((episode) =>
        episode.id === episodeId ? { ...episode, [field]: value } : episode
      ),
    }));
  }

  function deleteEpisode(episodeId: string) {
    setSeriesForm((current) => ({
      ...current,
      episodes: current.episodes.filter((episode) => episode.id !== episodeId),
    }));
  }

  function saveSeries() {
    if (!seriesForm.title.trim()) {
      showNotice("Цувралын нэрээ оруулна уу.");
      return;
    }

    if (seriesForm.poster.trim() && !/^https?:\/\//i.test(seriesForm.poster.trim())) {
      showNotice("Постерын URL http:// эсвэл https:// гэж эхэлсэн байх ёстой.");
      return;
    }

    if (seriesForm.episodes.some((episode) => episode.abyssUrl?.trim() && !/^https?:\/\//i.test(episode.abyssUrl.trim()))) {
      showNotice("Анги бүрийн Abyss Player URL http:// эсвэл https:// гэж эхэлсэн байх ёстой.");
      return;
    }

    const normalizedSeries: Series = {
      ...seriesForm,
      title: seriesForm.title.trim(),
      poster: seriesForm.poster.trim(),
      seasons: Math.max(1, Number(seriesForm.seasons) || 1),
      episodes: [...seriesForm.episodes].map((episode) => ({ ...episode, videoId: episode.videoId.trim(), abyssUrl: (episode.abyssUrl ?? "").trim() })).sort(
        (a, b) => a.seasonNumber - b.seasonNumber || a.episodeNumber - b.episodeNumber
      ),
    };

    if (editingSeriesIndex !== null) {
      setSeries((current) =>
        current.map((item, index) => index === editingSeriesIndex ? normalizedSeries : item)
      );
      showNotice("Цувралын мэдээлэл шинэчлэгдлээ.");
    } else {
      setSeries((current) => [...current, normalizedSeries]);
      showNotice("Шинэ цуврал амжилттай нэмэгдлээ.");
    }

    resetSeriesForm();
    setActiveTab("series");
  }

  function editSeries(index: number) {
    const item = series[index];
    setSeriesForm({
      ...item,
      episodes: (item.episodes ?? []).map((episode) => ({ ...episode })),
    });
    setEditingSeriesIndex(index);
    setActiveTab("addSeries");
    setNotice("");
  }

  function deleteSeries(index: number) {
    if (!window.confirm(`“${series[index].title}” цувралыг устгах уу?`)) return;

    setSeries((current) => current.filter((_, i) => i !== index));
    if (editingSeriesIndex === index) resetSeriesForm();
    showNotice("Цуврал устгагдлаа.");
  }

  function openNewSeriesForm() {
    resetSeriesForm();
    setNotice("");
    setActiveTab("addSeries");
  }

  if (!authReady) {
    return <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#080a10", color: "#f4f1e9", fontFamily: "Arial, sans-serif" }}>Удирдлагын эрх шалгаж байна...</main>;
  }

  if (!authenticated) {
    return (
      <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 20, background: "#080a10", color: "#f4f1e9", fontFamily: "Arial, sans-serif" }}>
        <form onSubmit={handleLogin} style={{ width: "100%", maxWidth: 390, padding: 32, border: "1px solid rgba(223,189,112,.3)", borderRadius: 12, background: "#121722", boxShadow: "0 20px 70px #0008" }}>
          <div style={{ color: "#dfbd70", fontSize: 30, fontWeight: 900, fontStyle: "italic", marginBottom: 8 }}>KINOplus</div>
          <h1 style={{ fontSize: 20, margin: "8px 0" }}>Админ нэвтрэх</h1>
          <p style={{ color: "#9ba3b1", fontSize: 13, marginBottom: 22 }}>Удирдлагын хэсэгт нэвтрэх нууц үгээ оруулна уу.</p>
          <input type="password" autoComplete="current-password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} placeholder="Нууц үг" required style={{ width: "100%", boxSizing: "border-box", padding: 14, borderRadius: 6, border: "1px solid #30394a", color: "#fff", background: "#0b101a", marginBottom: 14 }} />
          {loginError && <p role="alert" style={{ color: "#f29b9b", fontSize: 12 }}>{loginError}</p>}
          <button type="submit" disabled={loginBusy} style={{ width: "100%", padding: 14, border: 0, borderRadius: 6, fontWeight: 800, cursor: "pointer", background: "linear-gradient(135deg,#f0d994,#c49b4c)", color: "#17140d" }}>{loginBusy ? "Шалгаж байна..." : "Нэвтрэх"}</button>
          <a href="/" style={{ display: "block", marginTop: 18, color: "#c9ad70", textAlign: "center", fontSize: 12, textDecoration: "none" }}>← Сайт руу буцах</a>
        </form>
      </main>
    );
  }

  return (
    <main className="admin-shell">
      <aside className="sidebar">
        <a className="brand" href="/">
          KINO<span>plus</span>
          <small>УДИРДЛАГЫН ТӨВ</small>
        </a>

        <div className="side-label">ҮНДСЭН ЦЭС</div>

        <button className={`side-link ${activeTab === "overview" ? "active" : ""}`} onClick={() => setActiveTab("overview")}>
          <span>▦</span> Хяналтын самбар
        </button>

        <button className={`side-link ${activeTab === "memberships" ? "active" : ""}`} onClick={() => setActiveTab("memberships")}>
          <span>₮</span> Гишүүнчлэлийн төлбөр
        </button>

        <button className={`side-link ${activeTab === "library" ? "active" : ""}`} onClick={() => setActiveTab("library")}>
          <span>▤</span> Киноны сан <b>{movies.length}</b>
        </button>

        <button className={`side-link ${activeTab === "series" ? "active" : ""}`} onClick={() => setActiveTab("series")}>
          <span>🎬</span> Цувралын сан <b>{series.length}</b>
        </button>

        <button
          className={`side-link ${activeTab === "addMovie" ? "active" : ""}`}
          onClick={() => {
            resetMovieForm();
            setNotice("");
            setActiveTab("addMovie");
          }}
        >
          <span>＋</span> Кино нэмэх
        </button>

        <button
          className={`side-link ${activeTab === "addSeries" ? "active" : ""}`}
          onClick={openNewSeriesForm}
        >
          <span>＋</span> Цуврал нэмэх
        </button>

        <div className="sidebar-bottom">
          <div className="admin-profile">
            <div className="avatar">K</div>
            <div>
              <strong>Админ</strong>
              <small>KINOplus удирдлага</small>
            </div>
          </div>
          <a href="/" className="back-site">↗ Сайт руу буцах</a>
        </div>
      </aside>

      <section className="admin-main">
        <header className="topbar">
          <div>
            <span className="top-eyebrow">KINOPLUS / ADMIN</span>
            <h1>
              {activeTab === "overview" ? "Хяналтын самбар"
                : activeTab === "memberships" ? "Гишүүнчлэлийн төлбөр"
                : activeTab === "library" ? "Киноны сан"
                : activeTab === "series" ? "Цувралын сан"
                : activeTab === "addSeries"
                  ? editingSeriesIndex !== null ? "Цуврал засах" : "Шинэ цуврал нэмэх"
                  : editingMovieIndex !== null ? "Кино засах" : "Шинэ кино нэмэх"}
            </h1>
          </div>
          <div className="top-right">
            <span className="live-dot" />
            Систем ажиллаж байна
            <a href="/" className="site-button">Сайт үзэх ↗</a>
            <button type="button" className="site-button" onClick={handleLogout}>Гарах</button>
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
                    <h2>Таны кино ертөнц,<br /><em>нэг дороос.</em></h2>
                    <p>KINOplus контентоо эндээс хялбар удирдаарай.</p>
                  </div>
                  <div className="welcome-mark">K<span>+</span></div>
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
                  <button className="text-button" onClick={() => setActiveTab("library")}>Бүгдийг харах →</button>
                </div>

                {movies.length === 0 ? (
                  <div className="empty-state">
                    <div>＋</div>
                    <h3>Киноны сан одоогоор хоосон байна</h3>
                    <p>Эхний киногоо нэмээд KINOplus сангаа бүрдүүлээрэй.</p>
                    <button className="gold-button" onClick={() => setActiveTab("addMovie")}>＋ Кино нэмэх</button>
                  </div>
                ) : (
                  <div className="recent-list">
                    {movies.slice(-4).reverse().map((movie, index) => (
                      <div className="recent-row" key={`${movie.title}-${index}`}>
                        <img src={movie.poster} alt={movie.title} />
                        <div className="recent-info">
                          <strong>{movie.title}</strong>
                          <small>{movie.year} · {movie.genre}</small>
                        </div>
                        <span className={`status ${movie.videoId ? "ok" : "missing"}`}>
                          {movie.videoId ? "Видео бэлэн" : "Видео дутуу"}
                        </span>
                        <button className="icon-button" onClick={() => editMovie(movies.length - 1 - index)} aria-label="Засах">✎</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "addMovie" && (
              <div className="content form-content">
                <div className="section-head">
                  <div>
                    <span className="gold-kicker">КОНТЕНТ УДИРДЛАГА</span>
                    <h2>{editingMovieIndex !== null ? "Киноны мэдээлэл засах" : "Киноны санд шинэ бүтээл нэмэх"}</h2>
                    <p>Шаардлагатай мэдээллийг бөглөж хадгална уу.</p>
                  </div>
                </div>

                <div className="form-layout">
                  <section className="panel">
                    <h3>Үндсэн мэдээлэл</h3>
                    <label>
                      Киноны нэр
                      <input value={movieForm.title} onChange={(e) => setMovieForm({ ...movieForm, title: e.target.value })} placeholder="Жишээ: Interstellar" />
                    </label>

                    <div className="two-fields">
                      <label>
                        Гарсан он
                        <input value={movieForm.year} onChange={(e) => setMovieForm({ ...movieForm, year: e.target.value })} placeholder="2024" inputMode="numeric" />
                      </label>
                      <label>
                        Киноны ангилал
                        <select value={movieForm.genre} onChange={(e) => setMovieForm({ ...movieForm, genre: e.target.value })}>
                          {GENRES.map((genre) => <option key={genre} value={genre}>{genre}</option>)}
                        </select>
                      </label>
                    </div>

                    <div className="language-options">
                      <span className="language-title">Киноны хэлний тохиргоо</span>
                      <label className="language-check">
                        <input type="checkbox" checked={movieForm.mongolianAudio} onChange={(e) => setMovieForm({ ...movieForm, mongolianAudio: e.target.checked })} />
                        <span>🇲🇳 Монгол хэлээр</span>
                      </label>
                      <label className="language-check">
                        <input type="checkbox" checked={movieForm.mongolianSubtitle} onChange={(e) => setMovieForm({ ...movieForm, mongolianSubtitle: e.target.checked })} />
                        <span>💬 Монгол хадмалтай</span>
                      </label>
                    </div>

                    <label>
                      Постер зургийн URL
                      <input value={movieForm.poster} onChange={(e) => setMovieForm({ ...movieForm, poster: e.target.value })} placeholder="https://..." />
                    </label>
                    <label>
                      Bunny Stream Video ID
                      <input value={movieForm.videoId} onChange={(e) => setMovieForm({ ...movieForm, videoId: e.target.value })} placeholder="Видео ID оруулна уу" />
                    </label>
                       <label>
                         Abyss Player URL
                         <input value={movieForm.abyssUrl} onChange={(e) => setMovieForm({ ...movieForm, abyssUrl: e.target.value })} placeholder="https://player.abyssplayer.com/..." />
                       </label>
                    <p className="hint">Bunny Stream Video ID эсвэл Abyss Player URL-ийн аль нэгийг оруулж болно. Хоёуланг нь оруулбал үзэгч тоглуулагчаас сонгоно.</p>

                    <div className="form-actions">
                      <button className="gold-button" onClick={saveMovie}>
                        {editingMovieIndex !== null ? "Өөрчлөлт хадгалах" : "＋ Кино нэмэх"}
                      </button>
                      {editingMovieIndex !== null && <button className="ghost-button" onClick={() => { resetMovieForm(); setActiveTab("library"); }}>Болих</button>}
                    </div>
                  </section>

                  <section className="panel preview-panel">
                    <h3>Постерын харагдац</h3>
                    <div className="poster-preview">
                      {movieForm.poster
                        ? <img src={movieForm.poster} alt="Постерын урьдчилсан харагдац" />
                        : <div className="poster-placeholder">▧<span>Постерын URL оруулна уу</span></div>}
                    </div>
                    <h4>{movieForm.title || "Киноны нэр"}</h4>
                    <div className="preview-languages">
                      {movieForm.mongolianAudio && <span>🇲🇳 Монгол хэл</span>}
                      {movieForm.mongolianSubtitle && <span>💬 Монгол хадмал</span>}
                    </div>
                    <p>{movieForm.year || "Он"} · {movieForm.genre}</p>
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
                  <button className="gold-button" onClick={() => { resetMovieForm(); setActiveTab("addMovie"); }}>＋ Кино нэмэх</button>
                </div>

                <div className="toolbar">
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Киноны нэр, он, ангиллаар хайх..." />
                  <select value={filterGenre} onChange={(e) => setFilterGenre(e.target.value)}>
                    <option value="Бүх ангилал">Бүх ангилал</option>
                    {GENRES.map((genre) => <option key={genre} value={genre}>{genre}</option>)}
                  </select>
                  <span>{filteredMovies.length} / {movies.length}</span>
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
                      <thead><tr><th>КИНО</th><th>ОН</th><th>АНГИЛАЛ</th><th>ВИДЕО</th><th>ҮЙЛДЭЛ</th></tr></thead>
                      <tbody>
                        {filteredMovies.map(({ movie, index }) => (
                          <tr key={`${movie.title}-${index}`}>
                            <td><div className="movie-cell"><img src={movie.poster} alt={movie.title} /><strong>{movie.title}</strong></div></td>
                            <td>{movie.year}</td>
                            <td><span className="genre-tag">{movie.genre}</span></td>
                            <td><span className={`status ${movie.videoId ? "ok" : "missing"}`}>{movie.videoId ? "Бэлэн" : "Дутуу"}</span></td>
                            <td><div className="row-actions">
                              <button className="edit-button" onClick={() => editMovie(index)}>Засах</button>
                              <button className="delete-button" onClick={() => deleteMovie(index)}>Устгах</button>
                            </div></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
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
                  <button className="gold-button" onClick={openNewSeriesForm}>＋ Шинэ цуврал</button>
                </div>

                <div className="toolbar">
                  <input value={seriesSearch} onChange={(e) => setSeriesSearch(e.target.value)} placeholder="Цувралын нэр, он, ангиллаар хайх..." />
                  <span>{filteredSeries.length} / {series.length}</span>
                </div>

                {filteredSeries.length === 0 ? (
                  <div className="empty-state">
                    <div>＋</div>
                    <h3>{series.length === 0 ? "Цувралын сан хоосон байна" : "Цуврал олдсонгүй"}</h3>
                    <p>Эхний цувралаа нэмээд улирал, анги болон Video ID-гаа бүртгээрэй.</p>
                    <button className="gold-button" onClick={openNewSeriesForm}>＋ Цуврал нэмэх</button>
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table>
                      <thead><tr><th>ЦУВРАЛ</th><th>ОН</th><th>АНГИЛАЛ</th><th>УЛИРАЛ</th><th>АНГИ</th><th>ҮЙЛДЭЛ</th></tr></thead>
                      <tbody>
                        {filteredSeries.map(({ item, index }) => (
                          <tr key={`${item.title}-${index}`}>
                            <td><div className="movie-cell">{item.poster ? <img src={item.poster} alt={item.title} /> : <div className="series-poster-placeholder">▶</div>}<strong>{item.title}</strong></div></td>
                            <td>{item.year}</td>
                            <td><span className="genre-tag">{item.genre}</span></td>
                            <td>{item.seasons}</td>
                            <td>{item.episodes?.length ?? 0}</td>
                            <td><div className="row-actions">
                              <button className="edit-button" onClick={() => editSeries(index)}>Засах</button>
                              <button className="delete-button" onClick={() => deleteSeries(index)}>Устгах</button>
                            </div></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === "memberships" && (
              <div className="content">
                <div className="section-head">
                  <div><span className="gold-kicker">ГИШҮҮНЧЛЭЛИЙН УДИРДЛАГА</span><h2>Байнгын төлбөрийн код</h2><p>Банкны хуулгаас гүйлгээний утгыг шалгасны дараа тухайн хэрэглэгчийн кодод эрх нээнэ.</p></div>
                  <button className="gold-button" onClick={loadPaymentCodes} disabled={paymentCodeLoading}>{paymentCodeLoading ? "Уншиж байна..." : "↻ Шинэчлэх"}</button>
                </div>
                <div className="panel" style={{ marginBottom: 22 }}>
                  <h3>Төлбөр баталгаажуулж эрх нээх</h3>
                  <form onSubmit={activatePaymentCode}>
                    <div className="two-fields">
                      <label>Хэрэглэгчийн байнгын код<input value={paymentCode} onChange={(e) => setPaymentCode(e.target.value.toUpperCase())} placeholder="KP-XXXX-XXXX" /></label>
                      <label>Төлсөн багц<select value={paymentMonths} onChange={(e) => setPaymentMonths(e.target.value)}><option value="1">1 сар — 8,900₮</option><option value="2">2 сар — 15,900₮</option><option value="3">3 сар — 21,900₮</option><option value="6">6 сар — 35,900₮</option></select></label>
                    </div>
                    <p className="hint">Банкны хуулга дээрх гүйлгээний утгын код болон төлсөн дүнг заавал тулгаж шалгаарай.</p>
                    <button className="gold-button" type="submit" disabled={paymentActivating}>{paymentActivating ? "Идэвхжүүлж байна..." : "Төлбөр баталгаажуулж эрх нээх"}</button>
                  </form>
                </div>
                <div className="section-head"><div><h2>Бүртгэлтэй хэрэглэгчдийн код</h2><p>Нэг хэрэглэгчид нэг байнгын код олгогдоно.</p></div></div>
                {paymentCodeLoading ? <div className="loading">Хэрэглэгчдийн кодыг уншиж байна...</div> : paymentUsers.length === 0 ? <div className="empty-state"><div>₮</div><h3>Хэрэглэгчийн код олдсонгүй</h3><p>SQL migration ажиллуулсны дараа бүртгэлтэй хэрэглэгч бүр кодтой болно.</p></div> : (
                  <div className="table-wrap"><table style={{ minWidth: 780 }}><thead><tr><th>ХЭРЭГЛЭГЧ</th><th>БАЙНГЫН КОД</th><th>ЭРХ</th><th>ДУУСАХ ХУГАЦАА</th></tr></thead><tbody>
                    {paymentUsers.map((item) => <tr key={item.user_id}><td><strong>{item.name || "Нэргүй"}</strong><br/><small>{item.email}</small><br/><small>{item.phone}</small></td><td><strong style={{ color: "#e5ca86", letterSpacing: 1 }}>{item.payment_code}</strong></td><td>{item.membership && new Date(item.membership.expires_at) > new Date() ? `${item.membership.plan_months} сарын эрхтэй` : "Эрхгүй"}</td><td>{item.membership?.expires_at ? new Date(item.membership.expires_at).toLocaleDateString("mn-MN") : "—"}</td></tr>)}
                  </tbody></table></div>
                )}
              </div>
            )}

            {activeTab === "addSeries" && (
              <div className="content form-content">
                <div className="section-head">
                  <div>
                    <span className="gold-kicker">ЦУВРАЛЫН УДИРДЛАГА</span>
                    <h2>{editingSeriesIndex !== null ? "Цувралын мэдээлэл засах" : "Шинэ цуврал нэмэх"}</h2>
                    <p>Цувралын үндсэн мэдээлэл болон анги бүрийн Bunny Stream Video ID-г оруулна уу.</p>
                  </div>
                </div>

                <div className="form-layout">
                  <section className="panel">
                    <h3>Үндсэн мэдээлэл</h3>
                    <label>
                      Цувралын нэр
                      <input value={seriesForm.title} onChange={(e) => setSeriesForm({ ...seriesForm, title: e.target.value })} placeholder="Жишээ: Breaking Bad" />
                    </label>

                    <div className="two-fields">
                      <label>
                        Гарсан он
                        <input type="number" value={seriesForm.year} onChange={(e) => setSeriesForm({ ...seriesForm, year: Number(e.target.value) })} />
                      </label>
                      <label>
                        Улирлын тоо
                        <input type="number" min="1" value={seriesForm.seasons} onChange={(e) => setSeriesForm({ ...seriesForm, seasons: Math.max(1, Number(e.target.value)) })} />
                      </label>
                    </div>

                    <label>
                      Ангилал
                      <input value={seriesForm.genre} onChange={(e) => setSeriesForm({ ...seriesForm, genre: e.target.value })} placeholder="Жишээ: Драм" />
                    </label>
                    <label>
                      Постерын URL
                      <input value={seriesForm.poster} onChange={(e) => setSeriesForm({ ...seriesForm, poster: e.target.value })} placeholder="https://..." />
                    </label>
                    <label>
                      Тайлбар
                      <textarea value={seriesForm.description} onChange={(e) => setSeriesForm({ ...seriesForm, description: e.target.value })} rows={4} />
                    </label>
                    <label>
                      Төлөв
                      <select value={seriesForm.status} onChange={(e) => setSeriesForm({ ...seriesForm, status: e.target.value })}>
                        <option value="Үргэлжилж буй">Үргэлжилж буй</option>
                        <option value="Дууссан">Дууссан</option>
                      </select>
                    </label>

                    <div className="language-options">
                      <span className="language-title">Цувралын хэлний тохиргоо</span>
                      <label className="language-check">
                        <input type="checkbox" checked={seriesForm.mongolianAudio} onChange={(e) => setSeriesForm({ ...seriesForm, mongolianAudio: e.target.checked })} />
                        <span>🇲🇳 Монгол хэлээр</span>
                      </label>
                      <label className="language-check">
                        <input type="checkbox" checked={seriesForm.mongolianSubtitle} onChange={(e) => setSeriesForm({ ...seriesForm, mongolianSubtitle: e.target.checked })} />
                        <span>💬 Монгол хадмалтай</span>
                      </label>
                    </div>

                    <div className="episode-section">
                      <div className="episode-heading">
                        <div>
                          <h3>🎬 Улирал, анги болон Video ID</h3>
                          <p>{seriesForm.episodes.length} анги бүртгэгдсэн</p>
                        </div>
                        <button type="button" className="gold-button" onClick={addEpisode}>＋ Анги нэмэх</button>
                      </div>

                      {seriesForm.episodes.length === 0 ? (
                        <p className="hint">Одоогоор анги нэмээгүй байна. “Анги нэмэх” товчоор эхлүүлнэ үү.</p>
                      ) : (
                        seriesForm.episodes.map((episode) => (
                          <div className="episode-card" key={episode.id}>
                            <h4>{episode.seasonNumber}-р улирал · {episode.episodeNumber}-р анги</h4>
                            <div className="two-fields">
                              <label>
                                Улирлын дугаар
                                <input type="number" min="1" value={episode.seasonNumber} onChange={(e) => updateEpisode(episode.id, "seasonNumber", Math.max(1, Number(e.target.value)))} />
                              </label>
                              <label>
                                Ангийн дугаар
                                <input type="number" min="1" value={episode.episodeNumber} onChange={(e) => updateEpisode(episode.id, "episodeNumber", Math.max(1, Number(e.target.value)))} />
                              </label>
                            </div>
                            <label>
                              Ангийн нэр
                              <input value={episode.title} placeholder="Жишээ: Pilot" onChange={(e) => updateEpisode(episode.id, "title", e.target.value)} />
                            </label>
                            <label>
                              Bunny Stream Video ID
                              <input value={episode.videoId} placeholder="Энэ ангийн Video ID" onChange={(e) => updateEpisode(episode.id, "videoId", e.target.value)} />
                            </label>
                             <label>
                               Abyss Player URL
                               <input value={episode.abyssUrl ?? ""} placeholder="https://player.abyssplayer.com/..." onChange={(e) => updateEpisode(episode.id, "abyssUrl", e.target.value)} />
                             </label>
                            <button type="button" className="ghost-button" onClick={() => deleteEpisode(episode.id)}>🗑️ Энэ ангийг устгах</button>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="form-actions">
                      <button className="gold-button" onClick={saveSeries}>
                        {editingSeriesIndex !== null ? "Өөрчлөлт хадгалах" : "＋ Цуврал нэмэх"}
                      </button>
                      <button className="ghost-button" onClick={() => { resetSeriesForm(); setActiveTab("series"); }}>Болих</button>
                    </div>
                  </section>

                  <section className="panel preview-panel">
                    <h3>Цувралын постер</h3>
                    <div className="poster-preview">
                      {seriesForm.poster
                        ? <img src={seriesForm.poster} alt="Цувралын постерын харагдац" />
                        : <div className="poster-placeholder">▧<span>Постерын URL оруулна уу</span></div>}
                    </div>
                    <h4>{seriesForm.title || "Цувралын нэр"}</h4>
                    <p>{seriesForm.year} · {seriesForm.genre} · {seriesForm.seasons} улирал</p>
                    <p>{seriesForm.description || "Цувралын тайлбар энд харагдана."}</p>
                  </section>
                </div>
              </div>
            )}
          </>
        )}

        <footer className="admin-footer">© 2026 KINOplus · Админ удирдлагын систем</footer>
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
        .episode-section {
          margin-top: 24px;
          padding: 18px;
          border: 1px solid rgba(215,185,112,.2);
          border-radius: 8px;
          background: rgba(215,185,112,.035);
        }
        .episode-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 12px;
        }
        .episode-heading h3 { margin: 0 0 5px; }
        .episode-heading p { margin: 0; color: #89909b; font-size: 10px; }
        .episode-card {
          margin-top: 14px;
          padding: 15px;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 8px;
          background: rgba(0,0,0,.16);
        }
        .episode-card h4 { margin: 0 0 12px; color: #e4ca88; font-size: 12px; }
        .series-poster-placeholder {
          display: grid;
          width: 35px;
          height: 47px;
          place-items: center;
          border-radius: 3px;
          color: #d5b66e;
          background: rgba(215,185,112,.1);
        }
        @media (max-width: 650px) {
          .episode-heading { align-items: flex-start; flex-direction: column; }
        }

        /* Responsive admin layout */
        @media (max-width: 650px) {
          html, body { width: 100%; overflow-x: hidden; }
          .admin-shell { width: 100%; overflow-x: clip; }
          .sidebar {
            position: sticky;
            top: 0;
            z-index: 30;
            display: block;
            width: 100%;
            height: auto;
            padding: 12px 12px 10px;
            background: rgba(13,17,26,.98);
            box-shadow: 0 8px 24px rgba(0,0,0,.2);
          }
          .brand {
            padding: 0 4px 11px;
            font-size: 25px;
            line-height: 1.05;
          }
          .brand small {
            display: block;
            margin: 5px 0 0;
            font-size: 8px;
            letter-spacing: 1.8px;
          }
          .sidebar > .side-link {
            display: inline-flex;
            align-items: center;
            width: max-content;
            min-height: 37px;
            margin: 0 5px 0 0;
            padding: 9px 11px;
            white-space: nowrap;
            font-size: 10px;
          }
          .sidebar {
            overflow-x: auto;
            scrollbar-width: none;
          }
          .sidebar::-webkit-scrollbar { display: none; }
          .admin-main { min-width: 0; margin-left: 0; }
          .topbar {
            position: relative;
            display: flex;
            flex-direction: column;
            align-items: stretch;
            gap: 12px;
            padding: 17px 15px;
          }
          .topbar h1 { margin-top: 6px; font-size: 20px; line-height: 1.25; }
          .top-right {
            display: flex;
            justify-content: flex-start;
            align-items: center;
            gap: 8px;
            flex-wrap: wrap;
            font-size: 9px;
          }
          .site-button { margin-left: auto; padding: 8px 10px; }
          .content { width: 100%; padding: 20px 13px 35px; }
          .notice { margin: 12px 13px 0; padding: 12px 38px 12px 12px; line-height: 1.5; }
          .welcome {
            min-height: 160px;
            padding: 22px 18px;
            border-radius: 10px;
          }
          .welcome h2 { font-size: clamp(25px, 7vw, 34px); }
          .welcome p { max-width: 235px; font-size: 11px; }
          .welcome-mark { padding: 0; font-size: clamp(55px, 17vw, 78px); letter-spacing: -8px; }
          .stats-grid { grid-template-columns: repeat(2, minmax(0,1fr)); gap: 9px; margin: 14px 0 30px; }
          .stat-card { min-width: 0; padding: 14px 12px; }
          .stat-card small { display: block; max-width: calc(100% - 22px); font-size: 8px; line-height: 1.4; letter-spacing: .8px; }
          .stat-card strong { margin: 10px 0 4px; font-size: 27px; }
          .stat-card p { font-size: 9px; line-height: 1.45; }
          .stat-icon { top: 12px; right: 12px; font-size: 15px; }
          .section-head { align-items: flex-start; flex-direction: column; gap: 11px; }
          .section-head h2 { font-size: 20px; line-height: 1.3; }
          .section-head p { font-size: 11px; }
          .section-head > .gold-button { width: 100%; }
          .recent-row { gap: 9px; padding: 10px; }
          .recent-row img { width: 35px; height: 48px; flex: 0 0 auto; }
          .recent-info { min-width: 0; }
          .recent-info strong { overflow-wrap: anywhere; font-size: 11px; }
          .recent-info small { font-size: 9px; }
          .recent-row .icon-button { flex: 0 0 30px; }
          .form-layout { grid-template-columns: minmax(0,1fr); gap: 13px; }
          .panel { min-width: 0; padding: 15px 13px; }
          .panel h3 { font-size: 14px; margin-bottom: 18px; }
          .panel label { font-size: 10px; }
          .panel input, .panel select, .panel textarea,
          .toolbar input, .toolbar select {
            min-height: 43px;
            padding: 12px;
            font-size: 16px;
          }
          .panel textarea { min-height: 100px; }
          .two-fields { grid-template-columns: minmax(0,1fr); gap: 0; }
          .language-options { padding: 13px; }
          .language-title { font-size: 10px; }
          .panel .language-check { min-height: 34px; font-size: 11px; }
          .form-actions { display: grid; grid-template-columns: 1fr; }
          .form-actions button { width: 100%; min-height: 43px; }
          .preview-panel { width: 100%; max-width: none; }
          .poster-preview { min-height: 210px; }
          .poster-preview img { max-height: 290px; }
          .toolbar { display: grid; grid-template-columns: minmax(0,1fr); gap: 9px; }
          .toolbar input, .toolbar select { width: 100%; min-width: 0; }
          .toolbar > span { justify-self: end; }
          .table-wrap { width: 100%; max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }
          table { min-width: 620px; }
          th, td { padding: 11px 10px; }
          .movie-cell { min-width: 130px; }
          .movie-cell strong { max-width: 145px; overflow-wrap: anywhere; line-height: 1.35; }
          .row-actions { flex-wrap: wrap; }
          .edit-button, .delete-button { min-height: 32px; padding: 7px 9px; }
          .episode-section { margin-top: 18px; padding: 13px 10px; }
          .episode-heading { align-items: stretch; flex-direction: column; }
          .episode-heading .gold-button { width: 100%; min-height: 42px; }
          .episode-card { padding: 12px 10px; }
          .episode-card .two-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
          .episode-card .two-fields input { min-width: 0; }
          .episode-card > .ghost-button { width: 100%; min-height: 40px; }
          .empty-state { padding: 38px 14px; }
          .empty-state h3 { font-size: 14px; line-height: 1.4; }
          .admin-footer { padding: 17px 10px; line-height: 1.5; }
        }
        @media (max-width: 380px) {
          .content { padding-right: 10px; padding-left: 10px; }
          .welcome { padding: 19px 13px; }
          .welcome-mark { font-size: 52px; }
          .stat-card { padding: 12px 9px; }
          .stat-card p { font-size: 8px; }
          .episode-card .two-fields { grid-template-columns: 1fr; gap: 0; }
          .side-link { padding-right: 9px; padding-left: 9px; }
        }
       `}</style>
    </main>
  );
}