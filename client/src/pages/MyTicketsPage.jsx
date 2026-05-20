import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import TicketCard from "../components/TicketCard";
import Pagination from "../components/Pagination";
import "../styles/shared.css";

const API_BASE = "http://localhost:3000";
const ITEMS_PER_PAGE = 6;

const COLORS = {
  bg: "#0a0a0f",
  surface: "#12121a",
  border: "#1e1e2e",
  red: "#e50914",
  text: "#ffffff",
  muted: "#8b8b9e",
};

function isUpcoming(str) {
  return str && new Date(str) > new Date();
}

function SectionLabel({ label, count }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        marginBottom: "1rem",
      }}
    >
      <span
        style={{
          fontSize: "11px",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          color: COLORS.muted,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: "11px",
          background: COLORS.surface,
          border: `1px solid ${COLORS.border}`,
          borderRadius: "20px",
          padding: "1px 8px",
          color: COLORS.muted,
        }}
      >
        {count}
      </span>
      <div style={{ flex: 1, height: "1px", background: COLORS.border }} />
    </div>
  );
}

export default function MyTicketsPage() {
  const { isLoggedIn, user } = useAuth();
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [currentPageUpcoming, setCurrentPageUpcoming] = useState(1);
  const [currentPagePast, setCurrentPagePast] = useState(1);

  useEffect(() => {
    if (!isLoggedIn || !user?.email) {
      setLoading(false);
      return;
    }

    fetch(`${API_BASE}/api/bookings/my?email=${encodeURIComponent(user.email)}`)
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => {
        setTickets(data);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, [isLoggedIn, user]);

  /* ── not logged in ── */
  if (!isLoggedIn) {
    return (
      <div className="cv-centered" style={{ background: COLORS.bg }}>
        <h2
          style={{
            marginBottom: "0.5rem",
            fontWeight: 800,
            fontSize: "1.3rem",
          }}
        >
          Sign in to view your tickets
        </h2>
        <p
          style={{
            color: COLORS.muted,
            marginBottom: "1.75rem",
            fontSize: "14px",
          }}
        >
          Your booking history will appear here.
        </p>
        <button className="cv-btn-red" onClick={() => navigate("/login")}>
          Sign in
        </button>
      </div>
    );
  }

  /* ── loading ── */
  if (loading) {
    return (
      <div className="cv-centered" style={{ background: COLORS.bg }}>
        <div className="cv-spinner" />
        <p style={{ color: COLORS.muted, marginTop: "1rem", fontSize: "14px" }}>
          Loading your tickets…
        </p>
      </div>
    );
  }

  /* ── error ── */
  if (error) {
    return (
      <div className="cv-centered" style={{ background: COLORS.bg }}>
        <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>⚠️</div>
        <p style={{ color: COLORS.muted, marginBottom: "1.5rem" }}>
          Couldn't load your bookings. Please try again.
        </p>
        <button className="cv-btn-red" onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    );
  }

  const upcoming = tickets.filter((t) => isUpcoming(t.screening?.startTime));
  const past = tickets.filter((t) => !isUpcoming(t.screening?.startTime));

  const upcomingTotalPages = Math.ceil(upcoming.length / ITEMS_PER_PAGE);
  const pastTotalPages = Math.ceil(past.length / ITEMS_PER_PAGE);

  const upcomingStart = (currentPageUpcoming - 1) * ITEMS_PER_PAGE;
  const upcomingPaginated = upcoming.slice(
    upcomingStart,
    upcomingStart + ITEMS_PER_PAGE,
  );

  const pastStart = (currentPagePast - 1) * ITEMS_PER_PAGE;
  const pastPaginated = past.slice(pastStart, pastStart + ITEMS_PER_PAGE);

  return (
    <div
      style={{ background: COLORS.bg, minHeight: "100vh", color: COLORS.text }}
    >
      <div
        style={{
          maxWidth: "860px",
          margin: "0 auto",
          padding: "2.5rem 1.5rem",
        }}
      >
        <h1
          style={{
            fontSize: "clamp(1.5rem, 3vw, 2rem)",
            fontWeight: 900,
            textTransform: "uppercase",
            letterSpacing: "-0.01em",
            marginBottom: "0.25rem",
          }}
        >
          My Tickets
        </h1>
        <p
          style={{
            color: COLORS.muted,
            fontSize: "13px",
            marginBottom: "2.5rem",
          }}
        >
          Logged in as{" "}
          <span style={{ color: "#ccc" }}>{user?.name || user?.email}</span>
        </p>

        {/* Empty state */}
        {tickets.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "3.5rem 2rem",
              background: COLORS.surface,
              borderRadius: "14px",
              border: `1px solid ${COLORS.border}`,
            }}
          >
            <h3 style={{ fontWeight: 700, marginBottom: "0.5rem" }}>
              No bookings yet
            </h3>
            <p
              style={{
                color: COLORS.muted,
                fontSize: "14px",
                marginBottom: "1.5rem",
              }}
            >
              Your ticket history will appear here after your first booking.
            </p>
            <button className="cv-btn-red" onClick={() => navigate("/")}>
              Browse movies →
            </button>
          </div>
        )}

        {/* Upcoming */}
        {upcoming.length > 0 && (
          <section style={{ marginBottom: "3rem" }}>
            <SectionLabel label="Upcoming" count={upcoming.length} />
            <div
              style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              {upcomingPaginated.map((t) => (
                <TicketCard key={t._id} ticket={t} upcoming />
              ))}
            </div>
            <Pagination
              currentPage={currentPageUpcoming}
              totalPages={upcomingTotalPages}
              onPageChange={setCurrentPageUpcoming}
            />
          </section>
        )}

        {/* Past — read-only, dimmed */}
        {past.length > 0 && (
          <section>
            <SectionLabel label="Past" count={past.length} />
            <div
              style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              {pastPaginated.map((t) => (
                <TicketCard key={t._id} ticket={t} upcoming={false} />
              ))}
            </div>
            <Pagination
              currentPage={currentPagePast}
              totalPages={pastTotalPages}
              onPageChange={setCurrentPagePast}
            />
          </section>
        )}
      </div>
    </div>
  );
}
