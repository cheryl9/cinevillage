import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../styles/auth.css";

const API_BASE = "http://localhost:3000";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to process request");
        return;
      }

      setSuccess(data.message || "Check your email for password reset link");
      setEmail("");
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

        <h1 className="cv-auth-title">Forgot Password</h1>
        <p className="cv-auth-subtitle">
          Enter your email and we'll send you a link to reset your password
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

        {success && (
          <div className="cv-alert-success">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="currentColor"
              style={{ flexShrink: 0, marginTop: 1 }}
            >
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
            </svg>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="cv-auth-field">
            <label className="cv-auth-label">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              className="cv-auth-input"
            />
          </div>

          <button type="submit" disabled={loading} className="cv-auth-submit">
            {loading ? "Sending…" : "Send Reset Link"}
          </button>
        </form>

        <div className="cv-auth-footer">
          <Link to="/login">Back to Login</Link>
        </div>
      </div>
    </div>
  );
}
