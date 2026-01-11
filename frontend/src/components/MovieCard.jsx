import { getPosterUrl } from "../utils/tmdb";

export default function MovieCard({ movie }) {
  return (
    <div className="movie-card">
      <img
        src={getPosterUrl(movie.posterPath)}
        alt={movie.title}
        className="movie-poster"
      />

      <div className="movie-info">
        <h3 className="movie-title">{movie.title || "Untitled"}</h3>
        {movie.genres && (
          <p className="movie-genres">{movie.genres.replaceAll("|", " · ")}</p>
        )}
        {movie.year && <p>{movie.year}</p>}
      </div>
    </div>
  );
}
