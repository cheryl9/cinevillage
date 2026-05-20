const {
  getAllMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
  movieHasFutureScreenings,
} = require("../../services/movie.service");
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

const EMPTY_INDEX = {
  search: "",
  genre: "",
  language: "",
  rating: "",
  date: "",
  status: "",
  region: "",
  cinema: "",
  genres: [],
  languages: [],
};

async function getMovies(req, res) {
  try {
    const { search, genre, language, rating, date, page = 1 } = req.query;
    const itemsPerPage = 6;
    let movies = await getAllMovies();

    if (search)
      movies = movies.filter((m) =>
        m.title.toLowerCase().includes(search.toLowerCase()),
      );
    if (genre) movies = movies.filter((m) => m.genre === genre);
    if (language) movies = movies.filter((m) => m.language === language);
    if (rating) movies = movies.filter((m) => m.rating === rating);
    if (date) {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      if (date === "upcoming")
        movies = movies.filter((m) => new Date(m.releaseDate) > now);
      if (date === "released")
        movies = movies.filter((m) => new Date(m.releaseDate) <= now);
      if (date === "thismonth")
        movies = movies.filter((m) => {
          const d = new Date(m.releaseDate);
          return d >= startOfMonth && d <= endOfMonth;
        });
    }

    const allMovies = await getAllMovies();
    const genres = [
      ...new Set(allMovies.map((m) => m.genre).filter(Boolean)),
    ].sort();
    const languages = [
      ...new Set(allMovies.map((m) => m.language).filter(Boolean)),
    ].sort();

    // Pagination
    const totalPages = Math.ceil(movies.length / itemsPerPage);
    const currentPage = Math.max(1, Math.min(parseInt(page) || 1, totalPages));
    const startIdx = (currentPage - 1) * itemsPerPage;
    const paginatedMovies = movies.slice(startIdx, startIdx + itemsPerPage);

    res.status(200).render("movies/index", {
      movies: paginatedMovies,
      totalMovies: movies.length,
      currentPage,
      totalPages,
      error: null,
      search: search || "",
      genre: genre || "",
      language: language || "",
      rating: rating || "",
      date: date || "",
      status: "",
      region: "",
      cinema: "",
      genres,
      languages,
    });
  } catch (err) {
    console.error(err);
    res.status(500).render("movies/index", {
      movies: [],
      error: err.message,
      ...EMPTY_INDEX,
    });
  }
}

async function getCreateMovie(req, res) {
  res.status(200).render("movies/create", { error: null });
}

async function postCreateMovie(req, res) {
  try {
    const {
      title,
      duration,
      genre,
      language,
      releaseDate,
      rating,
      description,
    } = req.body;

    if (!title || !duration || !genre || !language || !releaseDate || !rating) {
      return res
        .status(400)
        .render("movies/create", { error: "All fields are required" });
    }
    if (duration <= 0) {
      return res
        .status(400)
        .render("movies/create", { error: "Duration must be greater than 0" });
    }

    const movies = await getAllMovies();
    const releaseYear = new Date(releaseDate).getFullYear();
    const duplicate = movies.find(
      (m) =>
        m.title.toLowerCase() === title.toLowerCase() &&
        new Date(m.releaseDate).getFullYear() === releaseYear,
    );
    if (duplicate) {
      return res.status(400).render("movies/create", {
        error: "A movie with this title and release year already exists",
      });
    }

    const posterURL = req.file ? "/uploads/" + req.file.filename : null;

    await createMovie({
      title,
      duration: parseInt(duration),
      genre,
      language,
      releaseDate: new Date(releaseDate),
      rating,
      description,
      posterURL,
      isActive: true,
      createdAt: new Date(),
    });

    res.redirect("/admin/movies");
  } catch (err) {
    console.error(err);
    res.status(500).render("movies/create", { error: err.message });
  }
}

async function getEditMovie(req, res) {
  try {
    const movie = await getMovieById(req.params.id);
    if (!movie) {
      return res.status(404).render("movies/index", {
        movies: await getAllMovies(),
        error: "Movie not found",
        ...EMPTY_INDEX,
      });
    }
    const hasFutureScreenings = await movieHasFutureScreenings(req.params.id);
    res
      .status(200)
      .render("movies/edit", { movie, hasFutureScreenings, error: null });
  } catch (err) {
    console.error(err);
    res.status(500).render("movies/index", {
      movies: await getAllMovies(),
      error: err.message,
      ...EMPTY_INDEX,
    });
  }
}

async function postEditMovie(req, res) {
  try {
    const {
      title,
      duration,
      genre,
      language,
      releaseDate,
      rating,
      description,
    } = req.body;
    const { id } = req.params;

    const movie = await getMovieById(id);
    if (!movie) {
      return res.status(404).render("movies/index", {
        movies: await getAllMovies(),
        error: "Movie not found",
        ...EMPTY_INDEX,
      });
    }

    const hasFutureScreenings = await movieHasFutureScreenings(id);

    if (!genre || !language || !releaseDate || !rating) {
      return res.status(400).render("movies/edit", {
        movie,
        hasFutureScreenings,
        error: "All fields are required",
      });
    }

    const updates = {
      genre,
      language,
      releaseDate: new Date(releaseDate),
      rating,
      description,
    };

    if (!hasFutureScreenings) {
      updates.title = title;
      updates.duration = parseInt(duration);
    }

    if (req.file) {
      updates.posterURL = "/uploads/" + req.file.filename;
    }

    await updateMovie(id, updates);
    res.redirect("/admin/movies");
  } catch (err) {
    console.error(err);
    res.status(500).render("movies/index", {
      movies: await getAllMovies(),
      error: err.message,
      ...EMPTY_INDEX,
    });
  }
}

async function postDeleteMovie(req, res) {
  try {
    const movie = await getMovieById(req.params.id);
    if (!movie) {
      return res.status(404).render("movies/index", {
        movies: await getAllMovies(),
        error: "Movie not found",
        ...EMPTY_INDEX,
      });
    }

    const hasFutureScreenings = await movieHasFutureScreenings(req.params.id);
    if (hasFutureScreenings) {
      return res.status(400).render("movies/index", {
        movies: await getAllMovies(),
        error: "Cannot delete movie because it has future screenings scheduled",
        ...EMPTY_INDEX,
      });
    }

    await deleteMovie(req.params.id);
    res.redirect("/admin/movies");
  } catch (err) {
    console.error(err);
    res.status(500).render("movies/index", {
      movies: await getAllMovies(),
      error: err.message,
      ...EMPTY_INDEX,
    });
  }
}

module.exports = {
  upload,
  getMovies,
  getCreateMovie,
  postCreateMovie,
  getEditMovie,
  postEditMovie,
  postDeleteMovie,
};