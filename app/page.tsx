"use client";

import { useState } from "react";

export default function Home() {
const [search, setSearch] = useState("");

const movies = [
{ title: "Interstellar", year: 2014, genre: "Sci-Fi", emoji: "🚀" },
{ title: "Avatar", year: 2009, genre: "Fantasy", emoji: "🌌" },
{ title: "Titanic", year: 1997, genre: "Romance", emoji: "🚢" },
{ title: "Inception", year: 2010, genre: "Thriller", emoji: "🌀" },
{ title: "The Batman", year: 2022, genre: "Action", emoji: "🦇" },
{ title: "Frozen", year: 2013, genre: "Animation", emoji: "❄️" },
];

const filtered = movies.filter((movie) =>
movie.title.toLowerCase().includes(search.toLowerCase())
);

return (
<main style={{
minHeight: "100vh",
background: "#080b14",
color: "white",
fontFamily: "Arial",
padding: "30px"
}}>
<header style={{
display: "flex",
justifyContent: "space-between",
alignItems: "center",
flexWrap: "wrap",
gap: "20px"
}}>
<h1 style={{ color: "#e50914", fontSize: "32px" }}>
🎬 KinoPlus
</h1>
<span>Нүүр хуудас  Кинонууд  Бидний тухай</span>
</header>

  <section style={{
    textAlign: "center",
    padding: "70px 10px"
  }}>
    <h1 style={{ fontSize: "42px" }}>
      Киноны ертөнцөд тавтай морил!
    </h1>
    <p style={{ color: "#aaa" }}>
      Дуртай киногоо нэг дороос хайж олоорой.
    </p>

    <input
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      placeholder="Кино хайх..."
      style={{
        padding: "15px",
        width: "min(90%, 400px)",
        borderRadius: "10px",
        border: "none",
        marginTop: "20px",
        fontSize: "16px"
      }}
    />
  </section>

  <h2>🔥 Онцлох кинонууд</h2>

  <section style={{
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "20px"
  }}>
    {filtered.map((movie) => (
      <article key={movie.title} style={{
        background: "#171d2b",
        padding: "25px",
        borderRadius: "15px",
        textAlign: "center"
      }}>
        <div style={{ fontSize: "65px" }}>{movie.emoji}</div>
        <h3>{movie.title}</h3>
        <p style={{ color: "#aaa" }}>
          {movie.year} · {movie.genre}
        </p>
        <button style={{
          background: "#e50914",
          color: "white",
          border: "none",
          padding: "10px 20px",
          borderRadius: "8px",
          cursor: "pointer"
        }}>
          Дэлгэрэнгүй
        </button>
      </article>
    ))}
  </section>
</main>
);
}