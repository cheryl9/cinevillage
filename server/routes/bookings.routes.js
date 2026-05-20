const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/auth");
const { getBookings } = require("../handlers/bookings/bookings.handlers");

router.get("/", requireAuth, getBookings);

module.exports = router;
