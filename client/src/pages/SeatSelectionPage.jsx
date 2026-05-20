import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import SeatMap, { SEAT_PRICES } from "../components/SeatMap";
import "../styles/shared.css";
import "../styles/seats.css";

/* ─── helpers ──────────────────────────────────────────────── */
function formatDateTime(str) {
  return new Date(str).toLocaleString("en-SG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function isPast(str) {
  return new Date(str) < new Date();
}

function getSeatType(seatId, seatMap) {
  const rowIndex = seatId.charCodeAt(0) - 65;
  const colIndex = parseInt(seatId.slice(1)) - 1;
  const type = seatMap?.[rowIndex]?.[colIndex];
  return type || "Normal";
}

function getBookableUnits(seatMap) {
  const units = [];
  seatMap.forEach((row, rIdx) => {
    let cIdx = 0;
    while (cIdx < row.length) {
      const type = row[cIdx];
      const id = String.fromCharCode(65 + rIdx) + (cIdx + 1);
      if (type === "Couple" && row[cIdx + 1] === "Couple") {
        units.push({ id, type: "Couple" });
        cIdx += 2;
      } else if (type !== "Blocked") {
        units.push({ id, type });
        cIdx++;
      } else {
        cIdx++;
      }
    }
  });
  return units;
}

function isSoldOut(seatMap, bookedSeats) {
  const units = getBookableUnits(seatMap);
  return units.length > 0 && units.every((u) => bookedSeats.includes(u.id));
}

/* ─── component ─────────────────────────────────────────────── */
function SeatSelectionPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [screening, setScreening] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(`http://localhost:3000/api/screenings/${id}/seats`)
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => {
        setScreening(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [id]);

  /* ── loading ── */
  if (loading) {
    return (
      <div className="cv-centered">
        <div className="cv-spinner" />
        <p
          style={{ color: "var(--muted)", marginTop: "1rem", fontSize: "14px" }}
        >
          Loading seat map…
        </p>
      </div>
    );
  }

  /* ── not found ── */
  if (!screening) {
    return (
      <div className="cv-centered">
        <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>⚠️</div>
        <p style={{ color: "var(--muted)", marginBottom: "1.5rem" }}>
          Screening not found or failed to load.
        </p>
        <button onClick={() => navigate("/")} className="cv-btn-red">
          ← Back to movies
        </button>
      </div>
    );
  }

  /* ── past screening ── */
  if (isPast(screening.startTime)) {
    return (
      <div className="cv-centered">
        <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>🕐</div>
        <h3 style={{ marginBottom: "0.5rem" }}>This screening has ended</h3>
        <p
          style={{
            color: "var(--muted)",
            marginBottom: "1.5rem",
            fontSize: "14px",
          }}
        >
          {screening.movie?.title} · {formatDateTime(screening.startTime)}
        </p>
        <button onClick={() => navigate(-1)} className="cv-btn-red">
          ← Choose another screening
        </button>
      </div>
    );
  }

  const soldOut = isSoldOut(screening.hall.seatMap, screening.bookedSeats);

  function handleSeatClick(seatId) {
    setSelectedSeats((prev) =>
      prev.includes(seatId)
        ? prev.filter((s) => s !== seatId)
        : [...prev, seatId],
    );
  }

  function handleBook() {
    if (selectedSeats.length === 0 || soldOut) return;

    const seatDetails = selectedSeats.map((seatId) => {
      const type = getSeatType(seatId, screening.hall.seatMap);
      return { id: seatId, type, price: SEAT_PRICES[type] || 0 };
    });

    navigate("/checkout", {
      state: { screening, selectedSeats, seatDetails },
    });
  }

  const totalPrice = selectedSeats.reduce((sum, seatId) => {
    const type = getSeatType(seatId, screening.hall.seatMap);
    const price =
      type === "Couple" ? SEAT_PRICES.Couple : SEAT_PRICES[type] || 0;
    return sum + (SEAT_PRICES[type] || 0);
  }, 0);

  const ticketCount = selectedSeats.reduce((sum, seatId) => {
    const type = getSeatType(seatId, screening.hall.seatMap);
    return sum + (type === "Couple" ? 2 : 1);
  }, 0);

  return (
    <div className="ss-page">
      <div className="ss-container">
        {/* Back */}
        <button onClick={() => navigate(-1)} className="cv-btn-back">
          ← Back
        </button>

        {/* Header */}
        <div className="ss-header">
          <h1 className="ss-title">{screening.movie?.title}</h1>
          <p className="ss-meta">
            📅 {formatDateTime(screening.startTime)}
            &nbsp;·&nbsp; 📍 {screening.hall.cinema?.name} ·{" "}
            {screening.hall.name}
          </p>
        </div>

        {/* Sold out banner */}
        {soldOut && (
          <div className="ss-soldout-banner">
            🎟 This screening is sold out.
          </div>
        )}

        {/* Error banner */}
        {errorMsg && (
          <div className="cv-alert-warning">
            <span>⚠️ {errorMsg}</span>
            <button
              onClick={() => setErrorMsg(null)}
              className="cv-alert-dismiss"
            >
              ✕
            </button>
          </div>
        )}

        {/* Seat Map */}
        <div className="ss-seatmap">
          <SeatMap
            seatMap={screening.hall.seatMap}
            bookedSeats={screening.bookedSeats}
            selectedSeats={selectedSeats}
            onSeatClick={soldOut ? () => {} : handleSeatClick}
          />
        </div>
      </div>

      {/* Sticky bottom booking bar */}
      <div className="ss-booking-bar">
        {/* Left: selected seat info */}
        <div className="ss-seat-info">
          {selectedSeats.length === 0 ? (
            <span className="ss-seat-info-empty">
              {soldOut
                ? "No seats available"
                : "Select seats above to continue"}
            </span>
          ) : (
            <div>
              <span style={{ fontWeight: 700 }}>
                {ticketCount} ticket{ticketCount > 1 ? "s" : ""}
              </span>
              <span className="ss-selected-seats">
                {selectedSeats.sort().join(", ")}
              </span>
              <div className="ss-seat-details-list">
                {selectedSeats
                  .sort()
                  .map((seatId) => {
                    const type = getSeatType(seatId, screening.hall.seatMap);
                    const label =
                      type === "Couple" ? "Couple seat (pair)" : type;
                    return `${seatId} · ${label} · S$${SEAT_PRICES[type]?.toFixed(2)}`;
                  })
                  .join("  ·  ")}
              </div>
            </div>
          )}
        </div>

        {/* Right: total + book button */}
        <div className="ss-booking-right">
          {selectedSeats.length > 0 && (
            <div className="ss-total-section">
              <div className="ss-total-label">Total</div>
              <div className="ss-total-amount">S${totalPrice.toFixed(2)}</div>
            </div>
          )}
          <button
            onClick={handleBook}
            disabled={selectedSeats.length === 0 || soldOut}
            className="ss-book-btn"
          >
            {soldOut ? "Sold Out" : "Book Now"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default SeatSelectionPage;
