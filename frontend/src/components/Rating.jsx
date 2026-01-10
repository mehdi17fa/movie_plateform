import { useState } from "react";

export default function Rating({ movieId, user }) {
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");

  const submitRating = (value) => {
    setRating(value);

    fetch("http://localhost:3000/api/ratings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user.userId,
        movieId,
        rating: value,
      }),
    })
      .then((res) => res.json())
      .then(() => setMessage("⭐ Noté !"))
      .catch(() => setMessage("Erreur"));
  };

  return (
    <div>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          onClick={() => submitRating(n)}
          style={{
            marginRight: 5,
            background: n <= rating ? "gold" : "#eee",
          }}
        >
          ⭐
        </button>
      ))}
      {message && <span style={{ marginLeft: 10 }}>{message}</span>}
    </div>
  );
}
