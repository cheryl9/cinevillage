import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/shared.css";

const API_BASE = "http://localhost:3000";

const COLORS = {
  bg: "#0a0a0f",
  surface: "#12121a",
  border: "#1e1e2e",
  red: "#e50914",
  text: "#ffffff",
  muted: "#8b8b9e",
  green: "#22c55e",
  greenBg: "rgba(34,197,94,0.12)",
  amber: "#f59e0b",
  amberBg: "#1a0a00",
};

/* ── helpers ── */
function formatDateTime(str) {
  return new Date(str).toLocaleString("en-SG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}
function isPast(str) {
  return new Date(str) < new Date();
}
function getMovieTitle(s) {
  return s?.movie?.title || s?.movie?.name || "Unknown Movie";
}

/* ── Expand couple seat ID into two IDs for the API ── */
function expandSeatsForBooking(selectedSeats, seatDetails) {
  return selectedSeats.flatMap((seatId) => {
    const detail = seatDetails?.find((s) => s.id === seatId);
    if (detail?.type === "Couple") {
      const row = seatId[0];
      const col = parseInt(seatId.slice(1));
      return [seatId, `${row}${col + 1}`];
    }
    return [seatId];
  });
}

/* ── SummaryField: small label + bold value ── */
function SummaryField({ label, value }) {
  return (
    <div>
      <p
        style={{
          color: COLORS.muted,
          fontSize: "11px",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          margin: "0 0 4px",
        }}
      >
        {label}
      </p>
      <p style={{ fontWeight: 700, fontSize: "14px", margin: 0 }}>{value}</p>
    </div>
  );
}

/* ── SeatRow: one seat line in the breakdown ── */
function SeatRow({ seat }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "0.6rem 0.9rem",
        background: "rgba(34,197,94,0.07)",
        border: "1px solid rgba(34,197,94,0.15)",
        borderRadius: "8px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <span
          style={{
            background: COLORS.green,
            color: "#000",
            fontWeight: 800,
            fontSize: "12px",
            padding: "2px 8px",
            borderRadius: "5px",
          }}
        >
          {seat.id}
        </span>
        <span style={{ color: COLORS.muted, fontSize: "13px" }}>
          {seat.type === "Couple" ? "Couple (2 tickets)" : seat.type}
        </span>
      </div>
      <span style={{ fontWeight: 700, fontSize: "14px" }}>
        {seat.type === "Couple"
          ? `2 × S$${(seat.price / 2).toFixed(2)}`
          : `S$${seat.price?.toFixed(2)}`}
      </span>
    </div>
  );
}

/* ── SummaryRow: label + value in a flex row ── */
function SummaryRow({ label, value, highlight }) {
  return (
    <p
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: "1rem",
        fontSize: "14px",
        margin: "0 0 0.5rem",
      }}
    >
      <span style={{ color: COLORS.muted }}>{label}</span>
      <span style={highlight ? { color: COLORS.green, fontWeight: 700 } : {}}>
        {value}
      </span>
    </p>
  );
}

