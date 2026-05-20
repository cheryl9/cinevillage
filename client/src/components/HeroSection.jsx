import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:3000";

export default function HeroSection({ movie }) {
  const navigate = useNavigate();
  const isComingSoon = movie ? new Date(movie.releaseDate) > new Date() : false;

  return (
    <section className="cv-hero">
      <div className="cv-hero-bg">
        {movie?.posterURL && (
          <img
            src={`${API_BASE}${movie.posterURL}`}
            alt={movie.title}
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
        )}
      </div>
      <div className="cv-hero-noise" />

      <div className="cv-hero-content">
        <div className="cv-hero-eyebrow">Featured Film</div>

        {movie ? (
          <>
            <h1 className="cv-hero-title">{movie.title}</h1>
            <div className="cv-hero-meta">
              {movie.rating && (
                <span className="cv-hero-rating-badge">{movie.rating}</span>
              )}
              {movie.genre && <span>{movie.genre}</span>}
              <span style={{ color: "#555" }}>•</span>
              <span>{isComingSoon ? "Coming Soon" : "Now Showing"}</span>
            </div>
            {movie.description && (
              <p className="cv-hero-desc">{movie.description}</p>
            )}
            <div className="cv-hero-actions">
              <button
                className="cv-btn-primary"
                onClick={() => navigate(`/movies/${movie._id}`)}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z"/>
                </svg>
                Book Now
              </button>
              <button
                className="cv-btn-ghost"
                onClick={() => navigate(`/movies/${movie._id}`)}
              >
                More Info
              </button>
            </div>
          </>
        ) : (
          <h1 className="cv-hero-title">CineVillage</h1>
        )}
      </div>
    </section>
  );
}