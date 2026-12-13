"use client";

import { useState } from "react";

export default function Home() {
const [search, setSearch] = useState("");

const movies = [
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
        <img
  src={movie.poster}
  alt={movie.title}
  style={{
    width: "100%",
    height: "280px",
    objectFit: "cover",
    borderRadius: "10px"
  }}
/>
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