import { useState } from "react";
import Login from "./components/Login";
import MovieList from "./components/MovieList";
import "./index.css";

export default function App() {
  const [user, setUser] = useState(null);

  return (
    <>
      <header className="header">
        <h1>MovieApp</h1>

        {user && (
          <div className="user-box">
            <span>👤 {user.username}</span>
            <button className="logout-btn" onClick={() => setUser(null)}>
              Se déconnecter
            </button>
          </div>
        )}
      </header>

      {!user ? (
        <div className="login-box">
          <Login onLogin={setUser} />
        </div>
      ) : (
        <MovieList user={user} />
      )}
    </>
  );
}
