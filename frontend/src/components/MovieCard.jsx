export default function MovieCard({ movie, rating, onRate }) {
  return (
    <div className="movie-card">
      <img
        src={movie.poster || "/placeholder.jpg"}
        alt={movie.title}
      />

      <div className="movie-info">
        <h3>{movie.title} ({movie.year})</h3>
        <p>{movie.genres}</p>

        <div className="stars">
          {[1,2,3,4,5].map(star => (
            <span
              key={star}
              onClick={() => onRate(movie._id, star)}
              className={rating >= star ? "active" : ""}
            >
              ★
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
