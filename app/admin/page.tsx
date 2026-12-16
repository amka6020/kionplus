"use client";

import { useEffect, useState } from "react";

type Movie = {
title: string;
year: string;
genre: string;
poster: string;
videoId: string;
};

export default function AdminPage() {
const [title, setTitle] = useState("");
const [year, setYear] = useState("");
const [genre, setGenre] = useState("Hollywood");
const [poster, setPoster] = useState("");
const [videoId, setVideoId] = useState("");
const [movies, setMovies] = useState<Movie[]>([]);
const [loaded, setLoaded] = useState(false);

useEffect(() => {
const saved = localStorage.getItem("kinoplus-movies");
if (saved) {
try {
setMovies(JSON.parse(saved));
} catch {
setMovies([]);
}
}
setLoaded(true);
}, []);

useEffect(() => {
if (loaded) {
localStorage.setItem("kinoplus-movies", JSON.stringify(movies));
}
}, [movies, loaded]);

function addMovie() {
if (!title.trim() || !year.trim() || !poster.trim()) {
alert("Киноны нэр, гарсан он, постерын URL-аа оруулна уу.");
return;
}

const newMovie: Movie = {
  title: title.trim(),
  year: year.trim(),
  genre,
  poster: poster.trim(),
  videoId: videoId.trim(),
};

setMovies((previous) => [...previous, newMovie]);

setTitle("");
setYear("");
setGenre("Hollywood");
setPoster("");
setVideoId("");
}

function deleteMovie(index: number) {
if (!confirm("Энэ киног устгах уу?")) return;
setMovies((previous) => previous.filter((_, i) => i !== index));
}

const inputStyle = {
width: "100%",
padding: "13px",
marginBottom: "14px",
borderRadius: "7px",
border: "1px solid #39445b",
background: "#080b14",
color: "white",
boxSizing: "border-box" as const,
};

return (
<main style={{
minHeight: "100vh",
background: "#080b14",
color: "white",
padding: "35px",
fontFamily: "Arial",
}}>
<h1 style={{ color: "#e8b84b" }}>KINOplus Admin</h1>
<p>Киноны сан удирдах хэсэг</p>

  <div style={{
    maxWidth: "500px",
    background: "#151b2a",
    padding: "25px",
    borderRadius: "15px",
  }}>
    <h2>Шинэ кино нэмэх</h2>

    <input
      placeholder="Киноны нэр"
      value={title}
      onChange={(e) => setTitle(e.target.value)}
      style={inputStyle}
    />

    <input
      placeholder="Гарсан он"
      value={year}
      onChange={(e) => setYear(e.target.value)}
      style={inputStyle}
    />

    <select
      value={genre}
      onChange={(e) => setGenre(e.target.value)}
      style={inputStyle}
    >
      <option>Hollywood</option>
      <option>Ази кино</option>
      <option>Анимэ</option>
      <option>Европ кино</option>
      <option>Баримтат кино</option>
      <option>Аймшгийн кино</option>
    </select>

    <input
      placeholder="Постер зургийн URL"
      value={poster}
      onChange={(e) => setPoster(e.target.value)}
      style={inputStyle}
    />

    <input
      placeholder="Bunny Stream Video ID"
      value={videoId}
      onChange={(e) => setVideoId(e.target.value)}
      style={inputStyle}
    />

    {poster && (
      <img
        src={poster}
        alt="Киноны постерын урьдчилсан харагдац"
        style={{
          width: "120px",
          borderRadius: "8px",
          marginBottom: "15px",
        }}
      />
    )}

    <button
      onClick={addMovie}
      style={{
        width: "100%",
        padding: "14px",
        background: "#e8b84b",
        color: "#080b14",
        border: "none",
        borderRadius: "8px",
        fontWeight: "bold",
        cursor: "pointer",
      }}
    >
      + Кино нэмэх
    </button>
  </div>

  <h2 style={{ marginTop: "35px" }}>
    Нэмсэн кино: {movies.length}
  </h2>

  <div style={{
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
    gap: "18px",
    maxWidth: "900px",
  }}>
    {movies.map((movie, index) => (
      <div
        key={`${movie.title}-${index}`}
        style={{
          background: "#151b2a",
          padding: "12px",
          borderRadius: "10px",
        }}
      >
        <img
          src={movie.poster}
          alt={movie.title}
          style={{
            width: "100%",
            height: "210px",
            objectFit: "cover",
            borderRadius: "7px",
          }}
        />
<p><strong>{movie.title}</strong></p>
        <p>{movie.year} — {movie.genre}</p>
        <p style={{ fontSize: "12px", color: "#aaa" }}>
          {movie.videoId ? "Видео ID бүртгэлтэй" : "Видео ID оруулаагүй"}
        </p>
        <button
          onClick={() => deleteMovie(index)}
          style={{
            width: "100%",
            padding: "9px",
            background: "#a83232",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Устгах
        </button>
      </div>
    ))}
  </div>
</main>
);
}