/* ── Main component ── */
export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user: authUser } = useAuth();

  const { screening, selectedSeats, seatDetails } = location.state || {};

  const [customerName, setCustomerName] = useState(authUser?.name || "");
  const [customerEmail, setCustomerEmail] = useState(authUser?.email || "");
  const [errors, setErrors] = useState({});
  const [bookingState, setBookingState] = useState("idle");
  const [errorMsg, setErrorMsg] = useState(null);
  const [conflictSeats, setConflictSeats] = useState([]);
  const [bookingRef, setBookingRef] = useState(null);

  useEffect(() => {
    if (!screening || !selectedSeats?.length) navigate("/", { replace: true });
  }, []);

  if (!screening || !selectedSeats?.length) return null;

  if (isPast(screening.startTime)) {
    return (
      <div className="cv-centered" style={{ background: COLORS.bg }}>
        <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>🕐</div>
        <h3 style={{ marginBottom: "0.5rem" }}>This screening has ended</h3>
        <p
          style={{
            color: COLORS.muted,
            marginBottom: "1.5rem",
            fontSize: "14px",
          }}
        >
          {getMovieTitle(screening)} · {formatDateTime(screening.startTime)}
        </p>
        <button className="cv-btn-red" onClick={() => navigate(-1)}>
          ← Choose another screening
        </button>
      </div>
    );
  }

  /* ── pricing ── */
  const totalPrice = seatDetails?.reduce((sum, s) => sum + s.price, 0) ?? 0;
  const ticketCount =
    seatDetails?.reduce((sum, s) => sum + (s.type === "Couple" ? 2 : 1), 0) ??
    0;
  const bookingFee = 0.5 * ticketCount;
  const grandTotal = totalPrice + bookingFee;

  /* ── validation ── */
  function validate() {
    const e = {};
    if (!customerName.trim()) e.customerName = "Name is required";
    if (!customerEmail.trim()) e.customerEmail = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail))
      e.customerEmail = "Enter a valid email address";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  /* ── submit ── */
  async function handleConfirm() {
    if (bookingState === "submitting") return;
    if (!validate()) return;

    setBookingState("submitting");
    setErrorMsg(null);
    setConflictSeats([]);

    const expandedSeats = expandSeatsForBooking(selectedSeats, seatDetails);

    try {
      const res = await fetch(`${API_BASE}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          screeningId: screening._id,
          seats: expandedSeats,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim().toLowerCase(),
          totalPrice: grandTotal,
        }),
      });

      if (res.status === 409) {
        const data = await res.json();
        setConflictSeats(data.conflictSeats || []);
        setErrorMsg(
          data.error ||
            "One or more seats were just taken. Please go back and re-select.",
        );
        setBookingState("idle");
        return;
      }
      if (res.status === 400) {
        const data = await res.json();
        setErrorMsg(data.error || "Invalid booking request.");
        setBookingState("idle");
        return;
      }
      if (!res.ok) throw new Error();

      const data = await res.json();
      setBookingRef(
        data.bookingId ||
          `CV-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      );
      setBookingState("success");
    } catch {
      setErrorMsg(
        "Something went wrong. Please try again — your details are saved.",
      );
      setBookingState("idle");
    }
  }

  /* ── success screen ── */
  if (bookingState === "success") {
    return (
      <div
        style={{
          background: COLORS.bg,
          minHeight: "100vh",
          color: COLORS.text,
        }}
      >
        <div className="cv-centered" style={{ background: COLORS.bg }}>
          <div
            style={{
              width: "72px",
              height: "72px",
              borderRadius: "50%",
              background: COLORS.greenBg,
              border: `2px solid ${COLORS.green}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.8rem",
              marginBottom: "1.5rem",
            }}
          >
            ✓
          </div>

          <h2 style={{ marginBottom: "0.25rem", fontWeight: 800 }}>
            Booking Confirmed!
          </h2>
          <p
            style={{
              color: COLORS.muted,
              fontSize: "13px",
              marginBottom: "0.5rem",
            }}
          >
            Booking reference:{" "}
            <span style={{ color: COLORS.green, fontWeight: 700 }}>
              {String(bookingRef).slice(-8).toUpperCase()}
            </span>
          </p>
          <p
            style={{
              color: COLORS.muted,
              fontSize: "13px",
              marginBottom: "2rem",
            }}
          >
            Confirmation sent to{" "}
            <span style={{ color: COLORS.text }}>{customerEmail}</span>
          </p>

          <div
            className="cv-surface"
            style={{
              textAlign: "left",
              minWidth: "300px",
              maxWidth: "420px",
              width: "100%",
            }}
          >
            <SummaryRow label="Movie" value={getMovieTitle(screening)} />
            <SummaryRow label="Cinema" value={screening.hall.cinema?.name} />
            <SummaryRow label="Hall" value={screening.hall.name} />
            <SummaryRow
              label="Date & Time"
              value={formatDateTime(screening.startTime)}
            />
            <SummaryRow
              label="Seats"
              value={selectedSeats.sort().join(", ")}
              highlight
            />
            <SummaryRow label="Tickets" value={ticketCount} />
            <SummaryRow label="Customer" value={customerName} />
            <div
              style={{
                borderTop: `1px solid ${COLORS.border}`,
                margin: "0.75rem 0",
              }}
            />
            <p
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontWeight: 800,
                fontSize: "1.1rem",
                margin: 0,
              }}
            >
              <span>Total Paid</span>
              <span>S${grandTotal.toFixed(2)}</span>
            </p>
          </div>

          <div
            style={{
              display: "flex",
              gap: "1rem",
              marginTop: "1.75rem",
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <button
              className="cv-btn-outline"
              onClick={() => navigate("/my-tickets")}
            >
              My Tickets
            </button>
            <button className="cv-btn-red" onClick={() => navigate("/")}>
              Back to Movies
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── main checkout ── */
  return (
    <div
      style={{ background: COLORS.bg, minHeight: "100vh", color: COLORS.text }}
    >
      <div
        style={{
          maxWidth: "820px",
          margin: "0 auto",
          padding: "2rem 1.5rem 4rem",
        }}
      >
        <button className="cv-btn-back" onClick={() => navigate(-1)}>
          ← Back to seats
        </button>

        <h1
          style={{
            fontSize: "clamp(1.4rem, 3vw, 2rem)",
            fontWeight: 900,
            textTransform: "uppercase",
            letterSpacing: "-0.01em",
            marginBottom: "0.25rem",
          }}
        >
          Checkout
        </h1>
        <p
          style={{
            color: COLORS.muted,
            fontSize: "14px",
            marginBottom: "2rem",
          }}
        >
          Review your booking before confirming
        </p>

        {/* Concurrency / error banner */}
        {errorMsg && (
          <div className="cv-alert-warning">
            <div>
              <span>⚠ {errorMsg}</span>
              {conflictSeats.length > 0 && (
                <p style={{ margin: "0.4rem 0 0", fontSize: "13px" }}>
                  Conflicting seats: <strong>{conflictSeats.join(", ")}</strong>
                </p>
              )}
            </div>
            <button
              className="cv-alert-dismiss"
              onClick={() => setErrorMsg(null)}
            >
              ✕
            </button>
          </div>
        )}

        <div
          style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}
        >
          {/* Booking summary card */}
          <section className="cv-surface">
            <h2 className="cv-section-label">Booking Summary</h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                gap: "1rem",
                marginBottom: "1.25rem",
              }}
            >
              <SummaryField label="Movie" value={getMovieTitle(screening)} />
              <SummaryField
                label="Cinema"
                value={screening.hall.cinema?.name}
              />
              <SummaryField label="Hall" value={screening.hall.name} />
              <SummaryField
                label="Date & Time"
                value={formatDateTime(screening.startTime)}
              />
            </div>

            <div
              style={{
                borderTop: `1px solid ${COLORS.border}`,
                paddingTop: "1.25rem",
              }}
            >
              <p
                className="cv-section-label"
                style={{ marginBottom: "0.75rem" }}
              >
                Selected Seats
              </p>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.5rem",
                }}
              >
                {(
                  seatDetails ||
                  selectedSeats.map((id) => ({
                    id,
                    type: "Normal",
                    price: 13.5,
                  }))
                ).map((seat) => (
                  <SeatRow key={seat.id} seat={seat} />
                ))}
              </div>

              {/* Price breakdown */}
              <div
                style={{
                  marginTop: "1.25rem",
                  borderTop: `1px solid ${COLORS.border}`,
                  paddingTop: "1rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "13px",
                    color: COLORS.muted,
                    marginBottom: "0.4rem",
                  }}
                >
                  <span>
                    Subtotal ({ticketCount} ticket{ticketCount > 1 ? "s" : ""})
                  </span>
                  <span>S${totalPrice.toFixed(2)}</span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "13px",
                    color: COLORS.muted,
                    marginBottom: "0.75rem",
                  }}
                >
                  <span>Booking fee (S$0.50 × {ticketCount})</span>
                  <span>S${bookingFee.toFixed(2)}</span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "1.15rem",
                    fontWeight: 800,
                    borderTop: `1px solid ${COLORS.border}`,
                    paddingTop: "0.75rem",
                  }}
                >
                  <span>Total</span>
                  <span>S${grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Customer details card */}
          <section className="cv-surface">
            <h2 className="cv-section-label">Your Details</h2>

            <div className="cv-field">
              <label className="cv-label">
                Full Name <span style={{ color: COLORS.red }}>*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Alex Tan"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  setErrors((p) => ({ ...p, customerName: undefined }));
                }}
                className={`cv-input${errors.customerName ? " error" : ""}`}
              />
              {errors.customerName && (
                <p className="cv-field-error">{errors.customerName}</p>
              )}
            </div>

            <div className="cv-field">
              <label className="cv-label">
                Email Address <span style={{ color: COLORS.red }}>*</span>
              </label>
              <input
                type="email"
                placeholder="e.g. alex@email.com"
                value={customerEmail}
                onChange={(e) => {
                  setCustomerEmail(e.target.value);
                  setErrors((p) => ({ ...p, customerEmail: undefined }));
                }}
                disabled={!!authUser}
                className={`cv-input${errors.customerEmail ? " error" : ""}`}
              />
              {errors.customerEmail && (
                <p className="cv-field-error">{errors.customerEmail}</p>
              )}
              <p
                style={{
                  color: COLORS.muted,
                  fontSize: "12px",
                  marginTop: "5px",
                }}
              >
                {authUser
                  ? "Locked to your account email"
                  : "Your confirmation will be sent here"}
              </p>
            </div>
          </section>

          <p
            style={{
              color: COLORS.muted,
              fontSize: "12px",
              lineHeight: 1.6,
              textAlign: "center",
            }}
          >
            By confirming, you agree to CineVillage's booking terms. All sales
            are final. No refunds or exchanges.
          </p>

          <button
            onClick={handleConfirm}
            disabled={bookingState === "submitting"}
            className="cv-btn-red"
            style={{
              width: "100%",
              padding: "0.9rem 2rem",
              borderRadius: "10px",
              fontSize: "16px",
            }}
          >
            {bookingState === "submitting"
              ? "Processing…"
              : `Confirm Booking · S$${grandTotal.toFixed(2)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
