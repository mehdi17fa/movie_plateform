import { useState } from "react";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");

    const url = isSignup
      ? "http://localhost:3000/api/auth/register"
      : "http://localhost:3000/api/auth/login";

    const body = isSignup
      ? { username: email.split("@")[0], email, password }
      : { email, password };

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.message);
      return;
    }

    if (!isSignup) onLogin(data);
    else {
      alert("Compte créé !");
      setIsSignup(false);
    }
  };

  return (
    <>
      <h3>{isSignup ? "Créer un compte" : "Connexion"}</h3>

      <input placeholder="Email" onChange={e => setEmail(e.target.value)} />
      <input type="password" placeholder="Mot de passe" onChange={e => setPassword(e.target.value)} />

      {error && <p style={{ color: "red" }}>{error}</p>}

      <button onClick={submit}>
        {isSignup ? "S'inscrire" : "Se connecter"}
      </button>

      <p style={{ marginTop: 12 }}>
        {isSignup ? "Déjà un compte ?" : "Nouveau ?"}{" "}
        <span
          style={{ color: "#e50914", cursor: "pointer" }}
          onClick={() => setIsSignup(!isSignup)}
        >
          {isSignup ? "Connexion" : "Créer un compte"}
        </span>
      </p>
    </>
  );
}
