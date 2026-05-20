const {
  createBooking,
  getAllBookings,
  getBookingsByEmail,
} = require("../../services/booking.service");

async function apiCreateBooking(req, res) {
  try {
    const { screeningId, seats, customerName, customerEmail, totalPrice } =
      req.body;
    if (!screeningId || !seats || !customerName || !customerEmail)
      return res.status(400).json({ error: "Missing required fields" });
    if (!Array.isArray(seats) || seats.length === 0)
      return res.status(400).json({ error: "seats must be a non-empty array" });
    const result = await createBooking({
      screeningId,
      seats,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim().toLowerCase(),
      totalPrice: totalPrice || 0,
    });
    res.status(201).json({ success: true, bookingId: result.bookingId });
  } catch (err) {
    console.error(err);
    if (err.status === 409)
      return res
        .status(409)
        .json({ error: err.message, conflictSeats: err.conflictSeats || [] });
    if (err.status === 404) return res.status(404).json({ error: err.message });
    if (err.status === 400) return res.status(400).json({ error: err.message });
    res.status(500).json({ error: "Failed to create booking" });
  }
}

async function apiGetAllBookings(req, res) {
  try {
    res.json(await getAllBookings());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
}

async function apiGetMyBookings(req, res) {
  try {
    const { email } = req.query;
    if (!email)
      return res.status(400).json({ error: "email query param is required" });
    res.json(await getBookingsByEmail(email));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
}

module.exports = { apiCreateBooking, apiGetAllBookings, apiGetMyBookings };
