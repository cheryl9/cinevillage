const { getScreeningWithSeats } = require("../../services/screening.service");

// add function:
async function apiGetScreeningSeats(req, res) {
  try {
    const data = await getScreeningWithSeats(req.params.id);
    if (!data) return res.status(404).json({ error: "Screening not found" });
    res.json(data);
  } catch (err) {
    console.error(err);
    if (err.message?.includes("BSONError") || err.message?.includes("ObjectId"))
      return res.status(400).json({ error: "Invalid screening ID" });
    res.status(500).json({ error: "Failed to fetch screening" });
  }
}

module.exports = { apiGetScreeningSeats };
