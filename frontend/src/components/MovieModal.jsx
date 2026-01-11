import "./modal.css";

export default function MovieModal({ movie, onClose, onRate }) {
  if (!movie) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <img src={movie.poster} alt={movie.title} />
        <h2>{movie.title}</h2>
        <p>{movie.genres.replaceAll("|", " · ")}</p>

        <div className="stars">
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              onClick={() => onRate(n)}
              className={movie.userRating >= n ? "filled" : ""}
            >
              ★
            </span>
          ))}
        </div>

        <button onClick={onClose}>Fermer</button>
      </div>
    </div>
  );
}
