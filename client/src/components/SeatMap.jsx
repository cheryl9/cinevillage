export const SEAT_PRICES = {
  VIP: 22.0,
  Normal: 13.5,
  Couple: 28.0,   
  Wheelchair: 13.5,
  Blocked: 0,
};

const COLORS = {
  bg: "#0a0a0f",
  surface: "#12121a",
  border: "#1e1e2e",
};

const SEAT_COLORS = {
  available: {
    VIP:        { bg: "#1a1200", border: "#f59e0b" },
    Normal:     { bg: "#12121a", border: "#3a3a52" },
    Couple:     { bg: "#160a20", border: "#a855f7" },
    Wheelchair: { bg: "#041418", border: "#06b6d4" },
    Blocked:    { bg: "#0a0a0a", border: "#18181f" },
  },
  selected: { bg: "#2a0005", border: "#e50914" },
  booked:   { bg: "#0d0d0d", border: "#1e1e2e" },
};

// chair
function SingleSeat({ color, size = 28 }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
      {/* Backrest */}
      <div style={{
        width: size - 4,
        height: Math.round((size - 4) * 0.42),
        background: color.bg,
        border: `1.5px solid ${color.border}`,
        borderRadius: "4px 4px 1px 1px",
      }} />
      {/* Seat base with armrests */}
      <div style={{
        width: size,
        height: Math.round((size - 4) * 0.36),
        background: color.bg,
        border: `1.5px solid ${color.border}`,
        borderRadius: "2px 2px 5px 5px",
        position: "relative",
      }}>
        <div style={{ position: "absolute", left: -3, top: 0, width: 3, height: "65%", background: color.border, borderRadius: "2px 0 0 2px" }} />
        <div style={{ position: "absolute", right: -3, top: 0, width: 3, height: "65%", background: color.border, borderRadius: "0 2px 2px 0" }} />
      </div>
    </div>
  );
}

/* ─── Couple (loveseat) icon — one wide unit ─────────────── */
function CoupleSeat({ color, size = 28 }) {
  const w = size * 2 + 6; // wider than two singles
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
      {/* Shared backrest */}
      <div style={{
        width: w - 4,
        height: Math.round((size - 4) * 0.42),
        background: color.bg,
        border: `1.5px solid ${color.border}`,
        borderRadius: "6px 6px 1px 1px",
        // subtle centre dip to show it's a loveseat
        backgroundImage: `radial-gradient(ellipse at 50% 100%, ${color.border}22 0%, transparent 70%)`,
      }} />
      {/* Seat base */}
      <div style={{
        width: w,
        height: Math.round((size - 4) * 0.36),
        background: color.bg,
        border: `1.5px solid ${color.border}`,
        borderRadius: "2px 2px 6px 6px",
        position: "relative",
        // centre divider line (subtle)
        backgroundImage: `linear-gradient(to right, transparent calc(50% - 0.5px), ${color.border}55 calc(50% - 0.5px), ${color.border}55 calc(50% + 0.5px), transparent calc(50% + 0.5px))`,
      }}>
        {/* Outer armrests */}
        <div style={{ position: "absolute", left: -3, top: 0, width: 3, height: "65%", background: color.border, borderRadius: "2px 0 0 2px" }} />
        <div style={{ position: "absolute", right: -3, top: 0, width: 3, height: "65%", background: color.border, borderRadius: "0 2px 2px 0" }} />
      </div>
    </div>
  );
}

