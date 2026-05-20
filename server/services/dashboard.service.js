const { initDBIfNecessary, getDB } = require("./db");
const { getBookingStats } = require("./booking.service");

async function getDashboardStats() {
  await initDBIfNecessary();
  const db = getDB();
  const today = new Date(); today.setHours(0,0,0,0);
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

  const totalMovies = await db.collection("movies").countDocuments({ isActive: true });
  const totalScreeningsToday = await db.collection("screenings").countDocuments({
    startTime: { $gte: today, $lt: tomorrow },
  });
  const upcomingScreenings = await db.collection("screenings").aggregate([
    { $match: { startTime: { $gte: new Date() }, status: "Scheduled" } },
    { $sort: { startTime: 1 } }, { $limit: 5 },
    { $lookup: { from: "movies", localField: "movieId", foreignField: "_id", as: "movie" } },
    { $lookup: { from: "halls",  localField: "hallId",  foreignField: "_id", as: "hall"  } },
    { $unwind: "$movie" }, { $unwind: "$hall" },
  ]).toArray();

  return { totalMovies, totalScreeningsToday, upcomingScreenings, ...(await getBookingStats()) };
}

module.exports = { getDashboardStats };