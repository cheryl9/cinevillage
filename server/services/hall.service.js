const { ObjectId } = require("mongodb");
const { initDBIfNecessary, getDB } = require("./db");

async function getAllHalls() {
  await initDBIfNecessary();
  const db = getDB();
  const halls = await db.collection("halls").find().toArray();
  for (let hall of halls) {
    if (hall.cinemaId) hall.cinema = await db.collection("cinemas").findOne({ _id: hall.cinemaId });
  }
  return halls;
}

async function getHallsByCinema(cinemaId) {
  await initDBIfNecessary();
  return getDB().collection("halls").find({ cinemaId: new ObjectId(cinemaId) }).toArray();
}

async function getHallsById(id) {
  await initDBIfNecessary();
  const db = getDB();
  const hall = await db.collection("halls").findOne({ _id: new ObjectId(id) });
  if (hall && hall.cinemaId) hall.cinema = await db.collection("cinemas").findOne({ _id: hall.cinemaId });
  return hall;
}

async function createHall(hall) {
  await initDBIfNecessary();
  return getDB().collection("halls").insertOne(hall);
}

async function updateHall(id, updates) {
  await initDBIfNecessary();
  return getDB().collection("halls").updateOne({ _id: new ObjectId(id) }, { $set: updates });
}

async function deleteHall(id) {
  await initDBIfNecessary();
  return getDB().collection("halls").deleteOne({ _id: new ObjectId(id) });
}

async function hallHasScreenings(id) {
  await initDBIfNecessary();
  const count = await getDB().collection("screenings").countDocuments({ hallId: new ObjectId(id) });
  return count > 0;
}

module.exports = { getAllHalls, getHallsByCinema, getHallsById, createHall, updateHall, deleteHall, hallHasScreenings };