const { ObjectId } = require("mongodb");
const { initDBIfNecessary, getDB } = require("./db");

async function getAllMovies() {
  await initDBIfNecessary();
  return getDB().collection("movies").find().toArray();
}

async function getMovieById(id) {
  await initDBIfNecessary();
  return getDB().collection("movies").findOne({ _id: new ObjectId(id) });
}

async function getActiveMovies() {
  await initDBIfNecessary();
  return getDB().collection("movies").find({ isActive: true }).sort({ releaseDate: -1 }).toArray();
}

async function getMoviesWithScreenings(id) {
  await initDBIfNecessary();
  const db = getDB();
  const movie = await db.collection("movies").findOne({ _id: new ObjectId(id) });
  if (!movie) return null;

  const screenings = await db.collection("screenings").aggregate([
    { $match: { movieId: new ObjectId(id), startTime: { $gt: new Date() }, status: "Scheduled" } },
    { $sort: { startTime: 1 } },
    { $lookup: { from: "halls", localField: "hallId", foreignField: "_id", as: "hall" } },
    { $unwind: { path: "$hall", preserveNullAndEmptyArrays: false } },
    { $lookup: { from: "cinemas", localField: "hall.cinemaId", foreignField: "_id", as: "cinema" } },
    { $unwind: { path: "$cinema", preserveNullAndEmptyArrays: true } },
  ]).toArray();

  const cinemaMap = {};
  for (const s of screenings) {
    if (!s.hall || !s.hall.cinemaId) continue;
    const cinemaId = s.hall.cinemaId.toString();
    if (!cinemaMap[cinemaId]) {
      cinemaMap[cinemaId] = {
        cinema: s.cinema || { _id: cinemaId, name: "Unknown Cinema" },
        screenings: [],
      };
    }
    cinemaMap[cinemaId].screenings.push({
      _id: s._id,
      hall: { _id: s.hall._id, name: s.hall.name },
      startTime: s.startTime,
      endTime: s.endTime,
      price: s.price,
    });
  }
  return { movie, cinemaGroups: Object.values(cinemaMap) };
}

async function createMovie(movie) {
  await initDBIfNecessary();
  return getDB().collection("movies").insertOne(movie);
}

async function updateMovie(id, updates) {
  await initDBIfNecessary();
  return getDB().collection("movies").updateOne({ _id: new ObjectId(id) }, { $set: updates });
}

async function deleteMovie(id) {
  await initDBIfNecessary();
  return getDB().collection("movies").deleteOne({ _id: new ObjectId(id) });
}

async function movieHasFutureScreenings(id) {
  await initDBIfNecessary();
  const count = await getDB().collection("screenings").countDocuments({
    movieId: new ObjectId(id),
    startTime: { $gte: new Date() },
    status: "Scheduled",
  });
  return count > 0;
}

module.exports = { getAllMovies, getMovieById, getActiveMovies, getMoviesWithScreenings, createMovie, updateMovie, deleteMovie, movieHasFutureScreenings };