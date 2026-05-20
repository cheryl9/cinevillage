const API_BASE = "http://localhost:3000";

const COLORS = {
  surface: "#12121a",
  border:  "#1e1e2e",
  red:     "#e50914",
  text:    "#ffffff",
  muted:   "#8b8b9e",
  green:   "#22c55e",
  greenBg: "rgba(34,197,94,0.12)",
};

function formatDate(str) {
  return new Date(str).toLocaleDateString("en-SG", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });
}

function formatTime(str) {
  return new Date(str).toLocaleTimeString("en-SG", {
    hour: "2-digit", minute: "2-digit", hour12: true,
  });
}

// Safe field extractors — handle aggregation pipeline shapes
function getMovieTitle(ticket) {
  if (Array.isArray(ticket.movie) && ticket.movie.length > 0)
    return ticket.movie[0]?.title || ticket.movie[0]?.name || "Unknown Movie";
  return ticket.movie?.title || "Unknown Movie";
}

function getPosterURL(ticket) {
  if (Array.isArray(ticket.movie) && ticket.movie.length > 0)
    return ticket.movie[0]?.posterURL || null;
  return ticket.movie?.posterURL || null;
}

export default function TicketCard({ ticket, upcoming }) {
  const screeningTime = ticket.screening?.startTime || null;
  const movieTitle    = getMovieTitle(ticket);
  const posterURL     = getPosterURL(ticket);
  const cinemaName    = ticket.cinema?.name  || "Unknown Cinema";
  const hallName      = ticket.hall?.name    || "Unknown Hall";

  return (
    <div style={{
      display: "flex",
      gap: "1.25rem",
      background: COLORS.surface,
      border: `1px solid ${upcoming ? COLORS.red : COLORS.border}`,
      borderRadius: "12px",
      padding: "1.25rem",
      alignItems: "flex-start",
      flexWrap: "wrap",
      opacity: upcoming ? 1 : 0.65,
    }}>
      {/* Poster thumbnail */}
      <div style={{
        width: "58px", height: "82px", borderRadius: "6px",
        background: "#1e1e2e", flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        overflow: "hidden", border: `1px solid ${COLORS.border}`,
      }}>
        {posterURL ? (
          <img
            src={`${API_BASE}${posterURL}`}
            alt="poster"
            onError={(e) => { e.currentTarget.style.display = "none"; }}
            style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "6px" }}
          />
        ) : (
          <span style={{ fontSize: "1.4rem" }}>🎬</span>
        )}
      </div>

      {/* Main info */}
      <div style={{ flex: 1, minWidth: "200px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem", flexWrap: "wrap" }}>
          <h3 style={{ fontSize: "1rem", fontWeight: 700, margin: 0, color: COLORS.text }}>
            {movieTitle}
          </h3>
          {upcoming && (
            <span style={{
              background: COLORS.greenBg,
              color: COLORS.green,
              fontSize: "10px",
              padding: "2px 8px",
              borderRadius: "20px",
              fontWeight: 600,
              border: `1px solid ${COLORS.green}33`,
            }}>
              Upcoming
            </span>
          )}
        </div>

        {screeningTime && (
          <p style={{ color: COLORS.muted, fontSize: "13px", margin: "0 0 4px" }}>
            📅 {formatDate(screeningTime)} at {formatTime(screeningTime)}
          </p>
        )}
        <p style={{ color: COLORS.muted, fontSize: "13px", margin: "0 0 4px" }}>
          📍 {cinemaName} · {hallName}
        </p>
        <p style={{ color: COLORS.muted, fontSize: "13px", margin: 0 }}>
          🎟 Seats:{" "}
          <span style={{ fontWeight: 600, color: COLORS.text, wordBreak: "break-word" }}>
            {ticket.seats?.join(", ") || "—"}
          </span>
        </p>
      </div>

      {/* Price + booked date */}
      <div style={{ textAlign: "right", flexShrink: 0, minWidth: "90px" }}>
        <div style={{ fontWeight: 800, fontSize: "1.1rem", marginBottom: "4px", color: COLORS.text }}>
          S${(ticket.totalPrice || 0).toFixed(2)}
        </div>
        <div style={{ fontSize: "11px", color: COLORS.muted }}>
          Booked {ticket.createdAt ? formatDate(ticket.createdAt) : "—"}
        </div>
      </div>
    </div>
  );
}