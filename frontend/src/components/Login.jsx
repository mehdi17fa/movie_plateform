export default function Login({ onLogin }) {
  const submit = async (e) => {
    e.preventDefault();

    const res = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: e.target.email.value,
        password: e.target.password.value,
      }),
    });

    const data = await res.json();

    if (res.ok) {
      onLogin(data.user);
    } else {
      alert(data.message);
    }
  };

  return (
    <form onSubmit={submit} className="login-box">
      <h2>Connexion</h2>
      <input name="email" placeholder="Email" />
      <input name="password" type="password" placeholder="Mot de passe" />
      <button>Se connecter</button>
    </form>
  );
}
