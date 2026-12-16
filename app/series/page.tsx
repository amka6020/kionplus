"use client";

import { useState } from "react";

const series = [
{
title: "Wednesday",
year: 2022,
genre: "Mystery",
poster: "https://image.tmdb.org/t/p/w500/9PFonBhy4cQy7Jz20NpMygczOkv.jpg",
},
{
title: "Stranger Things",
year: 2016,
genre: "Sci-Fi",
poster: "https://image.tmdb.org/t/p/w500/49WJfeN0moxb9IPfGn8AIqMGskD.jpg",
},
{
title: "Game of Thrones",
year: 2011,
genre: "Fantasy",
poster: "https://image.tmdb.org/t/p/w500/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg",
},
{
title: "The Witcher",
year: 2019,
genre: "Fantasy",
poster: "https://image.tmdb.org/t/p/w500/7vjaCdMw15FEbXyLQTVa04URsPm.jpg",
},
];

export default function SeriesPage() {
    const [selectedSeries, setSelectedSeries] = useState<any>(null);
return (
<main style={{
minHeight: "100vh",
background: "#080b14",
color: "white",
padding: "30px",
fontFamily: "Arial"
}}>
<h1 style={{
color: "#D6B45A",
fontSize: "32px",
borderBottom: "1px solid #C9A44C",
paddingBottom: "20px"
}}>
🎬 KINOplus — Цувралууд
</h1>

  <a href="/" style={{
    color: "#E8D6A3",
    textDecoration: "none"
  }}>
    ← Нүүр хуудас руу буцах
  </a>

  <h2 style={{ marginTop: "35px" }}>
    📺 Онцлох цувралууд
  </h2>

  <section style={{
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "20px"
  }}>
    {series.map((item) => (
      <article key={item.title} style={{
        background: "#171d2b",
        padding: "18px",
        border: "1px solid #C9A44C",
        borderRadius: "15px",
        textAlign: "center"
      }}>
        <img
          src={item.poster}
          alt={item.title}
          style={{
            width: "100%",
            height: "280px",
            objectFit: "cover",
            borderRadius: "10px"
          }}
        />
        <h3>{item.title}</h3>
        <p style={{ color: "#aaa" }}>
          {item.year} · {item.genre}
        </p>
        <button
        
  onClick={() => setSelectedSeries(item)}
  style={{
    background: "#C9A44C",
    color: "#080b14",
    border: "none",
    padding: "10px 22px",
    borderRadius: "8px",
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: "10px"
  }}
>
  Дэлгэрэнгүй
</button>
      </article>
    ))}
  </section>
{selectedSeries && (

  <div style={{

    position: "fixed",

    inset: 0,

    background: "rgba(0,0,0,0.9)",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    padding: "20px",

    zIndex: 1000

  }}>

    <div style={{

      background: "#171d2b",

      border: "1px solid #C9A44C",

      padding: "30px",

      borderRadius: "18px",

      maxWidth: "450px",

      width: "100%",

      textAlign: "center",

      color: "white"

    }}>

      <img

        src={selectedSeries.poster}

        alt={selectedSeries.title}

        style={{

          width: "200px",

          maxWidth: "100%",

          borderRadius: "12px"

        }}

      />

      <h2>{selectedSeries.title}</h2>

      <p style={{ color: "#aaa" }}>

        {selectedSeries.year} · {selectedSeries.genre}

      </p>

      <p style={{ color: "#ddd", lineHeight: "1.8" }}>

        {selectedSeries.title} цувралын дэлгэрэнгүй мэдээлэл.

      </p>

      <button

        onClick={() => setSelectedSeries(null)}

        style={{

          background: "#C9A44C",

          color: "#080b14",

          border: "none",

          padding: "12px 30px",

          borderRadius: "8px",

          fontWeight: "bold",

          cursor: "pointer"

        }}

      >

        ✖️ Хаах

      </button>

    </div>

  </div>

)}
</main>
);
}