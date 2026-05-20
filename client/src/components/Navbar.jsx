import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate("/");
    setMenuOpen(false);
  }

  return (
    <nav style={{ background: "#111", borderBottom: "3px solid #e50914" }}>
      <div style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "0.75rem 1.5rem",
        display: "flex",
        alignItems: "center",
        gap: "2rem",
      }}>
        {/* Logo */}
        <Link to="/" style={{
          color: "white",
          textDecoration: "none",
          fontWeight: 900,
          fontSize: "1.6rem",
          letterSpacing: "-0.02em",
          flexShrink: 0,
        }}>
          CineVillage
        </Link>

        {/* Desktop nav links */}
        <Link to="/my-tickets" className="cv-nav-link" style={{
          color: "#ccc",
          textDecoration: "none",
          fontSize: "1rem",
          fontWeight: 600,
        }}>
          My Tickets
        </Link>

        {/* Desktop auth — pushed right */}
        <div className="cv-nav-auth" style={{
          marginLeft: "auto",
          display: "flex",
          alignItems: "center",
          gap: "1rem",
        }}>
          {isLoggedIn ? (
            <>
              <span style={{ color: "#ccc", fontSize: "14px" }}>
                Hi, {user.name.split(" ")[0]}
              </span>
              <button onClick={handleLogout} style={{
                background: "none",
                border: "1px solid #555",
                color: "#ccc",
                padding: "0.35rem 0.9rem",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "14px",
              }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={{
                color: "#ccc",
                textDecoration: "none",
                fontSize: "14px",
              }}>
                Login
              </Link>
              <Link to="/register" style={{
                background: "#e50914",
                color: "white",
                textDecoration: "none",
                padding: "0.35rem 0.9rem",
                borderRadius: "6px",
                fontSize: "14px",
                fontWeight: 500,
              }}>
                Register
              </Link>
            </>
          )}
        </div>

        {/* Hamburger — mobile only */}
        <button
          className="cv-nav-hamburger"
          onClick={() => setMenuOpen(o => !o)}
          style={{
            display: "none",
            marginLeft: "auto",
            background: "none",
            border: "none",
            color: "white",
            fontSize: "1.5rem",
            cursor: "pointer",
            padding: "0.25rem",
          }}
          aria-label="Toggle menu"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="cv-nav-mobile" style={{
          background: "#111",
          borderTop: "1px solid #222",
          padding: "1rem 1.5rem",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}>
          <Link to="/my-tickets" onClick={() => setMenuOpen(false)} style={{
            color: "#ccc", textDecoration: "none", fontSize: "1rem", fontWeight: 600,
          }}>
            My Tickets
          </Link>
          {isLoggedIn ? (
            <>
              <span style={{ color: "#ccc", fontSize: "14px" }}>
                Hi, {user.name.split(" ")[0]}
              </span>
              <button onClick={handleLogout} style={{
                background: "none", border: "1px solid #555", color: "#ccc",
                padding: "0.5rem 1rem", borderRadius: "6px", cursor: "pointer",
                fontSize: "14px", textAlign: "left",
              }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} style={{
                color: "#ccc", textDecoration: "none", fontSize: "14px",
              }}>
                Login
              </Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} style={{
                background: "#e50914", color: "white", textDecoration: "none",
                padding: "0.5rem 1rem", borderRadius: "6px", fontSize: "14px",
                fontWeight: 500, textAlign: "center",
              }}>
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}