const {
  getAllScreenings,
  getScreeningById,
  createScreening,
  updateScreening,
  deleteScreening,
  hasOverlap,
  getScreeningWithSeats,
} = require("../../services/screening.service");
const { getAllMovies, getMovieById } = require("../../services/movie.service");
const { getAllCinemas } = require("../../services/cinema.service");
const { getAllHalls, getHallsById } = require("../../services/hall.service");

async function getViewScreening(req, res) {
  try {
    const data = await getScreeningWithSeats(req.params.id);
    console.log("seatMap:", JSON.stringify(data?.hall?.seatMap));
    console.log("rowTypes:", JSON.stringify(data?.hall?.rowTypes));

    if (!data) {
      return res.status(404).render("screenings/index", {
        screenings: await getAllScreenings(),
        cinemas: await getAllCinemas(),
        error: "Screening not found",
        search: "",
        status: "",
        date: "",
        cinema: "",
      });
    }
    res.render("screenings/view", { screening: data });
  } catch (err) {
    console.error(err);
    res.status(500).redirect("/admin/screenings");
  }
}

async function getScreenings(req, res) {
  try {
    const { search, status, date, cinema, page = 1 } = req.query;
    const itemsPerPage = 12;
    let screenings = await getAllScreenings();
    const cinemas = await getAllCinemas();

    if (search) {
      screenings = screenings.filter(
        (s) =>
          s.movie && s.movie.title.toLowerCase().includes(search.toLowerCase()),
      );
    }
    if (status) {
      screenings = screenings.filter((s) => s.status === status);
    }
    if (cinema) {
      screenings = screenings.filter(
        (s) =>
          s.hall && s.hall.cinemaId && s.hall.cinemaId.toString() === cinema,
      );
    }
    if (date) {
      const now = new Date();
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);
      const weekEnd = new Date(todayStart);
      weekEnd.setDate(weekEnd.getDate() + 7);

      if (date === "today") {
        screenings = screenings.filter(
          (s) => s.startTime >= todayStart && s.startTime <= todayEnd,
        );
      } else if (date === "week") {
        screenings = screenings.filter(
          (s) => s.startTime >= todayStart && s.startTime <= weekEnd,
        );
      } else if (date === "upcoming") {
        screenings = screenings.filter((s) => s.startTime >= now);
      }
    }

    // Pagination
    const totalPages = Math.ceil(screenings.length / itemsPerPage);
    const currentPage = Math.max(1, Math.min(parseInt(page) || 1, totalPages));
    const startIdx = (currentPage - 1) * itemsPerPage;
    const paginatedScreenings = screenings.slice(
      startIdx,
      startIdx + itemsPerPage,
    );

    res.status(200).render("screenings/index", {
      screenings: paginatedScreenings,
      totalScreenings: screenings.length,
      currentPage,
      totalPages,
      cinemas,
      error: null,
      search: search || "",
      status: status || "",
      date: date || "",
      cinema: cinema || "",
    });
  } catch (err) {
    console.error(err);
    res.status(500).render("screenings/index", {
      screenings: [],
      totalScreenings: 0,
      currentPage: 1,
      totalPages: 0,
      cinemas: [],
      error: err.message,
      search: "",
      status: "",
      date: "",
      cinema: "",
    });
  }
}

async function getCreateScreening(req, res) {
  try {
    const movies = await getAllMovies();
    const halls = await getAllHalls();
    res.status(200).render("screenings/create", { movies, halls, error: null });
  } catch (err) {
    console.error(err);
    res.status(500).render("screenings/create", {
      movies: [],
      halls: [],
      error: err.message,
    });
  }
}

