const express = require("express");
const router = express.Router();

const {
  apiLogin,
  apiRegister,
  apiForgotPassword,
  apiResetPassword,
} = require("../handlers/user/auth.handlers");
const {
  apiGetMovies,
  apiGetMovieById,
} = require("../handlers/movies/movies.api.handlers");
const {
  apiGetScreeningSeats,
} = require("../handlers/screenings/sreenings.api.handlers");
const {
  apiCreateBooking,
  apiGetAllBookings,
  apiGetMyBookings,
} = require("../handlers/bookings/bookings.api.handlers");

router.post("/auth/login", apiLogin);
router.post("/auth/register", apiRegister);
router.post("/auth/forgot-password", apiForgotPassword);
router.post("/auth/reset-password", apiResetPassword);

// Movies
router.get("/movies", apiGetMovies);
router.get("/movies/:id", apiGetMovieById);

// Screenings
router.get("/screenings/:id/seats", apiGetScreeningSeats);

// Bookings
router.get("/bookings", apiGetAllBookings); // admin: all bookings
router.get("/bookings/my", apiGetMyBookings); // customer: bookings by email
router.post("/bookings", apiCreateBooking); // create booking

module.exports = router;
