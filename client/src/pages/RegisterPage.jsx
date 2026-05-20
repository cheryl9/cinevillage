import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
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

function getPasswordStrength(pw) {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

const STRENGTH_LABELS = ["", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_CLASSES = ["", "weak", "fair", "strong", "strong"];

export default function RegisterPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const pwStrength = getPasswordStrength(form.password);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name])
      setFieldErrors((prev) => ({ ...prev, [name]: null }));
    if (error) setError(null);
  }

  function validate() {
    const errs = {};
    if (!form.name.trim()) errs.name = "Full name is required";
    if (!form.email.trim()) errs.email = "Email is required";
    if (form.phone && !/^\+?[0-9\s\-()]{7,15}$/.test(form.phone))
      errs.phone = "Enter a valid phone number";
    if (form.password.length < 6)
      errs.password = "Password must be at least 6 characters";
    if (form.password !== form.confirm) errs.confirm = "Passwords do not match";
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          phone: form.phone.trim() || null,
        }),
      });
      const data = await res.json();

      if (res.status === 409) {
        setError("An account with this email already exists.");
        return;
      }
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }

      setSuccess(true);
      setTimeout(() => navigate("/login"), 2000);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="cv-auth">
      <div className="cv-auth-filmstrip left">
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} className="cv-auth-filmstrip-hole" />
        ))}
      </div>

      <div className="cv-auth-card">
        <div className="cv-auth-brand">
          <div className="cv-auth-brand-mark">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
              <path d="M20 3H4a1 1 0 00-1 1v16a1 1 0 001 1h16a1 1 0 001-1V4a1 1 0 00-1-1zm-9 13H7v-2h4v2zm0-4H7v-2h4v2zm6 4h-4v-6h4v6z" />
            </svg>
          </div>
          <span className="cv-auth-brand-name">CineVillage</span>
        </div>

        <h1 className="cv-auth-title">Join CineVillage</h1>
        <p className="cv-auth-subtitle">
          Create your account to start booking tickets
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
          <div className="cv-auth-success">
            ✓ Account created! Redirecting to sign in…
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Name + Phone row */}
          <div className="cv-auth-row">
            <div className="cv-auth-field">
              <label className="cv-auth-label">Full name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Jane Doe"
                required
                autoComplete="name"
                className={`cv-auth-input${fieldErrors.name ? " invalid" : ""}`}
              />
              {fieldErrors.name && (
                <div className="cv-auth-field-hint">{fieldErrors.name}</div>
              )}
            </div>

            <div className="cv-auth-field">
              <label className="cv-auth-label">
                Phone{" "}
                <span style={{ color: "#444", fontWeight: 400 }}>
                  (optional)
                </span>
              </label>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+65 9123 4567"
                autoComplete="tel"
                className={`cv-auth-input${fieldErrors.phone ? " invalid" : ""}`}
              />
              {fieldErrors.phone && (
                <div className="cv-auth-field-hint">{fieldErrors.phone}</div>
              )}
            </div>
          </div>

          {/* Email */}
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
              className={`cv-auth-input${fieldErrors.email ? " invalid" : ""}`}
            />
            {fieldErrors.email && (
              <div className="cv-auth-field-hint">{fieldErrors.email}</div>
            )}
          </div>

          {/* Password */}
          <div className="cv-auth-field">
            <label className="cv-auth-label">Password</label>
            <div className="cv-auth-input-wrap">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Min. 6 characters"
                required
                autoComplete="new-password"
                className={`cv-auth-input has-toggle${fieldErrors.password ? " invalid" : ""}`}
              />
              <button
                type="button"
                className="cv-auth-toggle"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? "Hide" : "Show"}
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
            {form.password && (
              <>
                <div className="cv-pw-strength">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className={`cv-pw-bar${pwStrength >= i ? ` ${STRENGTH_CLASSES[pwStrength]}` : ""}`}
                    />
                  ))}
                </div>
                <div className="cv-pw-label">{STRENGTH_LABELS[pwStrength]}</div>
              </>
            )}
            {fieldErrors.password && (
              <div className="cv-auth-field-hint">{fieldErrors.password}</div>
            )}
          </div>

          {/* Confirm password */}
          <div className="cv-auth-field">
            <label className="cv-auth-label">Confirm password</label>
            <div className="cv-auth-input-wrap">
              <input
                type={showConfirm ? "text" : "password"}
                name="confirm"
                value={form.confirm}
                onChange={handleChange}
                placeholder="••••••••"
                required
                autoComplete="new-password"
                className={`cv-auth-input has-toggle${fieldErrors.confirm ? " invalid" : ""}`}
              />
              <button
                type="button"
                className="cv-auth-toggle"
                onClick={() => setShowConfirm((p) => !p)}
                aria-label={showConfirm ? "Hide" : "Show"}
              >
                <EyeIcon open={showConfirm} />
              </button>
            </div>
            {fieldErrors.confirm && (
              <div className="cv-auth-field-hint">{fieldErrors.confirm}</div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || success}
            className="cv-auth-submit"
          >
            {loading ? "Creating account…" : "Create Account"}
          </button>
        </form>

        <p className="cv-auth-terms">
          By registering you agree to CineVillage's terms of service and privacy
          policy.
        </p>

        <div className="cv-auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
