import { useEffect, useState } from "react";

export default function MovieList() {
  const [movies, setMovies] = useState([]);

  useEffect(() => {
    fetch("http://localhost:3000/api/movies")
      .then(res => res.json())
      .then(setMovies);
  }, []);

  return (
    <div className="movies-grid">
      {movies.map(movie => (
        <div className="movie-card">
            <img
                src={movie.poster}
                alt={movie.title}
                className="movie-poster"
            />

            <div className="movie-info">
                <div className="movie-title">
                {movie.title} ({movie.year})
                </div>

                <div className="movie-genres">
                {movie.genres}
                </div>

                <div className="stars">★★★★★</div>
            </div>
            </div>

      ))}
    </div>
  );
}
