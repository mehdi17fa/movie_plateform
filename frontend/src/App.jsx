import { useState } from "react";
import Login from "./components/Login";
import MovieList from "./components/MovieList";
import "./App.css";

export default function App() {
  const [user, setUser] = useState(null);

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <>
      <header className="header">
        <h1 className="logo">MovieApp</h1>
        <div>
          {user.email}
          <button onClick={() => setUser(null)}>Se déconnecter</button>
        </div>
      </header>

      <MovieList />
    </>
  );
}
