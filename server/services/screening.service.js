const { ObjectId } = require("mongodb");
const { initDBIfNecessary, getDB } = require("./db");

async function getAllScreenings() {
  await initDBIfNecessary();
  const db = getDB();
  const screenings = await db.collection("screenings").find().sort({ startTime: 1 }).toArray();
  for (let s of screenings) {
    s.movie = await db.collection("movies").findOne({ _id: s.movieId });
    s.hall  = await db.collection("halls").findOne({ _id: s.hallId });
    if (s.hall?.cinemaId) s.hall.cinema = await db.collection("cinemas").findOne({ _id: s.hall.cinemaId });
  }
  return screenings;
}

async function getScreeningById(id) {
  await initDBIfNecessary();
  return getDB().collection("screenings").findOne({ _id: new ObjectId(id) });
}

async function createScreening(screening) {
  await initDBIfNecessary();
  return getDB().collection("screenings").insertOne(screening);
}

async function updateScreening(id, updates) {
  await initDBIfNecessary();
  return getDB().collection("screenings").updateOne({ _id: new ObjectId(id) }, { $set: updates });
}

async function deleteScreening(id) {
  await initDBIfNecessary();
  return getDB().collection("screenings").deleteOne({ _id: new ObjectId(id) });
}

async function hasOverlap(hallId, newStart, newEnd, excludeId = null) {
  await initDBIfNecessary();
  const query = {
    hallId: new ObjectId(hallId),
    status: { $ne: "Cancelled" },
    startTime: { $lt: newEnd },
    endTime: { $gt: newStart },
  };
  if (excludeId) query._id = { $ne: new ObjectId(excludeId) };
  return !!(await getDB().collection("screenings").findOne(query));
}

async function getScreeningWithSeats(id) {
  await initDBIfNecessary();
  const db = getDB();
  const screening = await db.collection("screenings").findOne({ _id: new ObjectId(id) });
  if (!screening) return null;
  const hall   = await db.collection("halls").findOne({ _id: screening.hallId });
  if (!hall) return null;
  const cinema = await db.collection("cinemas").findOne({ _id: hall.cinemaId });
  const movie  = await db.collection("movies").findOne({ _id: screening.movieId });
  const bookings = await db.collection("bookings")
    .find({ screeningId: new ObjectId(id), status: { $ne: "Cancelled" } }, { projection: { seats: 1 } })
    .toArray();
  return {
    _id: screening._id,
    startTime: screening.startTime,
    endTime: screening.endTime,
    movie: movie ? { _id: movie._id, title: movie.title } : null,
    hall: {
      _id: hall._id, name: hall.name, rows: hall.rows, columns: hall.columns,
      seatMap: hall.seatMap || null, rowTypes: hall.rowTypes || null,
      cinema: cinema ? { _id: cinema._id, name: cinema.name } : { name: "Unknown" },
    },
    bookedSeats: bookings.flatMap(b => b.seats),
  };
}

module.exports = { getAllScreenings, getScreeningById, createScreening, updateScreening, deleteScreening, hasOverlap, getScreeningWithSeats };