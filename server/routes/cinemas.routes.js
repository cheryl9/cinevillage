const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middleware/auth");
const {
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
} = require("../handlers/cinemas.handlers");

// Only admin and cinema_manager can manage cinemas
router.get("/", requireAuth, getCinemas);
router.get("/create", requireRole("admin", "cinema_manager"), getCreateCinema);
router.post(
  "/create",
  requireRole("admin", "cinema_manager"),
  postCreateCinema,
);
router.get("/:id", requireAuth, getShowCinema);
router.get("/:id/edit", requireRole("admin", "cinema_manager"), getEditCinema);
router.post(
  "/:id/edit",
  requireRole("admin", "cinema_manager"),
  postEditCinema,
);
router.post(
  "/:id/delete",
  requireRole("admin", "cinema_manager"),
  postDeleteCinema,
);

router.get(
  "/:cinemaId/halls/create",
  requireRole("admin", "cinema_manager"),
  getCreateHall,
);
router.post(
  "/:cinemaId/halls/create",
  requireRole("admin", "cinema_manager"),
  postCreateHall,
);
router.get(
  "/:cinemaId/halls/:id/edit",
  requireRole("admin", "cinema_manager"),
  getEditHall,
);
router.post(
  "/:cinemaId/halls/:id/edit",
  requireRole("admin", "cinema_manager"),
  postEditHall,
);
router.post(
  "/:cinemaId/halls/:id/delete",
  requireRole("admin", "cinema_manager"),
  postDeleteHall,
);

module.exports = router;