/* ─── Main SeatMap ───────────────────────────────────────── */
export default function SeatMap({ seatMap, bookedSeats = [], selectedSeats = [], onSeatClick }) {
  const cols = seatMap[0]?.length || 0;

  function getSeatId(rowIdx, colIdx) {
    return `${String.fromCharCode(65 + rowIdx)}${colIdx + 1}`;
  }

  // For a couple pair, the canonical ID is the LEFT seat's ID.
  // The pair is booked if the left ID is in bookedSeats.
  // The pair is selected if the left ID is in selectedSeats.
  function getCouplePairColor(pairId) {
    if (bookedSeats.includes(pairId)) return SEAT_COLORS.booked;
    if (selectedSeats.includes(pairId)) return SEAT_COLORS.selected;
    return SEAT_COLORS.available.Couple;
  }

  function getSingleColor(seatId, type) {
    if (type === "Blocked") return SEAT_COLORS.available.Blocked;
    if (bookedSeats.includes(seatId)) return SEAT_COLORS.booked;
    if (selectedSeats.includes(seatId)) return SEAT_COLORS.selected;
    return SEAT_COLORS.available[type] || SEAT_COLORS.available.Normal;
  }

  function renderRow(rowArr, rowIdx) {
    const cells = [];
    let colIdx = 0;

    while (colIdx < rowArr.length) {
      const type = rowArr[colIdx];
      const seatId = getSeatId(rowIdx, colIdx);

      // Detect couple pair: two consecutive "Couple" cells
      if (
        type === "Couple" &&
        colIdx + 1 < rowArr.length &&
        rowArr[colIdx + 1] === "Couple"
      ) {
        // pairId = left seat's ID — the only ID the parent ever knows about
        const pairId = seatId;
        const isBooked = bookedSeats.includes(pairId);
        const color = getCouplePairColor(pairId);

        cells.push(
          <div
            key={`couple-${pairId}`}
            title={isBooked ? "Couple seat — Occupied" : `${pairId} · Couple seat · S$${SEAT_PRICES.Couple.toFixed(2)} (pair)`}
            onClick={() => !isBooked && onSeatClick(pairId)}
            style={{ cursor: isBooked ? "not-allowed" : "pointer" }}
          >
            <CoupleSeat color={color} size={26} />
          </div>
        );
        colIdx += 2; // consume both cells
      } else if (type === "Couple") {
        // Orphaned single Couple cell (shouldn't happen with well-formed data,
        // but render it as a normal seat rather than crash)
        const color = getSingleColor(seatId, "Normal");
        cells.push(
          <div key={seatId} title={`${seatId} · Normal`} onClick={() => !bookedSeats.includes(seatId) && onSeatClick(seatId)} style={{ cursor: "pointer" }}>
            <SingleSeat color={color} size={28} />
          </div>
        );
        colIdx++;
      } else {
        // All other seat types
        const color = getSingleColor(seatId, type);
        const clickable = type !== "Blocked" && !bookedSeats.includes(seatId);
        cells.push(
          <div
            key={seatId}
            title={type !== "Blocked" ? `${seatId} · ${type} · S$${SEAT_PRICES[type]?.toFixed(2)}` : "Not available"}
            onClick={() => clickable && onSeatClick(seatId)}
            style={{ cursor: clickable ? "pointer" : type === "Blocked" ? "default" : "not-allowed" }}
          >
            <SingleSeat color={color} size={28} />
          </div>
        );
        colIdx++;
      }
    }
    return cells;
  }

  return (
    <div style={{ width: "100%", overflowX: "auto" }}>
      <div style={{ minWidth: `${cols * 38 + 60}px`, margin: "0 auto", maxWidth: "720px" }}>

        {/* Curved screen */}
        <div style={{ position: "relative", height: "52px", marginBottom: "2rem", marginLeft: "36px" }}>
          <svg viewBox="0 0 600 52" style={{ width: "100%", height: "52px" }} preserveAspectRatio="none">
            <path d="M 20 48 Q 300 0 580 48" fill="none" stroke="#e50914" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
            <path d="M 20 48 Q 300 0 580 48" fill="none" stroke="#e50914" strokeWidth="10" strokeLinecap="round" opacity="0.07" />
          </svg>
          <div style={{
            position: "absolute", bottom: "-2px", left: "50%", transform: "translateX(-50%)",
            fontSize: "10px", letterSpacing: "0.2em", textTransform: "uppercase",
            color: "#e50914", opacity: 0.55, fontWeight: 600,
          }}>
            Screen
          </div>
        </div>

        {/* Seat grid */}
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {seatMap.map((rowArr, rowIdx) => (
            <div key={rowIdx} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              {/* Row label */}
              <div style={{
                width: "28px", flexShrink: 0, textAlign: "center",
                fontSize: "12px", color: "#3a3a5a", fontWeight: 600, fontFamily: "monospace",
              }}>
                {String.fromCharCode(65 + rowIdx)}
              </div>

              {/* Seats with centre aisle for wider halls */}
              <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
                {renderRow(rowArr, rowIdx).map((cell, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center" }}>
                    {cols >= 6 && i === Math.floor(cols / 2) - 1 && (
                      <div style={{ width: "16px" }} />
                    )}
                    {cell}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div style={{
          display: "flex", gap: "1.25rem", marginTop: "2.25rem",
          flexWrap: "wrap", justifyContent: "center",
        }}>
          {[
            { label: "Normal  S$13.50",  color: SEAT_COLORS.available.Normal,     couple: false },
            { label: "VIP  S$22.00",     color: SEAT_COLORS.available.VIP,        couple: false },
            { label: "Couple  S$14x2",color: SEAT_COLORS.available.Couple,     couple: true  },
            { label: "Wheelchair",       color: SEAT_COLORS.available.Wheelchair, couple: false },
            { label: "Selected",         color: SEAT_COLORS.selected,             couple: false },
            { label: "Occupied",         color: SEAT_COLORS.booked,               couple: false },
          ].map(({ label, color, couple }) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              {couple
                ? <CoupleSeat color={color} size={14} />
                : <SingleSeat color={color} size={16} />
              }
              <span style={{ fontSize: "11px", color: "#5a5a7a" }}>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}