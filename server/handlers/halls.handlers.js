const {
  getAllHalls,
  getHallsById,
  createHall,
  updateHall,
  deleteHall,
  hallHasScreenings,
} = require("../services/hall.service");

async function getHalls(req, res) {
  try {
    const { search, status, page = 1 } = req.query;
    const itemsPerPage = 12;
    let halls = await getAllHalls();

    if (search) {
      halls = halls.filter((h) =>
        h.name.toLowerCase().includes(search.toLowerCase()),
      );
    }
    if (status) {
      halls = halls.filter((h) => h.status === status);
    }

    // Pagination
    const totalPages = Math.ceil(halls.length / itemsPerPage);
    const currentPage = Math.max(1, Math.min(parseInt(page) || 1, totalPages));
    const startIdx = (currentPage - 1) * itemsPerPage;
    const paginatedHalls = halls.slice(startIdx, startIdx + itemsPerPage);

    res.status(200).render("halls/index", {
      halls: paginatedHalls,
      totalHalls: halls.length,
      currentPage,
      totalPages,
      error: null,
      search: search || "",
      status: status || "",
    });
  } catch (err) {
    console.error(err);
    res.status(500).render("halls/index", {
      halls: [],
      totalHalls: 0,
      currentPage: 1,
      totalPages: 0,
      error: err.message,
      search: "",
      status: "",
    });
  }
}

async function getCreateHall(req, res) {
  res.status(200).render("halls/create", { error: null });
}

async function postCreateHall(req, res) {
  try {
    const { name, rows, columns, status, seatMap } = req.body;

    if (!name || !rows || !columns) {
      return res
        .status(400)
        .render("halls/create", { error: "All fields are required!" });
    }
    if (rows <= 0 || columns <= 0) {
      return res.status(400).render("halls/create", {
        error: "Rows and columns must be greater than 0",
      });
    }
    if (rows > 50 || columns > 50) {
      return res
        .status(400)
        .render("halls/create", { error: "Rows and columns cannot exceed 50" });
    }

    const halls = await getAllHalls();
    const duplicate = halls.find(
      (h) => h.name.toLowerCase() === name.toLowerCase(),
    );
    if (duplicate) {
      return res
        .status(400)
        .render("halls/create", { error: "Hall name already exists" });
    }

    // Parse seatMap from hidden input
    let parsedSeatMap = null;
    try {
      parsedSeatMap = seatMap ? JSON.parse(seatMap) : null;
    } catch (_) {}

    // Derive rowTypes from seatMap (first seat of each row), fallback to form fields
    const rowTypes = [];
    for (let i = 0; i < parseInt(rows); i++) {
      if (parsedSeatMap && parsedSeatMap[i] && parsedSeatMap[i][0]) {
        const t = parsedSeatMap[i][0];
        rowTypes.push(t === "Blocked" ? "Normal" : t);
      } else {
        rowTypes.push(req.body[`rowType_${i}`] || "Normal");
      }
    }

    // Calculate capacity excluding blocked seats
    let capacity = parseInt(rows) * parseInt(columns);
    if (parsedSeatMap) {
      capacity = parsedSeatMap.flat().filter((t) => t !== "Blocked").length;
    }

    await createHall({
      name,
      rows: parseInt(rows),
      columns: parseInt(columns),
      capacity,
      status: status || "Active",
      rowTypes,
      seatMap: parsedSeatMap,
      createdAt: new Date(),
    });

    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).render("halls/create", { error: err.message });
  }
}

async function getEditHall(req, res) {
  try {
    const hallFound = await getHallsById(req.params.id);
    if (!hallFound) {
      return res.status(404).render("halls/index", {
        halls: await getAllHalls(),
        error: "Hall not found",
        search: "",
        status: "",
      });
    }
    res.status(200).render("halls/edit", { hall: hallFound, error: null });
  } catch (err) {
    console.error(err);
    res.status(500).render("halls/index", {
      halls: await getAllHalls(),
      error: err.message,
      search: "",
      status: "",
    });
  }
}

async function postEditHall(req, res) {
  try {
    const { name, rows, columns, status, seatMap } = req.body;
    const { id } = req.params;

    const hallFound = await getHallsById(id);
    if (!hallFound) {
      return res.status(404).render("halls/index", {
        halls: await getAllHalls(),
        error: "Hall not found",
        search: "",
        status: "",
      });
    }
    if (!name || !rows || !columns) {
      return res.status(400).render("halls/edit", {
        hall: hallFound,
        error: "All fields are required",
      });
    }
    if (rows <= 0 || columns <= 0) {
      return res.status(400).render("halls/edit", {
        hall: hallFound,
        error: "Rows and columns must be greater than 0",
      });
    }
    if (status === "Under Maintenance") {
      const hasScreenings = await hallHasScreenings(id);
      if (hasScreenings) {
        return res.status(400).render("halls/edit", {
          hall: hallFound,
          error:
            "Cannot set hall to maintenance while screenings are scheduled",
        });
      }
    }

    let parsedSeatMap = null;
    try {
      parsedSeatMap = seatMap ? JSON.parse(seatMap) : null;
    } catch (_) {}

    // Derive rowTypes from seatMap (first seat of each row), fallback to form fields
    const rowTypes = [];
    for (let i = 0; i < parseInt(rows); i++) {
      if (parsedSeatMap && parsedSeatMap[i] && parsedSeatMap[i][0]) {
        const t = parsedSeatMap[i][0];
        rowTypes.push(t === "Blocked" ? "Normal" : t);
      } else {
        rowTypes.push(req.body[`rowType_${i}`] || "Normal");
      }
    }

    // Calculate capacity excluding blocked seats
    let capacity = parseInt(rows) * parseInt(columns);
    if (parsedSeatMap) {
      capacity = parsedSeatMap.flat().filter((t) => t !== "Blocked").length;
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

    res.redirect("/admin/halls");
  } catch (err) {
    console.error(err);
    res.status(500).render("halls/index", {
      halls: await getAllHalls(),
      error: err.message,
      search: "",
      status: "",
    });
  }
}

async function postDeleteHall(req, res) {
  try {
    const hallFound = await getHallsById(req.params.id);
    if (!hallFound) {
      return res.status(404).render("halls/index", {
        halls: await getAllHalls(),
        error: "Hall not found",
        search: "",
        status: "",
      });
    }

    const hasScreenings = await hallHasScreenings(req.params.id);
    if (hasScreenings) {
      const halls = await getAllHalls();
      return res.status(400).render("halls/index", {
        halls,
        error: "Cannot delete hall because screenings are scheduled",
        search: "",
        status: "",
      });
    }

    await deleteHall(req.params.id);
    res.redirect("/admin/halls");
  } catch (err) {
    console.error(err);
    res.status(500).render("halls/index", {
      halls: await getAllHalls(),
      error: err.message,
      search: "",
      status: "",
    });
  }
}

module.exports = {
  getHalls,
  getCreateHall,
  postCreateHall,
  getEditHall,
  postEditHall,
  postDeleteHall,
};
