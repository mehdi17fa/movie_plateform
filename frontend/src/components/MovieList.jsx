import { useEffect, useState } from "react";
import MovieCard from "./MovieCard";

export default function MovieList() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch("http://localhost:3000/api/movies")
      .then((res) => {
        if (!res.ok) {
          return res.json().then(err => {
            throw new Error(err.error || err.message || "Failed to fetch movies");
          });
        }
        return res.json();
      })
      .then((data) => {
        setMovies(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching movies:", err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div style={{ padding: "40px", textAlign: "center" }}>Loading movies...</div>;
  }

  if (error) {
    return (
      <div style={{ padding: "40px", textAlign: "center", color: "#ef4444" }}>
        <p>Error: {error}</p>
        <p style={{ fontSize: "14px", opacity: 0.7 }}>
          Make sure your TMDB_API_KEY is set in the backend .env file
        </p>
      </div>
    );
  }

  if (movies.length === 0) {
    return <div style={{ padding: "40px", textAlign: "center" }}>No movies found</div>;
  }

  return (
    <div className="movie-grid">
      {movies.map((movie) => (
        <MovieCard key={movie.movieId} movie={movie} />
      ))}
    </div>
  );
}