async function postCreateScreening(req, res) {
  try {
    const { movieId, hallId, startTime } = req.body;
    const movies = await getAllMovies();
    const halls = await getAllHalls();

    if (!movieId || !hallId || !startTime) {
      return res.status(400).render("screenings/create", {
        movies,
        halls,
        error: "All fields are required",
      });
    }

    const movie = await getMovieById(movieId);
    const hall = await getHallsById(hallId);

    if (!movie || !hall) {
      return res.status(404).render("screenings/create", {
        movies,
        halls,
        error: "Movie or hall not found",
      });
    }
    if (hall.status !== "Active") {
      return res.status(400).render("screenings/create", {
        movies,
        halls,
        error: "Hall is not available for screenings",
      });
    }

    const newStart = new Date(startTime);
    const newEnd = new Date(newStart.getTime() + movie.duration * 60000);

    if (newStart < new Date()) {
      return res.status(400).render("screenings/create", {
        movies,
        halls,
        error: "Cannot schedule a screening in the past",
      });
    }

    const releaseDate = new Date(movie.releaseDate);
    if (newStart < releaseDate) {
      return res.status(400).render("screenings/create", {
        movies,
        halls,
        error: "Cannot schedule a screening before the movie's release date",
      });
    }

    const overlap = await hasOverlap(hallId, newStart, newEnd);
    if (overlap) {
      return res.status(400).render("screenings/create", {
        movies,
        halls,
        error: "This hall is already booked during that time",
      });
    }

    await createScreening({
      movieId: movie._id,
      hallId: hall._id,
      startTime: newStart,
      endTime: newEnd,
      status: "Scheduled",
      createdAt: new Date(),
    });

    res.redirect("/admin/screenings");
  } catch (err) {
    console.error(err);
    res.status(500).render("screenings/create", {
      movies: await getAllMovies(),
      halls: await getAllHalls(),
      error: err.message,
    });
  }
}

async function getEditScreening(req, res) {
  try {
    const screening = await getScreeningById(req.params.id);
    if (!screening) {
      return res.status(404).render("screenings/index", {
        screenings: await getAllScreenings(),
        error: "Screening not found",
      });
    }
    const movies = await getAllMovies();
    const halls = await getAllHalls();
    res
      .status(200)
      .render("screenings/edit", { screening, movies, halls, error: null });
  } catch (err) {
    console.error(err);
    res.status(500).render("screenings/index", {
      screenings: await getAllScreenings(),
      error: err.message,
    });
  }
}

async function postEditScreening(req, res) {
  try {
    const { movieId, hallId, startTime } = req.body;
    const { id } = req.params;

    const screening = await getScreeningById(id);
    if (!screening) {
      return res.status(404).render("screenings/index", {
        screenings: await getAllScreenings(),
        error: "Screening not found",
      });
    }

    const movies = await getAllMovies();
    const halls = await getAllHalls();

    const movie = await getMovieById(movieId);
    const hall = await getHallsById(hallId);

    if (!movie || !hall) {
      return res.status(404).render("screenings/edit", {
        screening,
        movies,
        halls,
        error: "Movie or hall not found",
      });
    }
    if (hall.status !== "Active") {
      return res.status(400).render("screenings/edit", {
        screening,
        movies,
        halls,
        error: "Hall is not available",
      });
    }

    const newStart = new Date(startTime);
    const newEnd = new Date(newStart.getTime() + movie.duration * 60000);

    if (newStart < new Date()) {
      return res.status(400).render("screenings/edit", {
        screening,
        movies,
        halls,
        error: "Cannot schedule a screening in the past",
      });
    }

    const overlap = await hasOverlap(hallId, newStart, newEnd, id);
    if (overlap) {
      return res.status(400).render("screenings/edit", {
        screening,
        movies,
        halls,
        error: "This hall is already booked during that time",
      });
    }

    await updateScreening(id, {
      movieId: movie._id,
      hallId: hall._id,
      startTime: newStart,
      endTime: newEnd,
    });

    res.redirect("/admin/screenings");
  } catch (err) {
    console.error(err);
    res.status(500).render("screenings/index", {
      screenings: await getAllScreenings(),
      error: err.message,
    });
  }
}

async function postDeleteScreening(req, res) {
  try {
    const screening = await getScreeningById(req.params.id);
    if (!screening) {
      return res.status(404).render("screenings/index", {
        screenings: await getAllScreenings(),
        error: "Screening not found",
      });
    }
    if (screening.status === "Completed") {
      const screenings = await getAllScreenings();
      return res.status(400).render("screenings/index", {
        screenings,
        error: "Cannot delete a completed screening",
      });
    }
    await deleteScreening(req.params.id);
    res.redirect("/admin/screenings");
  } catch (err) {
    console.error(err);
    res.status(500).redirect("/admin/screenings");
  }
}

module.exports = {
  getScreenings,
  getCreateScreening,
  postCreateScreening,
  getEditScreening,
  postEditScreening,
  postDeleteScreening,
  getViewScreening,
};
