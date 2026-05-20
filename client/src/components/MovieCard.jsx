import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:3000";

const GENRE_COLORS = {
  "Sci-Fi":  "#3b82f6",
  Action:    "#ef4444",
  Thriller:  "#f59e0b",
  Drama:     "#8b5cf6",
  Comedy:    "#10b981",
  Horror:    "#6b7280",
};

const POSTER_GRADIENTS = [
  "linear-gradient(160deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
  "linear-gradient(160deg, #2d1b69 0%, #11998e 100%)",
  "linear-gradient(160deg, #0f0c29 0%, #302b63 50%, #24243e 100%)",
  "linear-gradient(160deg, #1a0533 0%, #6b0f1a 100%)",
  "linear-gradient(160deg, #0d1117 0%, #161b22 50%, #1c2128 100%)",
  "linear-gradient(160deg, #1a1a1a 0%, #4a1942 100%)",
  "linear-gradient(160deg, #0f2027 0%, #203a43 50%, #2c5364 100%)",
  "linear-gradient(160deg, #1a0000 0%, #3d0000 100%)",
];

export default function MovieCard({ movie, index }) {
  const navigate = useNavigate();
  const isComingSoon = new Date(movie.releaseDate) > new Date();
  const genreColor = GENRE_COLORS[movie.genre] || "#666";

  function goToDetail(e) {
    e.stopPropagation();
    navigate(`/movies/${movie._id}`);
  }

  return (
    <div className="cv-card" onClick={goToDetail}>
      {/* Badge */}
      <span className={`cv-badge ${isComingSoon ? "cv-badge-coming" : "cv-badge-showing"}`}>
        {isComingSoon ? "Coming Soon" : "Now Showing"}
      </span>

      {/* Poster or gradient placeholder */}
      {movie.posterURL ? (
        <img
          src={`${API_BASE}${movie.posterURL}`}
          alt={movie.title}
          className="cv-card-poster"
          onError={(e) => { e.currentTarget.style.display = "none"; }}
        />
      ) : (
        <div
          className="cv-card-poster-placeholder"
          style={{ background: POSTER_GRADIENTS[index % POSTER_GRADIENTS.length] }}
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5">
            <rect x="2" y="2" width="20" height="20" rx="3"/>
            <path d="M7 2v20M17 2v20M2 12h20M2 7h5M17 7h5M2 17h5M17 17h5"/>
          </svg>
          <div className="cv-card-placeholder-title">{movie.title}</div>
        </div>
      )}

      {/* Hover overlay */}
      <div className="cv-card-overlay">
        <div className="cv-card-overlay-title">{movie.title}</div>
        <div className="cv-card-overlay-meta">
          <span className="cv-genre-dot" style={{ background: genreColor }} />
          {movie.genre}
        </div>
        <div className="cv-card-overlay-actions">
          <button className="cv-card-play-btn" onClick={goToDetail}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
              <path d="M8 5v14l11-7z"/>
            </svg>
          </button>
          <button className="cv-card-details-btn" onClick={goToDetail}>
            Details
          </button>
        </div>
      </div>

      {/* Info bar */}
      <div className="cv-card-info">
        <div className="cv-card-title">{movie.title}</div>
        <div className="cv-card-subtitle">
          <span className="cv-genre-dot" style={{ background: genreColor }} />
          {movie.genre}
          {movie.rating && <span className="cv-rating">{movie.rating}</span>}
        </div>
      </div>
    </div>
  );
}