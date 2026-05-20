import { useState, useEffect } from "react";
import HeroSection from "../components/HeroSection";
import FilterPills from "../components/FilterPills";
import MovieCard from "../components/MovieCard";
import Pagination from "../components/Pagination";
import "../styles/shared.css";
import "../styles/home.css";

const API_BASE = "http://localhost:3000";
const ITEMS_PER_PAGE = 4;

export default function HomePage() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetch(`${API_BASE}/api/movies`)
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => {
        setMovies(data);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, []);

  const now = new Date();
  const filtered = movies.filter((m) => {
    const isComingSoon = new Date(m.releaseDate) > now;
    if (filter === "now-showing") return !isComingSoon;
    if (filter === "coming-soon") return isComingSoon;
    return true;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedMovies = filtered.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  const featured = movies[0] || null;

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    setCurrentPage(1);
  };

  return (
    <div className="cv-home">
      <HeroSection movie={featured} />

      <FilterPills active={filter} onChange={handleFilterChange} />

      <div className="cv-section">
        <div className="cv-section-header">
          <h2 className="cv-section-title">
            {filter === "all"
              ? "All Movies"
              : filter === "now-showing"
                ? "Now Showing"
                : "Coming Soon"}
          </h2>
          {!loading && !error && (
            <span style={{ fontSize: "13px", color: "#555" }}>
              {filtered.length} titles
            </span>
          )}
        </div>

        {loading ? (
          <div className="cv-grid">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="cv-skeleton" />
            ))}
          </div>
        ) : error ? (
          <div className="cv-grid-error">
            <div style={{ fontSize: "2rem", marginBottom: "12px" }}>⚠️</div>
            <p>Failed to load movies. Please try again.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="cv-empty">
            <div className="cv-empty-icon">🎬</div>
            <p className="cv-empty-text">No movies found.</p>
          </div>
        ) : (
          <>
            <div className="cv-grid">
              {paginatedMovies.map((movie, i) => (
                <MovieCard key={movie._id} movie={movie} index={i} />
              ))}
            </div>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </div>
    </div>
  );
}
