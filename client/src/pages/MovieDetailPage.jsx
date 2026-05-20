import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../styles/shared.css";

const API_BASE = "http://localhost:3000";

const COLORS = {
  bg: "#0a0a0f",
  surface: "#12121a",
  border: "#1e1e2e",
  red: "#e50914",
  text: "#ffffff",
  muted: "#8b8b9e",
};

/* ── helpers ── */
function formatDate(str) {
  return new Date(str).toLocaleDateString("en-SG", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}
function formatTime(str) {
  return new Date(str).toLocaleTimeString("en-SG", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}
function groupByDate(screenings) {
  return screenings.reduce((map, s) => {
    const date = formatDate(s.startTime);
    if (!map[date]) map[date] = [];
    map[date].push(s);
    return map;
  }, {});
}

/* ── Tag pill ── */
function Tag({ label }) {
  return (
    <span
      style={{
        padding: "3px 12px",
        borderRadius: "20px",
        background: COLORS.surface,
        fontSize: "12px",
        color: COLORS.muted,
        fontWeight: 500,
        border: `1px solid ${COLORS.border}`,
      }}
    >
      {label}
    </span>
  );
}

/* ── EmptyState ── */
function EmptyState({ message }) {
  return (
    <div
      style={{
        padding: "1rem 1.5rem",
        background: COLORS.surface,
        borderRadius: "10px",
        border: `1px solid ${COLORS.border}`,
        color: COLORS.muted,
        fontSize: "14px",
      }}
    >
      {message}
    </div>
  );
}

/* ── ScreeningButton ── */
function ScreeningButton({ screening }) {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);

  return (
    <button
      onClick={() => navigate(`/screenings/${screening._id}/seats`)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        padding: "0.6rem 1.1rem",
        borderRadius: "8px",
        border: `1.5px solid ${hovered ? COLORS.red : COLORS.border}`,
        background: hovered ? COLORS.red : COLORS.surface,
        cursor: "pointer",
        textAlign: "left",
        transition: "all 0.15s ease",
        color: COLORS.text,
      }}
    >
      <div style={{ fontWeight: 700, fontSize: "15px" }}>
        {formatTime(screening.startTime)}
      </div>
      <div
        style={{
          fontSize: "11px",
          color: hovered ? "rgba(255,255,255,0.75)" : COLORS.muted,
          marginTop: "2px",
        }}
      >
        {screening.hall.name}
      </div>
    </button>
  );
}

