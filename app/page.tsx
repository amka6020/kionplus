"use client";

import { useState } from "react";

export default function Home() {
const [search, setSearch] = useState("");
const [activeSection, setActiveSection] = useState("home");
const [selectedMovie, setSelectedMovie] = useState<any>(null);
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
  }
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
  position: "sticky",
  top: 0,
  zIndex: 999,
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "15px",
  padding: "15px 25px",
  margin: "-30px -30px 30px -30px",
  background: "rgba(8, 8, 10, 0.97)",
  borderBottom: "1px solid #C9A44C",
  backdropFilter: "blur(12px)"
}}>
  <h1 style={{
    color: "#D6B45A",
    fontSize: "30px",
    margin: 0
  }}>
    🎬 KINOplus
  </h1>

  <nav style={{
  display: "flex",
  alignItems: "center",
  gap: "22px",
  color: "#E8D6A3",
  fontWeight: "bold",
  flexWrap: "wrap"
}}>
  <span onClick={() => {
    setActiveSection("home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }} style={{ cursor: "pointer" }}>
    Нүүр хуудас
  </span>

  <span onClick={() => {
    setActiveSection("movies");
    document.getElementById("movies")?.scrollIntoView({ behavior: "smooth" });
  }} style={{ cursor: "pointer" }}>
    Кинонууд
  </span>

  <span onClick={() => {
    window.location.href = "/series";
  }} style={{ cursor: "pointer" }}>
    Цувралууд
  </span>

  <span onClick={() => {
    document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
  }} style={{ cursor: "pointer" }}>
    Бидний тухай
  </span>
</nav>

  <input
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder="🔍 Кино хайх..."
    style={{
      padding: "10px 14px",
      width: "190px",
      borderRadius: "8px",
      border: "1px solid #C9A44C",
      background: "#171717",
      color: "white",
      fontSize: "14px"
    }}
  />
</header>

 <section id="home" style={{
  minHeight: "430px",
  padding: "55px 45px",
  display: "flex",
  alignItems: "center",
  borderRadius: "20px",
  background: "linear-gradient(90deg, #080b18, #171d2b)"
}}>
  <div>
    <h1 style={{fontSize: "48px"}}>
      Киноны ертөнцөд тавтай морил!
    </h1>
     <p style={{ color: "#ddd", lineHeight: "1.8" }}>
  Дуртай киногоо хүссэн үедээ сонгон үзээрэй.
  Шинэ кино, адал явдал, инээдэм бүгд нэг дор.
</p>

<button
  onClick={() => setSelectedMovie(movies[0])}
  style={{
    background: "#e50914",
    color: "white",
    border: "none",
    padding: "15px 30px",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: "20px"
  }}
>
  ▶️ Үзэх
</button>
 </div>
</section>

<h2 id="movies">🔥 Онцлох кинонууд</h2>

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
        <button onClick={() => setSelectedMovie(movie)} style={{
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
<section id="about" style={{
  marginTop: "60px",
  padding: "35px",
  background: "#171717",
  border: "1px solid #C9A44C",
  borderRadius: "15px",
  textAlign: "center"
}}>
  <h2 style={{ color: "#D6B45A" }}>Бидний тухай</h2>
  <p style={{ color: "#ddd", lineHeight: "1.8" }}>
    KINOplus — таны дуртай кино, цувралыг нэг дороос
    олох стриминг платформ.
  </p>
</section>
{selectedMovie && (

  <div style={{

    position: "fixed",

    inset: 0,

    background: "rgba(0,0,0,0.9)",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    padding: "20px",

    zIndex: 1000,

    overflowY: "auto"

  }}>

    <div style={{

      background: "#171d2b",

      padding: "30px",

      borderRadius: "18px",

      maxWidth: "500px",

      width: "100%",

      textAlign: "center",

      color: "white"

    }}>

      <img

        src={selectedMovie.poster}

        alt={selectedMovie.title}

        style={{

          width: "200px",

          maxWidth: "100%",

          borderRadius: "12px",

          marginBottom: "15px"

        }}

      />

      <h2>{selectedMovie.title}</h2>

      <p style={{ color: "#aaa" }}>

        {selectedMovie.year} · {selectedMovie.genre}

      </p>

     {selectedMovie.videoId ? (
  <iframe
    src={`https://iframe.mediadelivery.net/embed/841831/${selectedMovie.videoId}`}
    style={{
      width: "100%",
      aspectRatio: "16 / 9",
      border: "none",
      borderRadius: "12px"
    }}
    allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
    allowFullScreen
  />
) : (
  <p style={{ color: "#ddd", lineHeight: "1.8" }}>
    {selectedMovie.title} киноны дэлгэрэнгүй мэдээлэл удахгүй нэмэгдэнэ.
  </p>
)}

      <button

        onClick={() => setSelectedMovie(null)}

        style={{

          background: "#e50914",

          color: "white",

          border: "none",

          padding: "12px 30px",

          borderRadius: "8px",

          cursor: "pointer",

          fontSize: "16px",

          marginTop: "15px"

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

