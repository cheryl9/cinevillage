const { initDBIfNecessary, getDB } = require("./db");
const { ObjectId } = require("mongodb");

async function getUserByEmail(email) {
  await initDBIfNecessary();
  return getDB().collection("users").findOne({ email });
}

async function getUserById(userId) {
  await initDBIfNecessary();
  return getDB()
    .collection("users")
    .findOne({ _id: new ObjectId(userId) });
}

async function createUser(userData) {
  await initDBIfNecessary();
  return getDB().collection("users").insertOne(userData);
}

async function updateUser(userId, updateData) {
  await initDBIfNecessary();
  return getDB()
    .collection("users")
    .updateOne({ _id: new ObjectId(userId) }, { $set: updateData });
}

async function createPasswordResetToken(email, token, expiresAt) {
  await initDBIfNecessary();
  return getDB().collection("password_resets").insertOne({
    email,
    token,
    expiresAt,
    used: false,
    createdAt: new Date(),
  });
}

async function getPasswordResetToken(token) {
  await initDBIfNecessary();
  return getDB()
    .collection("password_resets")
    .findOne({
      token,
      used: false,
      expiresAt: { $gt: new Date() },
    });
}

async function markPasswordResetAsUsed(token) {
  await initDBIfNecessary();
  return getDB()
    .collection("password_resets")
    .updateOne({ token }, { $set: { used: true } });
}

module.exports = {
  getUserByEmail,
  getUserById,
  createUser,
  updateUser,
  createPasswordResetToken,
  getPasswordResetToken,
  markPasswordResetAsUsed,
};
