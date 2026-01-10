import { useState } from "react";

export default function Signup({ onSignup }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");

    const res = await fetch("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.message || "Erreur lors de l'inscription");
    } else {
      // après signup → login auto
      onSignup({ email, password });
    }
  };

  return (
    <div>
      <h3>Créer un compte</h3>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <input
        placeholder="username"
        onChange={e => setUsername(e.target.value)}
      />
      <br />

      <input
        placeholder="email"
        onChange={e => setEmail(e.target.value)}
      />
      <br />

      <input
        type="password"
        placeholder="password"
        onChange={e => setPassword(e.target.value)}
      />
      <br />

      <button onClick={submit}>Sign up</button>
    </div>
  );
}
