const { ObjectId } = require("mongodb");
const { initDBIfNecessary, getDB } = require("./db");

async function getAllCinemas() {
  await initDBIfNecessary();
  return getDB().collection("cinemas").find().sort({ name: 1 }).toArray();
}

async function getCinemaById(id) {
  await initDBIfNecessary();
  return getDB().collection("cinemas").findOne({ _id: new ObjectId(id) });
}

async function createCinema(cinema) {
  await initDBIfNecessary();
  return getDB().collection("cinemas").insertOne(cinema);
}

async function updateCinema(id, updates) {
  await initDBIfNecessary();
  return getDB().collection("cinemas").updateOne({ _id: new ObjectId(id) }, { $set: updates });
}

async function deleteCinema(id) {
  await initDBIfNecessary();
  return getDB().collection("cinemas").deleteOne({ _id: new ObjectId(id) });
}

module.exports = { getAllCinemas, getCinemaById, createCinema, updateCinema, deleteCinema };