const {
  getAllCinemas,
  getCinemaById,
  createCinema,
  updateCinema,
  deleteCinema,
} = require("../services/cinema.service");
const {
  getHallsByCinema,
  getHallsById,
  createHall,
  updateHall,
  deleteHall,
  hallHasScreenings,
} = require("../services/hall.service");

const REGIONS = ["North", "South", "East", "West", "Central"];

async function getCinemas(req, res) {
  try {
    const { search, status, region, page = 1 } = req.query;
    const itemsPerPage = 12;
    let cinemas = await getAllCinemas();

    if (search)
      cinemas = cinemas.filter((c) =>
        c.name.toLowerCase().includes(search.toLowerCase()),
      );
    if (status) cinemas = cinemas.filter((c) => c.status === status);
    if (region) cinemas = cinemas.filter((c) => c.region === region);

    // Attach hall count to each cinema
    for (let cinema of cinemas) {
      const halls = await getHallsByCinema(cinema._id);
      cinema.hallCount = halls.length;
    }

    // Pagination
    const totalPages = Math.ceil(cinemas.length / itemsPerPage);
    const currentPage = Math.max(1, Math.min(parseInt(page) || 1, totalPages));
    const startIdx = (currentPage - 1) * itemsPerPage;
    const paginatedCinemas = cinemas.slice(startIdx, startIdx + itemsPerPage);

    res.render("cinemas/index", {
      cinemas: paginatedCinemas,
      totalCinemas: cinemas.length,
      currentPage,
      totalPages,
      error: null,
      search: search || "",
      status: status || "",
      region: region || "",
      regions: REGIONS,
    });
  } catch (err) {
    console.error(err);
    res.status(500).render("cinemas/index", {
      cinemas: [],
      totalCinemas: 0,
      currentPage: 1,
      totalPages: 0,
      error: err.message,
      search: "",
      status: "",
      region: "",
      regions: REGIONS,
    });
  }
}

async function getCreateCinema(req, res) {
  res.render("cinemas/create", { error: null, regions: REGIONS });
}

async function postCreateCinema(req, res) {
  try {
    const { name, region, status } = req.body;
    if (!name || !region) {
      return res.status(400).render("cinemas/create", {
        error: "Name and region are required",
        regions: REGIONS,
      });
    }
    const all = await getAllCinemas();
    if (all.find((c) => c.name.toLowerCase() === name.toLowerCase())) {
      return res.status(400).render("cinemas/create", {
        error: "Cinema name already exists",
        regions: REGIONS,
      });
    }
    await createCinema({
      name,
      region,
      status: status || "Active",
      createdAt: new Date(),
    });
    res.redirect("/admin/cinemas");
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .render("cinemas/create", { error: err.message, regions: REGIONS });
  }
}

async function getShowCinema(req, res) {
  try {
    const cinema = await getCinemaById(req.params.id);
    if (!cinema) return res.redirect("/admin/cinemas");
    const halls = await getHallsByCinema(req.params.id);
    res.render("cinemas/show", { cinema, halls, error: null });
  } catch (err) {
    console.error(err);
    res.redirect("/admin/cinemas");
  }
}

async function getEditCinema(req, res) {
  try {
    const cinema = await getCinemaById(req.params.id);
    if (!cinema) return res.redirect("/admin/cinemas");
    res.render("cinemas/edit", { cinema, error: null, regions: REGIONS });
  } catch (err) {
    console.error(err);
    res.redirect("/admin/cinemas");
  }
}

async function postEditCinema(req, res) {
  try {
    const { name, region, status } = req.body;
    const { id } = req.params;
    if (!name || !region) {
      const cinema = await getCinemaById(id);
      return res.status(400).render("cinemas/edit", {
        cinema,
        error: "Name and region are required",
        regions: REGIONS,
      });
    }
    await updateCinema(id, { name, region, status });

    // If cinema is being closed, close all its halls
    if (status === "Closed") {
      const halls = await getHallsByCinema(id);
      for (let hall of halls) {
        await updateHall(hall._id, { status: "Closed" });
      }
    }

    res.redirect("/admin/cinemas");
  } catch (err) {
    console.error(err);
    res.redirect("/admin/cinemas");
  }
}

async function postDeleteCinema(req, res) {
  try {
    const halls = await getHallsByCinema(req.params.id);
    for (let hall of halls) {
      await deleteHall(hall._id);
    }
    await deleteCinema(req.params.id);
    res.redirect("/admin/cinemas");
  } catch (err) {
    console.error(err);
    res.redirect("/admin/cinemas");
  }
}

// Hall handlers (scoped under a cinema)

async function getCreateHall(req, res) {
  try {
    const cinema = await getCinemaById(req.params.cinemaId);
    if (!cinema) return res.redirect("/admin/cinemas");
    res.render("halls/create", { cinema, error: null });
  } catch (err) {
    console.error(err);
    res.redirect("/admin/cinemas");
  }
}