/* ── CinemaSection ── */
function CinemaSection({ cinemaName, byDate }) {
  return (
    <div style={{ marginBottom: "2rem" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          fontSize: "14px",
          fontWeight: 700,
          color: COLORS.text,
          marginBottom: "1rem",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          borderLeft: `3px solid ${COLORS.red}`,
          paddingLeft: "0.75rem",
        }}
      >
        📍 {cinemaName}
      </div>

      {Object.entries(byDate).map(([date, screenings]) => (
        <div
          key={date}
          style={{ marginBottom: "1.25rem", paddingLeft: "1rem" }}
        >
          <p
            style={{
              fontSize: "12px",
              color: COLORS.muted,
              marginBottom: "0.6rem",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            {date}
          </p>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            {screenings.map((s) => (
              <ScreeningButton key={s._id} screening={s} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Main component ── */
export default function MovieDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`${API_BASE}/api/movies/${id}`)
      .then((r) => {
        if (!r.ok)
          throw new Error(r.status === 404 ? "not_found" : "server_error");
        return r.json();
      })
      .then(({ movie, cinemaGroups }) => {
        setMovie({ ...movie, cinemaGroups: cinemaGroups || [] });
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="cv-centered" style={{ background: COLORS.bg }}>
        <div className="cv-spinner" />
        <p style={{ color: COLORS.muted, marginTop: "1rem", fontSize: "14px" }}>
          Loading movie details…
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cv-centered" style={{ background: COLORS.bg }}>
        <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>
          {error === "not_found" ? "🎬" : "⚠️"}
        </div>
        <p style={{ color: COLORS.muted, marginBottom: "1.5rem" }}>
          {error === "not_found"
            ? "Movie not found."
            : "Something went wrong. Please try again."}
        </p>
        <button className="cv-btn-back" onClick={() => navigate("/")}>
          ← Back to movies
        </button>
      </div>
    );
  }

  const isComingSoon = new Date(movie.releaseDate) > new Date();
  const hasFutureScreenings = movie.cinemaGroups?.length > 0;

  return (
    <div
      style={{ background: COLORS.bg, minHeight: "100vh", color: COLORS.text }}
    >
      <div
        style={{ maxWidth: "1100px", margin: "0 auto", padding: "2rem 1.5rem" }}
      >
        <button className="cv-btn-back" onClick={() => navigate("/")}>
          ← Back
        </button>

        {/* Header: poster + info */}
        <div
          style={{
            display: "flex",
            gap: "2.5rem",
            marginBottom: "0.5rem",
            flexWrap: "wrap",
          }}
        >
          {/* Poster */}
          <div
            style={{
              width: "200px",
              minWidth: "200px",
              height: "295px",
              background: COLORS.surface,
              borderRadius: "10px",
              flexShrink: 0,
              overflow: "hidden",
              border: `1px solid ${COLORS.border}`,
              position: "relative",
            }}
          >
            {movie.posterURL ? (
              <img
                src={`${API_BASE}${movie.posterURL}`}
                alt={movie.title}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            ) : (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  background: COLORS.surface,
                }}
              >
                <span style={{ fontSize: "2rem" }}>🎬</span>
                <span
                  style={{
                    fontSize: "11px",
                    marginTop: "0.5rem",
                    color: COLORS.muted,
                  }}
                >
                  No poster
                </span>
              </div>
            )}
          </div>

          {/* Info */}
          <div style={{ flex: 1, minWidth: "250px" }}>
            <span
              style={{
                fontSize: "11px",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: COLORS.red,
                fontWeight: 600,
                display: "block",
                marginBottom: "0.75rem",
              }}
            >
              {isComingSoon ? "Coming Soon" : "Now Showing"}
            </span>

            <h1
              style={{
                fontSize: "clamp(1.8rem, 4vw, 2.8rem)",
                fontWeight: 900,
                textTransform: "uppercase",
                letterSpacing: "-0.02em",
                marginBottom: "1rem",
                lineHeight: 1.1,
              }}
            >
              {movie.title}
            </h1>

            <div
              style={{
                display: "flex",
                gap: "0.5rem",
                flexWrap: "wrap",
                marginBottom: "1.25rem",
              }}
            >
              {[
                movie.rating,
                movie.genre,
                movie.language,
                movie.duration && `${movie.duration} min`,
              ]
                .filter(Boolean)
                .map((tag) => (
                  <Tag key={tag} label={tag} />
                ))}
            </div>

            {movie.description && (
              <p
                style={{
                  color: COLORS.muted,
                  lineHeight: 1.75,
                  marginBottom: "1.5rem",
                  maxWidth: "560px",
                  fontSize: "15px",
                }}
              >
                {movie.description}
              </p>
            )}

            {movie.releaseDate && (
              <p style={{ fontSize: "13px", color: COLORS.muted }}>
                Release:{" "}
                <span style={{ color: "#ccc" }}>
                  {new Date(movie.releaseDate).toLocaleDateString("en-SG", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </p>
            )}
          </div>
        </div>

        <div
          style={{ borderTop: `1px solid ${COLORS.border}`, margin: "2rem 0" }}
        />

        {/* Screenings */}
        <h2
          style={{
            fontSize: "1.1rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            marginBottom: "1.5rem",
          }}
        >
          Screenings
        </h2>

        {isComingSoon && (
          <EmptyState message="No screenings scheduled yet — check back soon." />
        )}
        {!isComingSoon && !hasFutureScreenings && (
          <EmptyState message="No upcoming screenings available for this title." />
        )}

        {hasFutureScreenings &&
          movie.cinemaGroups.map(({ cinema, screenings }) => (
            <CinemaSection
              key={cinema._id}
              cinemaName={cinema.name}
              byDate={groupByDate(screenings)}
            />
          ))}
      </div>
    </div>
  );
}
