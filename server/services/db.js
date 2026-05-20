const { MongoClient } = require("mongodb");
const client = new MongoClient("mongodb://localhost:27017");
let db = null;

async function initDBIfNecessary() {
  if (!db) {
    await client.connect();
    db = client.db("cinevillage");
  }
}

function getDB() { return db; }

module.exports = { initDBIfNecessary, getDB };