const { getAllBookings } = require("../../services/booking.service");

async function getBookings(req, res) {
  try {
    const { search, cinema, page = 1 } = req.query;
    const itemsPerPage = 8;
    let bookings = await getAllBookings();

    // filter by customer name or email

    if (search) {
      const q = search.toLowerCase();
      bookings = bookings.filter(
        (b) =>
          (b.customerName && b.customerName.toLowerCase().includes(q)) ||
          (b.customerEmail && b.customerEmail.toLowerCase().includes(q)),
      );
    }

    // filter by cinema

    if (cinema) {
      bookings = bookings.filter((b) => b.cinema && b.cinema.name === cinema);
    }

    const allBookings = await getAllBookings();
    const cinemas = [
      ...new Set(allBookings.map((b) => b.cinema?.name).filter(Boolean)),
    ].sort();

    // Pagination
    const totalPages = Math.ceil(bookings.length / itemsPerPage);
    const currentPage = Math.max(1, Math.min(parseInt(page) || 1, totalPages));
    const startIdx = (currentPage - 1) * itemsPerPage;
    const paginatedBookings = bookings.slice(startIdx, startIdx + itemsPerPage);

    res.render("bookings/index", {
      bookings: paginatedBookings,
      totalBookings: bookings.length,
      currentPage,
      totalPages,
      cinemas,
      search: search || "",
      cinema: cinema || "",
      error: null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).render("bookings/index", {
      bookings: [],
      totalBookings: 0,
      currentPage: 1,
      totalPages: 0,
      cinemas: [],
      search: "",
      cinema: "",
      error: err.message,
    });
  }
}

module.exports = { getBookings };
