import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/shared.css";
import "../styles/auth.css";

const API_BASE = "http://localhost:3000";

const EyeIcon = ({ open }) =>
  open ? (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email.trim().toLowerCase(),
          password: form.password,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        return;
      }

      login(data.user);
      navigate("/");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="cv-auth">
      {/* Film strip decoration */}
      <div className="cv-auth-filmstrip right">
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} className="cv-auth-filmstrip-hole" />
        ))}
      </div>

      <div className="cv-auth-card">
        {/* Brand */}
        <div className="cv-auth-brand">
          <div className="cv-auth-brand-mark">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
              <path d="M20 3H4a1 1 0 00-1 1v16a1 1 0 001 1h16a1 1 0 001-1V4a1 1 0 00-1-1zm-9 13H7v-2h4v2zm0-4H7v-2h4v2zm6 4h-4v-6h4v6z" />
            </svg>
          </div>
          <span className="cv-auth-brand-name">CineVillage</span>
        </div>

        <h1 className="cv-auth-title">Welcome Back</h1>
        <p className="cv-auth-subtitle">
          Sign in to book your next movie experience
        </p>

        {error && (
          <div className="cv-alert-error">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="currentColor"
              style={{ flexShrink: 0, marginTop: 1 }}
            >
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
            </svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="cv-auth-field">
            <label className="cv-auth-label">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              autoComplete="email"
              className="cv-auth-input"
            />
          </div>

          <div className="cv-auth-field">
            <label className="cv-auth-label">Password</label>
            <div className="cv-auth-input-wrap">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                autoComplete="current-password"
                className="cv-auth-input has-toggle"
              />
              <button
                type="button"
                className="cv-auth-toggle"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="cv-auth-submit">
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <div className="cv-auth-footer">
          Don't have an account? <Link to="/register">Create one</Link>
        </div>

        <div
          className="cv-auth-footer"
          style={{ marginTop: "12px", fontSize: "14px" }}
        >
          <Link
            to="/forgot-password"
            style={{ color: "#e50914", textDecoration: "none" }}
          >
            Forgot password?
          </Link>
        </div>
      </div>
    </div>
  );
}
