const {
  getActiveMovies,
  getMoviesWithScreenings,
} = require("../../services/movie.service");

async function apiGetMovies(req, res) {
  try {
    res.json(await getActiveMovies());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch movies" });
  }
}

async function apiGetMovieById(req, res) {
  try {
    const data = await getMoviesWithScreenings(req.params.id);
    if (!data) return res.status(404).json({ error: "Movie not found" });
    res.json(data);
  } catch (err) {
    console.error(err);
    if (err.message?.includes("BSONError") || err.message?.includes("ObjectId"))
      return res.status(400).json({ error: "Invalid movie ID" });
    res
      .status(500)
      .json({ error: "Failed to fetch movie", details: err.message });
  }
}

module.exports = { apiGetMovies, apiGetMovieById };