async function postCreateHall(req, res) {
  try {
    const { cinemaId } = req.params;
    const { name, rows, columns, status, seatMap } = req.body;
    const cinema = await getCinemaById(cinemaId);
    if (!cinema) return res.redirect("/admin/cinemas");

    if (!name || !rows || !columns) {
      return res
        .status(400)
        .render("halls/create", { cinema, error: "All fields are required" });
    }
    if (rows <= 0 || columns <= 0 || rows > 50 || columns > 50) {
      return res.status(400).render("halls/create", {
        cinema,
        error: "Rows/columns must be between 1 and 50",
      });
    }

    const existing = await getHallsByCinema(cinemaId);
    if (existing.find((h) => h.name.toLowerCase() === name.toLowerCase())) {
      return res.status(400).render("halls/create", {
        cinema,
        error: "Hall name already exists in this cinema",
      });
    }

    let parsedSeatMap = null;
    try {
      parsedSeatMap = seatMap ? JSON.parse(seatMap) : null;
    } catch (_) {}

    const rowTypes = [];
    for (let i = 0; i < parseInt(rows); i++) {
      if (parsedSeatMap && parsedSeatMap[i] && parsedSeatMap[i][0]) {
        const t = parsedSeatMap[i][0];
        rowTypes.push(t === "Blocked" ? "Normal" : t);
      } else {
        rowTypes.push(req.body[`rowType_${i}`] || "Normal");
      }
    }

    let capacity = parseInt(rows) * parseInt(columns);
    if (parsedSeatMap) {
      capacity = parsedSeatMap.flat().reduce((sum, t) => {
        if (t === "Blocked") return sum;
        if (t === "Couple") return sum + 2;
        return sum + 1;
      }, 0);
    }

    await createHall({
      cinemaId: cinema._id,
      name,
      rows: parseInt(rows),
      columns: parseInt(columns),
      capacity,
      status: status || "Active",
      rowTypes,
      seatMap: parsedSeatMap,
      createdAt: new Date(),
    });

    res.redirect(`/admin/cinemas/${cinemaId}`);
  } catch (err) {
    console.error(err);
    res.redirect("/admin/cinemas");
  }
}

// GET /admin/cinemas/:cinemaId/halls/:id/edit
async function getEditHall(req, res) {
  try {
    const cinema = await getCinemaById(req.params.cinemaId);
    const hall = await getHallsById(req.params.id);
    if (!cinema || !hall) return res.redirect("/admin/cinemas");
    res.render("halls/edit", { cinema, hall, error: null });
  } catch (err) {
    console.error(err);
    res.redirect("/admin/cinemas");
  }
}

async function postEditHall(req, res) {
  try {
    const { cinemaId, id } = req.params;
    const { name, rows, columns, status, seatMap } = req.body;
    const cinema = await getCinemaById(cinemaId);
    const hall = await getHallsById(id);
    if (!cinema || !hall) return res.redirect("/admin/cinemas");

    if (!name || !rows || !columns) {
      return res.status(400).render("halls/edit", {
        cinema,
        hall,
        error: "All fields are required",
      });
    }
    if (rows <= 0 || columns <= 0) {
      return res.status(400).render("halls/edit", {
        cinema,
        hall,
        error: "Rows/columns must be greater than 0",
      });
    }
    if (status === "Under Maintenance") {
      const hasScreenings = await hallHasScreenings(id);
      if (hasScreenings) {
        return res.status(400).render("halls/edit", {
          cinema,
          hall,
          error: "Cannot set to maintenance while screenings are scheduled",
        });
      }
    }

    let parsedSeatMap = null;
    try {
      parsedSeatMap = seatMap ? JSON.parse(seatMap) : null;
    } catch (_) {}

    const rowTypes = [];
    for (let i = 0; i < parseInt(rows); i++) {
      if (parsedSeatMap && parsedSeatMap[i] && parsedSeatMap[i][0]) {
        const t = parsedSeatMap[i][0];
        rowTypes.push(t === "Blocked" ? "Normal" : t);
      } else {
        rowTypes.push(req.body[`rowType_${i}`] || "Normal");
      }
    }

    let capacity = parseInt(rows) * parseInt(columns);
    if (parsedSeatMap) {
      capacity = parsedSeatMap.flat().reduce((sum, t) => {
        if (t === "Blocked") return sum;
        if (t === "Couple") return sum + 2;
        return sum + 1;
      }, 0);
    }

    await updateHall(id, {
      name,
      rows: parseInt(rows),
      columns: parseInt(columns),
      capacity,
      status,
      rowTypes,
      seatMap: parsedSeatMap,
    });

    res.redirect(`/admin/cinemas/${cinemaId}`);
  } catch (err) {
    console.error(err);
    res.redirect("/admin/cinemas");
  }
}

async function postDeleteHall(req, res) {
  try {
    const { cinemaId, id } = req.params;
    const hasScreenings = await hallHasScreenings(id);
    if (hasScreenings) {
      const cinema = await getCinemaById(cinemaId);
      const halls = await getHallsByCinema(cinemaId);
      return res.status(400).render("cinemas/show", {
        cinema,
        halls,
        error: "Cannot delete hall — screenings are scheduled",
      });
    }
    await deleteHall(id);
    res.redirect(`/admin/cinemas/${cinemaId}`);
  } catch (err) {
    console.error(err);
    res.redirect("/admin/cinemas");
  }
}

module.exports = {
  getCinemas,
  getCreateCinema,
  postCreateCinema,
  getShowCinema,
  getEditCinema,
  postEditCinema,
  postDeleteCinema,
  getCreateHall,
  postCreateHall,
  getEditHall,
  postEditHall,
  postDeleteHall,
};
