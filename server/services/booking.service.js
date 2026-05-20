const { ObjectId } = require("mongodb");
const { initDBIfNecessary, getDB } = require("./db");

async function createBooking({ screeningId, seats, customerName, customerEmail, totalPrice }) {
  await initDBIfNecessary();
  const db = getDB();
  const screeningObjId = new ObjectId(screeningId);
  const screening = await db.collection("screenings").findOne({ _id: screeningObjId });
  if (!screening) { const e = new Error("Screening not found"); e.status = 404; throw e; }
  if (new Date(screening.startTime) < new Date()) { const e = new Error("Cannot book a past screening"); e.status = 400; throw e; }

  const conflict = await db.collection("bookings").findOne({
    screeningId: screeningObjId, status: { $ne: "Cancelled" }, seats: { $elemMatch: { $in: seats } },
  });
  if (conflict) {
    const e = new Error("One or more seats are already booked");
    e.status = 409; e.conflictSeats = seats.filter(s => conflict.seats.includes(s)); throw e;
  }

  const result = await db.collection("bookings").insertOne({
    screeningId: screeningObjId, seats, customerName, customerEmail,
    totalPrice: totalPrice || 0, status: "Confirmed", createdAt: new Date(),
  });
  return { bookingId: result.insertedId };
}

async function getAllBookings() {
  await initDBIfNecessary();
  return getDB().collection("bookings").aggregate([
    { $match: { status: { $ne: "Cancelled" } } },
    { $sort: { createdAt: -1 } },
    { $lookup: { from: "screenings", localField: "screeningId", foreignField: "_id", as: "screening" } },
    { $unwind: { path: "$screening", preserveNullAndEmptyArrays: true } },
    { $lookup: { from: "movies", localField: "screening.movieId", foreignField: "_id", as: "movie" } },
    { $lookup: { from: "halls",   localField: "screening.hallId",  foreignField: "_id", as: "hall"  } },
    { $unwind: { path: "$movie", preserveNullAndEmptyArrays: true } },
    { $unwind: { path: "$hall",  preserveNullAndEmptyArrays: true } },
    { $lookup: { from: "cinemas", localField: "hall.cinemaId", foreignField: "_id", as: "cinema" } },
    { $unwind: { path: "$cinema", preserveNullAndEmptyArrays: true } },
  ]).toArray();
}

async function getBookingsByEmail(email) {
  await initDBIfNecessary();
  return getDB().collection("bookings").aggregate([
    { $match: { customerEmail: email, status: { $ne: "Cancelled" } } },
    { $sort: { createdAt: -1 } },
    { $lookup: { from: "screenings", localField: "screeningId", foreignField: "_id", as: "screening" } },
    { $unwind: { path: "$screening", preserveNullAndEmptyArrays: true } },
    { $lookup: { from: "movies", localField: "screening.movieId", foreignField: "_id", as: "movie" } },
    { $lookup: { from: "halls",   localField: "screening.hallId",  foreignField: "_id", as: "hall"  } },
    { $unwind: { path: "$hall",  preserveNullAndEmptyArrays: true } },
    { $lookup: { from: "cinemas", localField: "hall.cinemaId", foreignField: "_id", as: "cinema" } },
    { $unwind: { path: "$cinema", preserveNullAndEmptyArrays: true } },
  ]).toArray();
}

async function getBookingStats() {
  await initDBIfNecessary();
  const db = getDB();
  const today = new Date(); today.setHours(0,0,0,0);
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

  const [total]   = await db.collection("bookings").aggregate([
    { $match: { status: { $ne: "Cancelled" } } },
    { $group: { _id: null, revenue: { $sum: "$totalPrice" }, tickets: { $sum: { $size: "$seats" } } } },
  ]).toArray();
  const [todayRes] = await db.collection("bookings").aggregate([
    { $match: { status: { $ne: "Cancelled" }, createdAt: { $gte: today, $lt: tomorrow } } },
    { $group: { _id: null, revenue: { $sum: "$totalPrice" }, tickets: { $sum: { $size: "$seats" } } } },
  ]).toArray();

  return {
    totalRevenue: total?.revenue || 0, totalTickets: total?.tickets || 0,
    revenueToday: todayRes?.revenue || 0, ticketsSoldToday: todayRes?.tickets || 0,
  };
}

module.exports = { createBooking, getAllBookings, getBookingsByEmail, getBookingStats };